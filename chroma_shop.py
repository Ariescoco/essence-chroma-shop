# -*- coding: utf-8 -*-
"""Local, user-confirmed League chroma purchasing assistant. Requires Python + requests."""
from __future__ import annotations
import argparse
import datetime as dt
import json
import re
import secrets
import subprocess
import sys
import threading
import time
import webbrowser
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs
import requests, urllib3

urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)
DEFAULT_LOCKFILE = Path(r"C:\Riot Games\League of Legends\lockfile")
LOCKFILE = None
DISCOVERED_LOCKFILE = DEFAULT_LOCKFILE
ORIGIN = ""
TOKEN = secrets.token_urlsafe(32)
STATE_LOCK = threading.RLock()
DATA = {}
IMAGE_PATHS = {}
IMAGES = {}
PENDING = set() # Never retry an ambiguous purchase automatically.
ACCOUNT = None
JOB_LOCK = threading.RLock()
JOB = None

def message(key, **params):
    return {"key": key, "params": params}


class ShopError(Exception):
    def __init__(self, key, **params):
        super().__init__(key)
        self.message = message(key, **params)

def running_client_lockfiles():
    if sys.platform != "win32":
        return []
    try:
        result = subprocess.run(
            ["powershell.exe", "-NoProfile", "-NonInteractive", "-Command",
             "[Console]::OutputEncoding = [System.Text.Encoding]::UTF8; "
             "Get-Process -Name LeagueClient -ErrorAction SilentlyContinue | "
             "ForEach-Object { $_.Path }"],
            capture_output=True, encoding="utf-8", timeout=5,
            creationflags=subprocess.CREATE_NO_WINDOW,
        )
    except (OSError, subprocess.TimeoutExpired, UnicodeError):
        return []
    return [Path(line).parent / "lockfile" for line in result.stdout.splitlines() if line.strip()]


def read_client_connection():
    global DISCOVERED_LOCKFILE
    def candidates():
        if LOCKFILE is not None:
            yield LOCKFILE
        else:
            yield DISCOVERED_LOCKFILE
            yield from running_client_lockfiles()

    for path in candidates():
        try:
            _, _, port, password, protocol = path.read_text(encoding="utf-8").strip().split(":")
            if protocol == "https" and port.isascii() and port.isdigit() and 0 < int(port) <= 65535 and password:
                if LOCKFILE is None:
                    DISCOVERED_LOCKFILE = path
                return port, password
        except (OSError, ValueError):
            continue
    raise ShopError("clientUnavailable")


def lcu():
    port, password = read_client_connection()
    session = requests.Session()
    session.auth = ("riot", password)
    session.verify = False # Local LCU self-signed certificate.
    session.trust_env = False
    return session, f"https://127.0.0.1:{port}"

def api(session, base, path, *, method="GET", params=None, payload=None, binary=False):
    try:
        response = session.request(method, base+path, params=params, json=payload, timeout=25, allow_redirects=False)
    except requests.RequestException:
        raise ShopError("clientDisconnected") from None
    if not response.ok or response.is_redirect:
        raise ShopError("clientHttp", status=response.status_code)
    if binary:
        content_type = response.headers.get("Content-Type", "").split(";")[0]
        if content_type not in ("image/png","image/jpeg","image/webp"):
            raise ShopError("imageUnavailable")
        return content_type, response.content
    try: return response.json()
    except ValueError: raise ShopError("invalidClientResponse") from None

def wallet(s,b):
    w=api(s,b,"/lol-inventory/v1/wallet/IP")
    for k in ("lol_blue_essence","IP"):
        if isinstance(w.get(k),int): return w[k]
    raise ShopError("walletUnavailable")

def inv_ids(s,b):
    return {x["itemId"] for x in api(s,b,"/lol-inventory/v2/inventory/CHAMPION_SKIN") if x.get("owned") and not x.get("rental")}

def be_price(item):
    if not item.get("active"): return None
    now=dt.datetime.now(dt.timezone.utc)
    prices=[p["cost"] for p in item.get("prices",[]) if p.get("currency")=="IP"]
    sale=item.get("sale") or {}
    try:
        if dt.datetime.fromisoformat(sale["startDate"]) <= now < dt.datetime.fromisoformat(sale["endDate"]):
            prices += [p["cost"] for p in sale.get("prices",[]) if p.get("currency")=="IP"]
    except (KeyError, ValueError, TypeError): pass
    return min(prices) if prices else None

