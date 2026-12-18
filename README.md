# 精粹炫彩助手 · Essence Chroma Shop

[简体中文](#简体中文) · [English](#english)

## 简体中文

这是一个在本机运行的《英雄联盟》蓝色精粹市集助手。它读取已登录客户端的商城、藏品和余额，按英雄和皮肤展示当前可用蓝色精粹兑换的未拥有炫彩。可以筛选没有任何炫彩的皮肤，也可以单买、多选，或按皮肤、英雄整组购买。每次购买前都会显示清单、总价和预计剩余余额。

### Windows 启动

1. 打开《英雄联盟》客户端并登录。
2. 下载并解压 Windows 便携版，双击 **`EssenceChromaShop.exe`**。便携版无需安装 Python。
3. 浏览器会自动打开助手。右上角可切换 **中文 / English**。界面会记住选择，英雄、皮肤和炫彩名称跟随游戏客户端。

如果你下载的是 GitHub 源码 ZIP，完整解压后，安装一次 [Python 3.11 或更新版本](https://www.python.org/downloads/windows/)，勾选安装程序的 **Add Python to PATH**，再双击 **`start.cmd`**。首次启动会联网把依赖安装到项目内的 `.venv`，以后可以直接双击。

使用期间保持启动窗口和游戏客户端开启。若浏览器未自动打开，访问 [127.0.0.1:8765](http://127.0.0.1:8765/) 或使用启动窗口显示的地址。换账号后重启助手。市集关闭时可能没有可购商品。

如果游戏安装到了其他磁盘，助手也会尝试从正在运行的客户端定位。下面的命令可以手动指定客户端安装目录下的 `lockfile`。

```cmd
start.cmd --lockfile "D:\Games\League of Legends\lockfile"
```

便携版同样支持 `--lockfile`。若默认端口被占用，可以关闭之前的助手窗口，或传入 `--port 8766`。

## English

Essence Chroma Shop is a local League of Legends companion for the Blue Essence Emporium. It groups unowned chromas by champion and skin using the signed-in client's shop, collection, and balance. Filter for skins with zero owned chromas, buy individual chromas, select a batch, or buy all available chromas for a skin or champion. Review the items, total, and estimated balance before confirming.

### Getting started on Windows

1. Open the League of Legends client and sign in.
2. Download and extract the portable Windows ZIP, then double-click **`EssenceChromaShop.exe`**. The portable build requires no Python installation.
3. The assistant opens in your browser. Choose **中文 / English** in the top-right corner. Your browser remembers the choice. Champion, skin, and chroma names come from the game client.

For the GitHub source ZIP, extract the full archive, install [Python 3.11 or later](https://www.python.org/downloads/windows/) with **Add Python to PATH** selected, then double-click **`start.cmd`**. The first run downloads dependencies into the project's `.venv`. Subsequent launches reuse it.

Keep both the launcher window and the game client open while using the assistant. If the browser does not open automatically, visit [127.0.0.1:8765](http://127.0.0.1:8765/) or use the address shown in the launcher window. Restart the assistant after switching game accounts. Offers may be empty while the Emporium is closed.

The assistant checks the default installation directory and can look up the running client on Windows. The following command sets the path to the `lockfile` in your League of Legends installation.

```cmd
start.cmd --lockfile "D:\Games\League of Legends\lockfile"
```

The portable executable also accepts `--lockfile`. If the default port is in use, close the previous launcher or pass `--port 8766`.

## 打包 Windows 便携版 · Build the portable Windows executable

在 Windows 上从项目根目录运行以下命令。Run these commands from the project root on Windows.

```cmd
python -m pip install -r requirements.txt pyinstaller
python -m PyInstaller --noconfirm --onefile --name EssenceChromaShop --add-data "web:web" chroma_shop.py
```

将 `dist\EssenceChromaShop.exe` 压缩为 ZIP 后可作为 GitHub Release 附件。Zip `dist\EssenceChromaShop.exe` to attach it to a GitHub Release.
