"use strict";

const TOKEN = document.querySelector('meta[name="shop-token"]').content;
const $ = id => document.getElementById(id);
let state=null,mode="all",selected=new Set(),modalItems=[],modalTitle=null,busy=false,loading=false,job=null,jobTimer=null,lastMessage=null,lastKind="";
let statusMessage=msg("reading"),statusKind="";
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function paintStatus(){
    const e=$("status");
    e.textContent=textFor(statusMessage);
    e.className="status"+(statusKind?" "+statusKind:"")+(statusMessage?"":" hidden");
}
function status(message,kind=""){
    statusMessage=message;
    statusKind=kind;
    paintStatus();
}
function paintLanguage(){
    document.documentElement.lang=language==="zh"?"zh-Hans":"en";
    $("language").value=language;
    for(const node of document.querySelectorAll("[data-i18n]")) node.textContent=tr(node.dataset.i18n);
    for(const node of document.querySelectorAll("[data-i18n-label]")) node.setAttribute("aria-label",tr(node.dataset.i18nLabel));
    for(const node of document.querySelectorAll("[data-i18n-placeholder]")) node.placeholder=tr(node.dataset.i18nPlaceholder);
    paintStatus();
    paint();
    if($("confirm").open) paintConfirm();
}
function image(src,cls,alt){const e=el("img",cls);if(src)e.src=src;e.alt=alt;e.loading="lazy";e.addEventListener("error",()=>{e.style.visibility="hidden"});return e}
function button(text,cls,click,disabled=false){const b=el("button",cls,text);b.type="button";b.disabled=disabled;b.onclick=click;return b}
function allOptions(){const out=new Map();if(state)for(const sk of state.skins)for(const c of sk.chromas)out.set(c.id,{...c,skin:sk.name,champion:sk.champion});return out}
function modeSkins(){return state?state.skins.filter(s=>mode==="all"||(!s.isBase&&s.ownedChromas===0)):[]}
function validOptions(skins){return skins.flatMap(s=>s.chromas.filter(c=>!c.pending))}
function groupList(skins){const m=new Map();for(const s of skins){if(!m.has(s.championId))m.set(s.championId,{id:s.championId,name:s.champion,skins:[]});m.get(s.championId).skins.push(s)}return [...m.values()]}
function curSelected(){let all=allOptions();return [...selected].map(i=>all.get(i)).filter(c=>c&&!c.pending)}
function prune(){const all=allOptions();for(const id of selected)if(!all.has(id)||all.get(id).pending)selected.delete(id)}
function paintDock(){const sel=curSelected(),sum=sel.reduce((v,c)=>v+c.price,0),running=job&&["checking","running"].includes(job.status);
 $("docktitle").textContent=running?tr(job.status==="checking"?"checkingProgress":"buyingProgress",{current:job.status==="checking"?job.checked:job.done,total:job.total}):tr("selected",{count:sel.length});
 const insuff=state&&sum>state.balance;
 $("docktext").textContent=textFor(running?job.message:(lastMessage||(!sel.length?msg("selectHint"):insuff?msg("reduceSelection"):msg("remaining",{balance:state.balance-sum}))));
 $("docktext").className="docktext"+(!running&&lastKind?" "+lastKind:"");
 $("dockprice").textContent="◆ "+fmt(running?job.spent:sum);$("clear").disabled=busy||!sel.length;
 $("buyselected").disabled=busy||!sel.length||insuff;
 $("progressline").classList.toggle("hidden",!running);if(running)$("progressbar").style.width=(100*(job.status==="checking"?job.checked:job.done)/job.total)+"%";
}
function toggleItems(options){if(busy)return;const ids=options.filter(x=>!x.pending).map(c=>c.id),all=ids.every(i=>selected.has(i));for(const id of ids)all?selected.delete(id):selected.add(id);lastMessage=null;lastKind="";paintSelected();}
function paintSelected(){document.querySelectorAll(".chroma").forEach(card=>{const id=Number(card.dataset.id),checked=selected.has(id);card.classList.toggle("selected",checked);const cb=card.querySelector("input");cb.checked=checked});
 document.querySelectorAll("[data-selection]").forEach(b=>{const ids=b.dataset.selection.split(",").filter(Boolean).map(Number);b.textContent=ids.length&&ids.every(i=>selected.has(i))?tr("deselectAll"):tr("selectAll")});paintDock();
}
function makeSelect(options){const b=button(tr("selectAll"),"small outline",()=>toggleItems(options),busy||!options.length);b.dataset.selection=options.map(x=>x.id).join(",");return b}
function makeBatch(label,options,title){const sum=options.reduce((v,c)=>v+c.price,0);const b=button(label+" · "+fmt(sum),"small",()=>openConfirm(options,title),busy||!options.length||state.balance<sum);if(state.balance<sum)b.title=tr("insufficient");return b}
function paint(){
 for(const [id, active] of [["alltab",mode==="all"],["zerotab",mode==="zero"]]){
    $(id).classList.toggle("active",active);
    $(id).setAttribute("aria-pressed",String(active));
 }
 if(!state){paintDock();return}prune();$("balance").textContent=fmt(state.balance);
 const skins=modeSkins(),allGroups=groupList(skins),allCounts=validOptions(skins);
 $("total").textContent=fmt(allGroups.length)+" / "+fmt(skins.length);$("options").textContent=fmt(allCounts.length);$("cost").textContent=fmt(allCounts.reduce((v,c)=>v+c.price,0));
 $("zerotab").textContent=tr("zeroCount",{count:state.zeroCount});
 const query=$("search").value.trim().toLowerCase(),rows=$("rows");rows.replaceChildren();
 const filtered=skins.filter(sk=>!query||[sk.name,sk.champion,...sk.chromas.map(c=>c.fullName)].join(" ").toLowerCase().includes(query));
 const groups=groupList(filtered);$("filtered").textContent=query?tr("results",{champions:groups.length,skins:filtered.length}):"";
 for(const gr of groups){
  const entire=allGroups.find(g=>g.id===gr.id);
  const heroopts=validOptions(entire.skins),section=el("section","hero-group"),head=el("div","herohead"),title=el("div");
  title.append(el("h3","hero-title",gr.name),el("div","hero-meta",tr("heroCounts",{skins:entire.skins.length,chromas:heroopts.length})));
  const ha=el("div","hero-actions");
  ha.append(makeSelect(heroopts),makeBatch(tr("buyChampion"),heroopts,msg("allFor",{name:gr.name})));
  head.append(title,ha);section.append(head);
  for(const sk of gr.skins){
   const row=el("div","skinrow"),info=el("div","skininfo");
   info.append(image(sk.image,"skinimage",sk.name),el("div","champion",tr(sk.isBase?"baseSkin":"ownedSkin")),el("div","skinname",sk.name),el("div","count",tr("chromaCounts",{owned:sk.ownedChromas,available:sk.chromas.length})));
   const tools=el("div","skin-tools"),opts=validOptions([sk]);tools.append(makeSelect(opts),makeBatch(tr("buySkin"),opts,msg("allFor",{name:sk.name})));info.append(tools);row.append(info);
   const grid=el("div","options");
   for(const c of sk.chromas){
    const card=el("div","chroma"+(c.pending?" pending":""));card.dataset.id=c.id;card.title=c.fullName;
    const art=el("div","art");art.tabIndex=busy||c.pending?-1:0;art.setAttribute("role","button");art.setAttribute("aria-label",tr("chooseChroma",{name:c.fullName}));
    const cb=el("input","pickbox");cb.type="checkbox";cb.disabled=busy||c.pending;cb.setAttribute("aria-label",tr("checkChroma",{name:c.fullName}));cb.checked=selected.has(c.id);
    cb.addEventListener("click",e=>{e.stopPropagation();toggleItems([c])});
    art.onclick=()=>toggleItems([c]);art.onkeydown=e=>{if(e.target===art&&(e.key===" "||e.key==="Enter")){e.preventDefault();toggleItems([c])}};
    art.append(image(c.image,"",c.fullName),cb);
    const ci=el("div","cinfo"),name=el("div","cname",c.name),sw=el("div","swatches");
    for(const col of [...new Set(c.colors)]){const dot=el("span","swatch");dot.style.backgroundColor=col;dot.title=col;sw.append(dot)}
    const pr=el("div","price");pr.append(el("span","","◆ "+fmt(c.price)),button(tr(c.pending?"pending":"buy"),"quick",()=>openConfirm([c],c.fullName),busy||c.pending||state.balance<c.price));
    ci.append(name,sw,pr);card.append(art,ci);grid.append(card);
   }
   row.append(grid);section.append(row);
  }
  rows.append(section);
 }
 if(!rows.children.length)rows.append(el("div","empty",tr(query?"noResults":mode==="zero"?"emptyZero":"emptyAll")));
 $("refresh").disabled=busy||loading;paintSelected();
}
class ShopRequestError extends Error {
    constructor(message){
        super(message?.key);
        this.shopMessage=message;
    }
}
function requestMessage(error){
    return error instanceof ShopRequestError && error.shopMessage
        ? error.shopMessage
        : msg("requestFailed");
}
async function request(url,opts={}){
    const response=await fetch(url,{cache:"no-store",...opts});
    const data=await response.json();
    if(!response.ok)throw new ShopRequestError(data.message);
    return data;
}
async function loadState(showStatus=true){if(loading)return;loading=true;if(showStatus)status(msg("refreshing"));$("refresh").disabled=true;
 try{state=await request("/api/state");if(showStatus)status(null);}
 catch(e){status(requestMessage(e),"error");}
 finally{loading=false;paint();$("refresh").disabled=busy;}
}
function openConfirm(options,title){if(busy||!state)return;const all=allOptions(),unique=[...new Set(options.map(c=>c.id))];modalItems=unique.map(i=>all.get(i)).filter(c=>c&&!c.pending);if(!modalItems.length)return;
 modalTitle=title||msg("confirmBatch");
 paintConfirm();
 $("confirm").showModal();
}
function paintConfirm(){
 const sum=modalItems.reduce((v,c)=>v+c.price,0);
 $("modalTitle").textContent=typeof modalTitle==="string"?modalTitle:textFor(modalTitle);
 $("modalCount").textContent=tr("modalCount",{count:modalItems.length});
 $("modalPrice").textContent="◆ "+fmt(sum);
 $("modalBalance").textContent=tr("modalBalance",{balance:state.balance,remaining:state.balance-sum});
 const list=$("modalList");list.replaceChildren();for(const c of modalItems){const r=el("div","batch-item");r.append(image(c.image,"",c.fullName),el("div","",c.fullName),el("strong","",fmt(c.price)));list.append(r)}
 $("modalWarning").classList.toggle("hidden",sum<=state.balance);$("modalWarning").textContent=tr("insufficient");$("purchase").disabled=sum>state.balance;
 $("purchase").textContent=tr(modalItems.length===1?"confirmPurchase":"confirmCount",{count:modalItems.length});
}
async function pollJob(){
 clearTimeout(jobTimer);
 try{job=await request("/api/job");if(job.status==="checking"||job.status==="running"){busy=true;status(null);paintDock();jobTimer=setTimeout(pollJob,650);return}
 if(job.status==="success"||job.status==="stopped"){busy=false;for(const id of job.completedIds||[])selected.delete(id);lastMessage=job.message;lastKind=job.status==="success"?"success":"error";status(job.message,lastKind);await loadState(false);}
 else{busy=false;paint()}
 }catch(e){status(msg("reconnecting"),"error");jobTimer=setTimeout(pollJob,2000)}
}
$("cancel").onclick=()=>$("confirm").close();
$("purchase").onclick=async()=>{if(busy||!modalItems.length)return;const items=modalItems.map(c=>({id:c.id,price:c.price}));const previousId=job&&job.id;modalItems=[];$("confirm").close();busy=true;lastMessage=null;lastKind="";paint();status(msg("submitting"));
 try{job=await request("/api/purchase-batch",{method:"POST",headers:{"Content-Type":"application/json","X-Shop-Token":TOKEN},body:JSON.stringify({items})});status(null);paintDock();pollJob();}
 catch(e){lastMessage=requestMessage(e);status(lastMessage,"error");lastKind="error";try{const current=await request("/api/job");if(current.status==="checking"||current.status==="running"||(current.id&&current.id!==previousId)){job=current;await pollJob()}else{busy=false;paint()}}catch{jobTimer=setTimeout(pollJob,1000)}}
};
$("search").addEventListener("input",paint);$("refresh").onclick=()=>{if(!busy){lastMessage=null;lastKind="";loadState()}};
$("alltab").onclick=()=>{mode="all";paint()};$("zerotab").onclick=()=>{mode="zero";paint()};
$("clear").onclick=()=>{selected.clear();lastMessage=null;lastKind="";paintSelected()};
$("buyselected").onclick=()=>openConfirm(curSelected(),msg("buySelectedTitle"));
$("language").onchange=()=>{
    setLanguage($("language").value);
    paintLanguage();
};
paintLanguage();
(async()=>{try{const j=await request("/api/job");job=j;if(j.status==="checking"||j.status==="running"){busy=true;pollJob()}}catch{}await loadState()})();