def refresh():
    global DATA, IMAGE_PATHS, ACCOUNT
    s,b=lcu()
    with s:
        u=api(s,b,"/lol-summoner/v1/current-summoner")
        account=u.get("puuid")
        if not account or not u.get("summonerId"): raise ShopError("clientNotLoggedIn")
        if ACCOUNT is not None and ACCOUNT != account:
            raise ShopError("accountChangedRestart")
        ACCOUNT=account
        champions=api(s,b,f"/lol-champions/v1/inventories/{u['summonerId']}/champions")
        owned=inv_ids(s,b)
        catalog=api(s,b,"/lol-store/v1/catalog")
        balance=wallet(s,b)
    PENDING.difference_update(owned)
    offers={}
    for x in catalog:
        if x.get("inventoryType")!="CHAMPION_SKIN" or x.get("subInventoryType")!="RECOLOR": continue
        cost=be_price(x)
        if cost is not None and cost>0:
            offers[x["itemId"]]=(cost,x)
    cards=[]; paths={}
    def add_image(key,path):
        if isinstance(path,str) and path.startswith("/lol-game-data/assets/"):
            paths[key]=path
            return f"/api/image?id={key}"
        return ""
    def owns(x): return x.get("ownership",{}).get("owned") is True or x["id"] in owned
    for c in champions:
        if not c.get("ownership",{}).get("owned"): continue
        for sk in c.get("skins") or []:
            if sk.get("disabled") or (not sk.get("isBase") and not owns(sk)): continue
            chromas=sk.get("chromas") or []
            owned_count=sum(owns(q) for q in chromas)
            options=[]
            for q in chromas:
                if q.get("disabled") or owns(q) or q["id"] not in offers: continue
                cost,item=offers[q["id"]]
                required=set((r["inventoryType"],r["itemId"]) for r in item.get("itemRequirements") or [])
                expected={("CHAMPION",c["id"])}
                if not sk.get("isBase"): expected.add(("CHAMPION_SKIN",sk["id"]))
                if required!=expected: continue
                key=f"c{q['id']}"
                colors=[v for v in q.get("colors",[]) if isinstance(v,str) and re.fullmatch(r"#[0-9A-Fa-f]{6}",v)]
                full=q["name"]; name=full.removeprefix(sk["name"]).strip(" ｜|（）()")
                loc=item.get("localizations") or {}
                display=next(iter(loc.values()),{}).get("name",full)
                options.append({"id":q["id"],"name":name or full,"fullName":display,"price":cost,
                                "colors":colors,"image":add_image(key,q.get("chromaPath")),
                                "pending":q["id"] in PENDING})
            if options:
                cards.append({"id":sk["id"],"championId":c["id"],"champion":c["name"],"name":sk["name"],
                              "isBase":bool(sk.get("isBase")),"ownedChromas":owned_count,
                              "image":add_image(f"s{sk['id']}",sk.get("tilePath")),
                              "chromas":options,"minPrice":min(q["price"] for q in options)})
    cards.sort(key=lambda x:(x["champion"],x["name"]))
    DATA={"skins":cards,"balance":balance,"options":sum(len(x["chromas"]) for x in cards),
          "totalCost":sum(q["price"] for x in cards for q in x["chromas"]),
          "zeroCount":sum(not x["isBase"] and x["ownedChromas"]==0 for x in cards),
          "updated":dt.datetime.now().astimezone().isoformat()}
    IMAGE_PATHS=paths
    return DATA

def verify_option(s,b,skin,option,check_balance=True):
    # Genuine purchase-widget item lookup; never use RP or unowned dependencies.
    result=api(s,b,"/lol-purchase-widget/v1/purchasable-item",
               params={"inventoryType":"CHAMPION_SKIN","itemId":option["id"]})
    item=result.get("item") or {}
    if (item.get("itemId")!=option["id"] or item.get("owned") is not False or
        item.get("subInventoryType")!="RECOLOR" or result.get("validationErrors")):
        raise ShopError("offerUnavailable")
    deps=result.get("dependencies") or []
    expected_deps={("CHAMPION",skin["championId"])}
    if not skin["isBase"]: expected_deps.add(("CHAMPION_SKIN",skin["id"]))
    if not all(d.get("owned") is True for d in deps) or not expected_deps.issubset({
        (d.get("inventoryType"),d.get("itemId")) for d in deps}):
        raise ShopError("skinNotOwned")
    for p in result.get("purchaseOptions",[]):
        details=p.get("priceDetails") or []
        if len(details)!=1: continue
        d=details[0]; key=d.get("itemKey") or {}; price=d.get("price") or {}
        if (key.get("itemId")==option["id"] and key.get("inventoryType")=="CHAMPION_SKIN" and
            key.get("subInventoryType")=="RECOLOR" and price.get("currencyType")=="IP" and
            price.get("purchasable") is True and price.get("price")==option["price"] and
            (not check_balance or wallet(s,b)>=price["price"])):
            return {"items":[{"itemKey":{"itemId":option["id"],"inventoryType":"CHAMPION_SKIN",
                                        "subInventoryType":"RECOLOR"},
                             "quantity":1,"source":"store",
                             "purchaseCurrencyInfo":{"currencyType":"IP","price":price["price"],
                                 "originalPrice":price.get("originalPrice",price["price"]),
                                 "purchasable":True}}]}
    raise ShopError("priceUnavailable")

