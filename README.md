# 璀璨宝石 · Splendor 原版与全扩展

零构建依赖的《璀璨宝石（Splendor）》2014 原版 + 《璀璨之城（Cities of Splendor）》三大官方扩展网页桌游，内置全部 **149 份原版素材**（90 张基础发展卡、30 张东方发展卡、10 位贵族、14 座城市、5 项贸易站技能与 4 色家族纹章、6 色宝石筹码与 6 款卡背），支持单人 AI、同屏热座与 **2–4 人实时联机对战**。

> 声明：本项目仅供个人学习与非盈利本地娱乐，不作任何商业用途。原作《Splendor》及《Cities of Splendor》版权归 Space Cowboys / Asmodee 及设计师 Marc André 所有。

## 功能特性

- **100% 原版基础 + 三大官方扩展（可单独或任意组合开启）**：
  - **2014 原版基础**：90 张发展卡 + 10 位文艺复兴贵族 + 6 色宝石筹码。
  - **东方扩展（The Orient）**：30 张红背东方发展卡（双黄金袋、百搭配袋、双倍永久宝石、贵族预订、弃卡换分、免费联级拿卡）。
  - **城市扩展（The Cities）**：14 座原版城市板块替代贵族，达成城市声望与宝石加成要求触发终局。
  - **贸易站扩展（Trading Posts）**：5 项家族纹章技能（购卡补石、同色加赠、双倍黄金、尊荣 +5 分、纹章加分）。
- **单人 AI 与本地同屏**：支持 2–4 人局、入门 / 标准 / 大师三档 AI、撤销、本地自动存档续玩。
- **2–4 人实时联机**：支持 6 位房间码、一键复制邀请链接、内置二维码扫码加入、大厅实时勾选扩展组合、AI 补位、盲保留手牌加密隐蔽与断线自动重连。

## 本地运行与测试

### 1. 运行自动化测试

```sh
cd /Users/bytedance/workspace/zqlab/splendor
node --test
```

### 2. 启动本机服务（单机 + 联机）

```sh
cd /Users/bytedance/workspace/zqlab/splendor
node server.mjs
```

打开浏览器访问：[http://127.0.0.1:8778](http://127.0.0.1:8778)

### 3. 局域网 Wi-Fi 好友联机

同一 Wi-Fi 下使用本机局域网 IP 启动（Mac Wi-Fi 接口通常为 `en0`）：

```sh
cd /Users/bytedance/workspace/zqlab/splendor
LAN_IP=$(ipconfig getifaddr en0)
BIND_HOST=0.0.0.0 PUBLIC_ORIGIN="http://$LAN_IP:8778" node server.mjs
```

房主点击「好友联机对战」创建房间后，好友扫描页面上的二维码或打开邀请链接即可加入！

### 4. 公网部署（可选 Cloudflare Workers）

房间服务已内置 `worker.mjs` + `wrangler.toml`（Cloudflare Workers + Durable Objects），按需配置后执行 `npx wrangler@4 deploy` 即可部署公网联机后端。
