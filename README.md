# Essence Chroma Shop · 英雄联盟蓝色精粹炫彩助手

**英雄联盟（LoL）蓝色精粹市集炫彩购买助手**。对照当前商城和你的收藏，找出可用蓝色精粹兑换的未拥有炫彩皮肤，支持预览、筛选和批量购买。

**A League of Legends Blue Essence Emporium chroma browser and bulk purchase assistant.** Find unowned chromas you can buy with Blue Essence, preview them, and review the total before purchasing.

[下载 Windows x64 便携版 / Download for Windows](https://github.com/Ariescoco/essence-chroma-shop/releases/latest) · [简体中文](#简体中文) · [English](#english)

## 简体中文

### Windows 快速启动

1. 打开《英雄联盟》客户端并登录。
2. 在 [GitHub Releases](https://github.com/Ariescoco/essence-chroma-shop/releases/latest) 的 **Assets** 下下载并解压 `EssenceChromaShop-Windows-x64.zip`。
3. 双击 **`EssenceChromaShop.exe`**。浏览器会打开助手。便携版无需安装 Python。

使用期间保持启动窗口和游戏客户端开启。若浏览器未自动打开，访问 [127.0.0.1:8765](http://127.0.0.1:8765/) 或使用启动窗口显示的地址。

### 怎么查可买的炫彩？

- **按英雄和皮肤浏览。** 搜索英雄、皮肤或炫彩名，查看颜色、预览图和蓝色精粹价格。
- **找出有原皮肤、但一款炫彩都没有的皮肤。** 点击「尚无炫彩的皮肤」，只看符合这一条件、且目前有炫彩可买的皮肤。
- **批量购买炫彩。** 可单买、跨皮肤勾选多款，或买下某位英雄、某款皮肤的全部可购炫彩。确认窗口会显示商品清单、总价和预计剩余余额。
- **切换界面语言。** 右上角可选中文或 English，浏览器会记住选择。英雄、皮肤和炫彩名称跟随游戏客户端。

### 常见问题

**为什么列表是空的，或少了商城里的炫彩？** 助手只显示客户端当前允许用蓝色精粹（BE）购买、且你还未拥有的炫彩。对非默认造型，你需要先拥有原皮肤。市集关闭、商品只接受点券（RP）、收藏刚变化或启用了筛选，都可能影响列表。先切回「全部可购」，再点「刷新藏品」。

**会用点券，或一打开工具就买东西吗？** 支持的支付方式只有蓝色精粹。你确认后，助手会重新核对商品、价格和余额，再按顺序逐项提交。若交易结果待核实，先到游戏客户端确认收藏和余额。

**需要输入账号密码或 API Key 吗？** 在游戏客户端登录即可。助手通过本机的 League Client Update（LCU）接口读取数据，操作页面运行在本机。

**为什么连不上客户端？** 确认客户端已登录，然后刷新藏品。切换游戏账号后重启助手。自定义安装路径可用 `--lockfile` 手动指定。默认端口被占用时可用 `--port 8766`。

### 从源码启动

下载或克隆本仓库。安装 [Python 3.11 或更新版本](https://www.python.org/downloads/windows/)，勾选 **Add Python to PATH**，再双击 **`start.cmd`**。首次启动会联网安装依赖到项目内的 `.venv`。

```cmd
start.cmd --lockfile "D:\Games\League of Legends\lockfile"
```

便携版也接受相同参数，可在命令行将 `start.cmd` 换成 `EssenceChromaShop.exe`。

## English

### Quick start on Windows

1. Open the League of Legends client and sign in.
2. In [GitHub Releases](https://github.com/Ariescoco/essence-chroma-shop/releases/latest), download and extract `EssenceChromaShop-Windows-x64.zip` from **Assets**.
3. Double-click **`EssenceChromaShop.exe`**. The assistant opens in your browser. The portable build requires no Python installation.

Keep the launcher window and game client open. If your browser does not open automatically, visit [127.0.0.1:8765](http://127.0.0.1:8765/) or use the address shown in the launcher window.

### Find and buy Essence Emporium chromas

- **Browse by champion and skin.** Search champion, skin, or chroma names and check chroma previews, color swatches, and Blue Essence prices.
- **Find owned skins with zero owned chromas.** Use **Skins with no owned chromas** to see eligible skins that have at least one chroma available to buy.
- **Buy chromas in batches.** Buy one chroma, choose several across skins, or buy all available chromas for a champion or skin. The confirmation dialog shows the items, total cost, and estimated remaining balance.
- **Choose Chinese or English** in the top-right corner. Your browser remembers the choice. Champion, skin, and chroma names come from the game client.

### FAQ

**Why is the list empty, or why are some chromas missing?** The list shows unowned chromas the client currently offers for Blue Essence (BE). For a non-base skin, you need to own the original skin. A closed Emporium, RP-only offers, a recent collection change, or active filters can affect what you see. Switch to **All available** and select **Refresh collection**.

**Which currency is used, and when is a purchase sent?** The assistant uses Blue Essence. After you confirm, it rechecks the items, prices, and balance, then submits purchases one at a time. If a transaction is pending verification, check your collection and balance in the game client before trying again.

**Do I need to enter my Riot password or an API key?** Sign in through the game client. The assistant uses the local League Client Update (LCU) interface and runs the web page on your PC.

**What if the assistant cannot connect to the game client?** Sign in and refresh the collection. Restart the assistant after switching accounts. Pass `--lockfile` for a custom client path or `--port 8766` if the default port is in use.

### Run from source

Download or clone this repository. Install [Python 3.11 or later](https://www.python.org/downloads/windows/) with **Add Python to PATH** selected, then double-click **`start.cmd`**. The first run installs dependencies into the project's `.venv`.

```cmd
start.cmd --lockfile "D:\Games\League of Legends\lockfile"
```

The portable executable accepts the same arguments. Use `EssenceChromaShop.exe` in place of `start.cmd` in the command above.

## 打包 Windows 便携版 · Build the portable Windows executable

在 Windows 上从项目根目录运行以下命令。Run these commands from the project root on Windows.

```cmd
python -m pip install -r requirements.txt pyinstaller
python -m PyInstaller --noconfirm --onefile --name EssenceChromaShop --add-data "web:web" chroma_shop.py
```

将 `dist\EssenceChromaShop.exe` 压缩为 ZIP 后可作为 GitHub Release 附件。Zip `dist\EssenceChromaShop.exe` to attach it to a GitHub Release.
