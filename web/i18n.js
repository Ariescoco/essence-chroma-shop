"use strict";

const translations = {
    title: ["精粹炫彩助手", "Essence Chroma Shop"],
    language: ["界面语言", "Interface language"],
    subtitle: ["仅使用蓝色精粹 · 本地客户端", "Blue Essence only · Local client"],
    essence: ["蓝色精粹", "Blue Essence"],
    heading: ["精粹市集炫彩", "Essence Emporium Chromas"],
    intro: ["仅展示当前可用蓝色精粹兑换、尚未拥有的炫彩。", "Browse unowned chromas currently available for Blue Essence."],
    search: ["搜索英雄 / 皮肤 / 炫彩", "Search champions, skins, or chromas"],
    refresh: ["刷新藏品", "Refresh collection"],
    all: ["全部可购", "All available"],
    zero: ["尚无炫彩的皮肤", "Skins with no owned chromas"],
    zeroCount: ["尚无炫彩的皮肤 ({count})", "Skins with no owned chromas ({count})"],
    championsSkins: ["英雄 / 皮肤", "Champions / Skins"],
    available: ["在售未拥有炫彩", "Available unowned chromas"],
    totalCost: ["全部购买所需精粹", "Blue Essence for all"],
    reading: ["正在读取本地英雄联盟客户端…", "Connecting to the local League of Legends client…"],
    footer: ["勾选炫彩后可统一购买；也可直接购买某款皮肤或某英雄的全部可购炫彩。", "Select chromas to buy together, or buy all available chromas for a skin or champion."],
    selected: ["已选 {count} 款炫彩", "Selected chromas: {count}"],
    selectHint: ["勾选想要购买的炫彩", "Select the chromas you want to buy."],
    clear: ["清空", "Clear"],
    buySelected: ["购买已选", "Buy selected"],
    confirmBatch: ["确认批量购买", "Confirm batch purchase"],
    confirmHint: ["助手会先核对商品和总价，再逐项购买。遇到异常会停止，请先在客户端核对交易。", "The assistant checks all items and the total before buying one at a time. If it stops, check the transaction in the game client."],
    cancel: ["取消", "Cancel"],
    confirmPurchase: ["确认购买", "Confirm purchase"],
    confirmCount: ["确认购买 {count} 款", "Confirm purchase ({count})"],
    buySelectedTitle: ["购买已勾选炫彩", "Buy selected chromas"],
    checkingProgress: ["核对批量商品 · {current}/{total}", "Checking items · {current}/{total}"],
    buyingProgress: ["正在批量购买 · {current}/{total}", "Buying chromas · {current}/{total}"],
    reduceSelection: ["余额不足，减少所选商品", "Insufficient balance. Select fewer items."],
    remaining: ["购买后预计剩余 {balance} 精粹", "Estimated balance after purchase: {balance} BE"],
    selectAll: ["全选", "Select all"],
    deselectAll: ["取消全选", "Deselect all"],
    insufficient: ["蓝色精粹余额不足。", "Insufficient Blue Essence."],
    results: ["{champions} 名英雄 · {skins} 款皮肤符合搜索", "Matching champions: {champions} · Matching skins: {skins}"],
    heroCounts: ["{skins} 款皮肤 · {chromas} 款可购炫彩", "Skins: {skins} · Available chromas: {chromas}"],
    buyChampion: ["购买该英雄全部", "Buy all for champion"],
    buySkin: ["购买该款全部", "Buy all for skin"],
    allFor: ["{name} · 全部可购炫彩", "{name} · All available chromas"],
    baseSkin: ["默认造型", "Base skin"],
    ownedSkin: ["已拥有原皮肤", "Skin owned"],
    chromaCounts: ["已拥有 {owned} · 可购 {available}", "Owned: {owned} · Available: {available}"],
    chooseChroma: ["选择 {name}", "Select {name}"],
    checkChroma: ["勾选 {name}", "Include {name}"],
    pending: ["待核实", "Pending"],
    buy: ["购买", "Buy"],
    noResults: ["没有搜索结果。", "No search results."],
    emptyZero: ["本期没有符合条件的零炫彩皮肤。", "No eligible skins with zero owned chromas this time."],
    emptyAll: ["当前没有可购买的炫彩。", "No chromas are currently available to buy."],
    requestFailed: ["请求失败。请确认本地助手仍在运行。", "Request failed. Check that the local assistant is still running."],
    refreshing: ["正在刷新藏品及商城…", "Refreshing your collection and the shop…"],
    modalCount: ["共 {count} 款炫彩", "Chromas: {count}"],
    modalBalance: ["当前余额 {balance} · 购买后预计 {remaining}", "Current balance: {balance} · Estimated after purchase: {remaining}"],
    reconnecting: ["无法读取购买进度，正在重连。购买按钮暂时锁定。", "Reconnecting to read purchase progress. Purchase controls are temporarily locked."],
    submitting: ["正在提交购买任务…", "Submitting purchase…"],
    clientUnavailable: ["无法读取客户端。请打开英雄联盟并登录后刷新。", "Cannot read the client. Open League of Legends, sign in, and refresh."],
    clientDisconnected: ["客户端请求超时或断开连接。", "The game client timed out or disconnected."],
    clientHttp: ["客户端接口返回 HTTP {status}。", "The game client returned HTTP {status}."],
    imageUnavailable: ["预览图片不可用。", "Preview image unavailable."],
    invalidClientResponse: ["客户端返回了无法解析的响应。", "The game client returned an unreadable response."],
    walletUnavailable: ["无法核实蓝色精粹余额，已暂停购买。", "Could not verify the Blue Essence balance. Purchase paused."],
    clientNotLoggedIn: ["客户端尚未完成登录。", "The game client is still signing in."],
    accountChangedRestart: ["检测到已更换账号。请重启本地助手。", "The game account changed. Restart the local assistant."],
    offerUnavailable: ["客户端判定商品不可购买，请刷新。", "The game client marked this item unavailable. Refresh the collection."],
    skinNotOwned: ["客户端未确认拥有所需原皮肤。", "The game client could not verify ownership of the required skin."],
    priceUnavailable: ["蓝色精粹价格有变化、已不可用或余额不足。购买未提交。", "The Blue Essence price changed, is unavailable, or exceeds your balance. Purchase was not submitted."],
    batchLimit: ["请选择 1–500 个炫彩。", "Select between 1 and 500 chromas."],
    invalidItem: ["商品数据无效。", "Invalid item data."],
    duplicateItems: ["选项中有重复商品。", "The selection contains duplicate items."],
    batchInProgress: ["上一批购买尚未结束，请等待。", "A purchase is in progress. Wait for it to finish."],
    checkingBatch: ["正在核对所有选中商品及余额…", "Checking the selected items and balance…"],
    offersChanged: ["商品价格、藏品状态或上一笔交易状态有变化。购买未提交，请刷新后重新选择。", "A price or ownership status changed, or an earlier transaction is pending. Nothing was submitted. Refresh and select your items again."],
    insufficientBatch: ["蓝色精粹余额不足以支付整批商品。", "Insufficient Blue Essence for the full batch."],
    accountChangedCancel: ["账号已更换，已取消购买。", "The game account changed. Purchase canceled."],
    checkingItem: ["核对商品 {current}/{total} · {name}", "Checking item {current}/{total} · {name}"],
    batchBalanceChanged: ["余额已变化，无法支付整批商品。", "Your balance changed and no longer covers this batch."],
    buyingBatch: ["核价完成，正在逐项购买…", "Price checks complete. Buying items one at a time…"],
    accountChangedStop: ["账号已更换，已停止剩余购买。", "The game account changed. Remaining purchases stopped."],
    alreadyOwned: ["检测到商品已拥有，已停止剩余购买，请刷新后重新选择。", "An item is already owned. Remaining purchases stopped. Refresh and select your items again."],
    insufficientStop: ["余额不足，已停止剩余购买。", "Insufficient balance. Remaining purchases stopped."],
    buyingItem: ["购买 {current}/{total} · {name}", "Buying item {current}/{total} · {name}"],
    previousPurchasePending: ["该商品上次交易尚未核实，已停止购买。", "A previous purchase of this item is pending. Purchase stopped."],
    purchaseUnverified: ["交易结果待核实，已停止后续购买并阻止重复提交。{detail}", "The transaction could not be verified. Remaining purchases stopped and repeat submissions are blocked. {detail}"],
    checkClient: ["请先在客户端核对。", "Check the game client first."],
    unexpectedPurchaseError: ["出现意外错误，已停止剩余购买。请先核对客户端交易记录。", "An unexpected error stopped the remaining purchases. Check the game client before trying again."],
    batchStopped: ["已确认购买 {done}/{total} 款，花费 {spent} 蓝色精粹。{detail}", "Confirmed {done}/{total} purchases for {spent} Blue Essence. {detail}"],
    batchSuccess: ["购买完成：{done} 款，花费 {spent} 蓝色精粹。", "Purchase complete. Chromas: {done} · Blue Essence spent: {spent}."],
    accessDenied: ["禁止访问。", "Access denied."],
    imageNotFound: ["图片不存在。", "Image not found."],
    notFound: ["未找到。", "Not found."],
    readFailed: ["读取失败，请刷新或确认客户端在线。", "Unable to load data. Refresh or check that the game client is online."],
    purchaseAccessDenied: ["只接受来自本页面的购买请求。", "Purchase requests must come from this page."],
    invalidRequest: ["无效请求。", "Invalid request."],
    requestUnverified: ["交易无法核实，请先检查客户端。", "Could not verify the transaction. Check the game client first."],
};

const languageStorageKey = "league-help-language";
const browserLanguage = /^zh\b/i.test(navigator.language) ? "zh" : "en";
let language = browserLanguage;
try {
    const saved = localStorage.getItem(languageStorageKey);
    if (saved === "zh" || saved === "en") language = saved;
} catch {
    // The browser may disable storage for this page.
}

const fmt = number => Number(number).toLocaleString(language === "zh" ? "zh-CN" : "en-US");
const msg = (key, params = {}) => ({key, params});

function tr(key, params = {}) {
    const template = (translations[key] ?? translations.requestFailed)[language === "zh" ? 0 : 1];
    return template.replace(/\{(\w+)\}/g, (_, name) => {
        const value = params[name];
        if (typeof value === "number") return fmt(value);
        if (value && typeof value === "object") return textFor(value);
        return value ?? "";
    });
}

function textFor(message) {
    return message ? tr(message.key, message.params) : "";
}

function setLanguage(value) {
    language = value;
    try {
        localStorage.setItem(languageStorageKey, value);
    } catch {
        // Switching languages still works without storage.
    }
}
