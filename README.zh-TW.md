<!-- 翻譯自 README.md(2026-12-11 版)。只翻 "For AI agents" 以上的章節，英文版更新時一起改。 -->

<div align="center">

<h1>xmax</h1>

<p><strong>大家一起貼便利貼的共享聖誕樹。</strong></p>

[![CI](https://img.shields.io/github/actions/workflow/status/zyx1121/xmax/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/zyx1121/xmax/actions)
[![License](https://img.shields.io/github/license/zyx1121/xmax?style=flat-square)](LICENSE)

[English](README.md) | **繁體中文** | [简体中文](README.zh-CN.md)

</div>

![The tree](app/opengraph-image.jpg)

打開 [xmax.zyx.tw](https://xmax.zyx.tw)，按星星，寫一張便利貼並用暱稱署名。便利貼會貼在樹上給所有人看，每張都有自己的分享連結。

## 功能

- **轉動聖誕樹**：拖曳它，或讓它自己轉。場景在 Blender 烘焙好，再用 three.js 即時畫出，手機也能全速轉動。
- **寫便利貼**：按星星。暱稱存在瀏覽器裡，不用登入。
- **讀所有便利貼**：底部循環的一排會把樹轉到中間那張，點一下就打開。
- **分享便利貼**：每張都有自己的網址 `/n/<id>`，附聊天軟體用的預覽圖。
- **晚上也好看**：頁面跟著系統主題，深色時樹會變暗、燈會閃。
- **倒數天數**：頁面上方依你的時鐘倒數到聖誕節。

## 快速開始

```sh
bun install
bun run dev
```

打開 http://localhost:3000，樹會載入。便利貼存在 `data/xmas.db`。

## 使用方式

- **寫**：按星星(或指著它的 👉)，輸入內容，再按 📌。
- **分享**：打開一張便利貼，按 🔗。手機會開分享選單，電腦會複製連結。
- **刪除便利貼**(只限擁有者)：`curl -X DELETE "https://xmax.zyx.tw/api/notes?id=<id>" -H "authorization: Bearer $XMAX_TOKEN"`。

## 設定

| 參數 | 作用 | 預設 |
|------|------|------|
| `XMAX_TOKEN` | 可以刪除便利貼的 Bearer token，32 字元以上。留空就不能刪 | 空 |
| `DATA_DIR` | SQLite 檔 `xmas.db` 所在的目錄 | `data/`(映像裡是 `/data`) |
| `XMAX_VERSION` | `compose.yaml` 執行的映像 tag | `latest` |
| `XMAX_BIND`、`XMAX_PORT` | 容器公開的位址與 port | `127.0.0.1`、`3000` |

## 運作方式

```mermaid
flowchart LR
  K[Holiday Kit models] --> B[render/scene.py in Blender] --> P[public/3d and scene.json]
  P --> T[lib/diorama.ts with three.js]
  DB[(SQLite notes)] --> API[app/api/notes] --> T
```

Blender 把所有光線烘焙進 2 張貼圖，所以頁面不用打光就能畫出場景，任何角度都只差一格畫面。每張便利貼記錄在樹上的角度與高度，`lib/scene.ts` 用 `scene.json` 的相機把它投影到畫面上。伺服器只保存用來刪除便利貼的 `XMAX_TOKEN`。

## 其他

給 AI agent 的結構化資訊與開發說明在[英文版](README.md#for-ai-agents)。

## 授權

[MIT](LICENSE)。3D 模型維持各自的授權：[Holiday Kit](https://kenney.nl/assets/holiday-kit)，Kenney 製作，CC0。