def job_snapshot():
    with JOB_LOCK:
        if JOB is None: return {"status":"idle"}
        return {k:v for k,v in JOB.items()}

def update_job(**kwargs):
    with JOB_LOCK:
        JOB.update(kwargs)

def launch_job(items):
    global JOB
    if not isinstance(items,list) or not 1<=len(items)<=500:
        raise ShopError("batchLimit")
    if any(not isinstance(x,dict) or type(x.get("id")) is not int or type(x.get("price")) is not int or x["price"]<=0 for x in items):
        raise ShopError("invalidItem")
    if len({x["id"] for x in items})!=len(items):
        raise ShopError("duplicateItems")
    items=[{"id":x["id"],"price":x["price"]} for x in items]
    with JOB_LOCK:
        if JOB and JOB["status"] in ("checking","running"):
            raise ShopError("batchInProgress")
        JOB={"id":secrets.token_hex(8),"status":"checking","total":len(items),
             "totalCost":sum(x["price"] for x in items),"done":0,"spent":0,"checked":0,
             "message":message("checkingBatch"),"completedIds":[],"failedItem":None}
        candidate=job_snapshot()
        worker=threading.Thread(target=run_job,args=(items,),daemon=True)
        worker.start()
        return candidate

def run_job(items):
    completed=[]; spent=0; failed_item=None; error=None
    try:
        with STATE_LOCK:
            data=refresh()
            all_options={q["id"]:(skin,q) for skin in data["skins"] for q in skin["chromas"]}
            pairs=[]
            for item in items:
                found=all_options.get(item["id"])
                if not found or found[1]["price"]!=item["price"] or item["id"] in PENDING:
                    raise ShopError("offersChanged")
                pairs.append(found)
            total=sum(q["price"] for sk,q in pairs)
            if data["balance"]<total: raise ShopError("insufficientBatch")
        # Preflight every single product before performing the first irreversible action.
        s,b=lcu()
        with s:
            if api(s,b,"/lol-summoner/v1/current-summoner").get("puuid")!=ACCOUNT:
                raise ShopError("accountChangedCancel")
            payloads=[]
            for i,(sk,q) in enumerate(pairs):
                payloads.append(verify_option(s,b,sk,q,check_balance=False))
                update_job(checked=i+1,message=message("checkingItem", current=i+1, total=len(pairs), name=q["fullName"]))
            if wallet(s,b)<total: raise ShopError("batchBalanceChanged")
            update_job(status="running",message=message("buyingBatch"))
            owned=inv_ids(s,b)
            for (sk,q),body in zip(pairs,payloads):
                item_id=q["id"];failed_item=q["fullName"]
                if api(s,b,"/lol-summoner/v1/current-summoner").get("puuid")!=ACCOUNT:
                    raise ShopError("accountChangedStop")
                if item_id in owned:
                    raise ShopError("alreadyOwned")
                if wallet(s,b)<q["price"]:
                    raise ShopError("insufficientStop")
                update_job(message=message("buyingItem", current=len(completed)+1, total=len(pairs), name=q["fullName"]),
                           failedItem=failed_item)
                with STATE_LOCK:
                    if item_id in PENDING: raise ShopError("previousPurchasePending")
                    PENDING.add(item_id)
                purchase_error=None
                try:
                    api(s,b,"/lol-purchase-widget/v2/purchaseItems",method="POST",payload=body)
                except ShopError as ex: purchase_error=ex.message
                verified=False
                for _ in range(8):
                    try:
                        owned=inv_ids(s,b)
                        if item_id in owned:
                            verified=True;break
                    except ShopError: pass
                    time.sleep(0.75)
                if not verified:
                    raise ShopError("purchaseUnverified", detail=purchase_error or message("checkClient"))
                with STATE_LOCK: PENDING.discard(item_id)
                completed.append(item_id);spent+=q["price"];failed_item=None
                update_job(done=len(completed),spent=spent,completedIds=list(completed),failedItem=None)
                if len(completed)<len(pairs): time.sleep(0.18)
    except ShopError as exc: error=exc.message
    except Exception: error=message("unexpectedPurchaseError")
    try:
        with STATE_LOCK: refresh()
    except Exception: pass
    if error:
        update_job(status="stopped",done=len(completed),spent=spent,completedIds=list(completed),
                   failedItem=failed_item,message=message("batchStopped", done=len(completed), total=len(items), spent=spent, detail=error))
    else:
        update_job(status="success",done=len(completed),spent=spent,completedIds=list(completed),
                   failedItem=None,message=message("batchSuccess", done=len(completed), spent=spent))

class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def host_ok(self):
        return self.headers.get("Host") == ORIGIN.removeprefix("http://")
    def send_bytes(self,data,ctype,status=200,cache=False):
        self.send_response(status);self.send_header("Content-Type",ctype)
        self.send_header("Content-Length",str(len(data)))
        self.send_header("Cache-Control","private, max-age=3600" if cache else "no-store")
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Referrer-Policy","no-referrer")
        self.send_header("X-Frame-Options","DENY")
        self.send_header("Content-Security-Policy","default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; img-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'")
        self.end_headers()
        try:self.wfile.write(data)
        except (BrokenPipeError,ConnectionResetError):pass
    def json(self,data,status=200):
        self.send_bytes(json.dumps(data,ensure_ascii=False).encode("utf-8"),"application/json; charset=utf-8",status)
    def do_GET(self):
        if not self.host_ok(): return self.json({"message":message("accessDenied")},403)
        u=urlparse(self.path)
        try:
            if u.path=="/":
                return self.send_bytes(WEB_FILES["/"].replace(b"__CSRF__", TOKEN.encode("ascii")),"text/html; charset=utf-8")
            if u.path in ("/app.js", "/i18n.js"):
                return self.send_bytes(WEB_FILES[u.path], "text/javascript; charset=utf-8")
            if u.path=="/api/job":
                return self.json(job_snapshot())
            if u.path=="/api/state":
                with STATE_LOCK: data=refresh()
                return self.json(data)
            if u.path=="/api/image":
                key=parse_qs(u.query).get("id",[""])[0]
                with STATE_LOCK: path=IMAGE_PATHS.get(key); cached=IMAGES.get(key)
                if not path:return self.json({"message":message("imageNotFound")},404)
                if cached is None:
                    s,b=lcu()
                    with s: cached=api(s,b,path,binary=True)
                    with STATE_LOCK: IMAGES[key]=cached
                return self.send_bytes(cached[1],cached[0],cache=True)
            return self.json({"message":message("notFound")},404)
        except ShopError as e:return self.json({"message":e.message},400)
        except Exception:return self.json({"message":message("readFailed")},500)
    def do_POST(self):
        if (not self.host_ok() or self.headers.get("Origin")!=ORIGIN or
            not secrets.compare_digest(self.headers.get("X-Shop-Token",""),TOKEN)):
            return self.json({"message":message("purchaseAccessDenied")},403)
        if self.path!="/api/purchase-batch":return self.json({"message":message("notFound")},404)
        try:
            n=int(self.headers.get("Content-Length","0"))
            if n<1 or n>100000 or self.headers.get("Content-Type","").split(";")[0]!="application/json":
                return self.json({"message":message("invalidRequest")},400)
            payload=json.loads(self.rfile.read(n))
            if not isinstance(payload,dict): return self.json({"message":message("invalidRequest")},400)
            return self.json(launch_job(payload.get("items")))
        except ShopError as e:return self.json({"message":e.message},400)
        except Exception:return self.json({"message":message("requestUnverified")},500)

def main():
    global LOCKFILE, ORIGIN, WEB_FILES
    parser=argparse.ArgumentParser(description="Essence Chroma Shop / 精粹炫彩助手")
    parser.add_argument("--lockfile", type=Path, help="Path to an alternative client lockfile")
    parser.add_argument("--port", type=int, default=8765, help="Local port (default: 8765)")
    parser.add_argument("--no-browser", action="store_true", help="Start without opening a browser")
    args=parser.parse_args();LOCKFILE=args.lockfile
    web = Path(__file__).resolve().parent / "web"
    WEB_FILES = {
        "/": (web / "index.html").read_bytes(),
        "/app.js": (web / "app.js").read_bytes(),
        "/i18n.js": (web / "i18n.js").read_bytes(),
    }
    try:
        server = ThreadingHTTPServer(("127.0.0.1", args.port), Handler)
    except OSError as exc:
        parser.exit(1, f"Cannot start on port {args.port}. Close the previous window or use --port.\n"
                       f"无法使用端口 {args.port}。请关闭之前的窗口，或使用 --port。\n{exc}\n")
    ORIGIN=f"http://127.0.0.1:{server.server_port}"
    print(f"Chroma assistant running: {ORIGIN}",flush=True)
    if not args.no_browser: webbrowser.open(ORIGIN)
    try:server.serve_forever()
    except KeyboardInterrupt: pass
    finally:server.server_close()

if __name__=="__main__":main()
