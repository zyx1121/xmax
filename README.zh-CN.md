<!-- 翻译自 README.md(2026-12-11 版)。只翻 "For AI agents" 以上的章节，英文版更新时一起改。 -->

<div align="center">

<h1>xmax</h1>

<p><strong>大家一起贴便利贴的共享圣诞树。</strong></p>

[![CI](https://img.shields.io/github/actions/workflow/status/zyx1121/xmax/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/zyx1121/xmax/actions)
[![License](https://img.shields.io/github/license/zyx1121/xmax?style=flat-square)](LICENSE)

[English](README.md) | [繁體中文](README.zh-TW.md) | **简体中文**

</div>

![The tree](app/opengraph-image.jpg)

打开 [xmax.zyx.tw](https://xmax.zyx.tw)，按星星，写一张便利贴并用暱称署名。便利贴会贴在树上给所有人看，每张都有自己的分享链接。

## 功能

- **转动圣诞树**：拖曳它，或让它自己转。场景在 Blender 烘焙好，再用 three.js 实时画出，手机也能全速转动。
- **写便利贴**：按星星。暱称存在浏览器里，不用登录。
- **读所有便利贴**：底部循环的一排会把树转到中间那张，点一下就打开。
- **分享便利贴**：每张都有自己的网址 `/n/<id>`，附聊天软件用的预览图。
- **晚上也好看**：页面跟着系统主题，深色时树会变暗、灯会闪。
- **倒数天数**：页面上方依你的时钟倒数到圣诞节。

## 快速开始

```sh
bun install
bun run dev
```

打开 http://localhost:3000，树会加载。便利贴存在 `data/xmas.db`。

## 使用方式

- **写**：按星星(或指着它的 👉)，输入内容，再按 📌。
- **分享**：打开一张便利贴，按 🔗。手机会开分享菜单，电脑会拷贝链接。
- **删除便利贴**(只限拥有者)：`curl -X DELETE "https://xmax.zyx.tw/api/notes?id=<id>" -H "authorization: Bearer $XMAX_TOKEN"`。

## 设置

| 参数 | 作用 | 预设 |
|------|------|------|
| `XMAX_TOKEN` | 可以删除便利贴的 Bearer token，32 字符以上。留空就不能删 | 空 |
| `DATA_DIR` | SQLite 档 `xmas.db` 所在的目录 | `data/`(映像里是 `/data`) |
| `XMAX_VERSION` | `compose.yaml` 运行的映像 tag | `latest` |
| `XMAX_BIND`、`XMAX_PORT` | 容器公开的地址与 port | `127.0.0.1`、`3000` |

## 运作方式

```mermaid
flowchart LR
  K[Holiday Kit models] --> B[render/scene.py in Blender] --> P[public/3d and scene.json]
  P --> T[lib/diorama.ts with three.js]
  DB[(SQLite notes)] --> API[app/api/notes] --> T
```

Blender 把所有光线烘焙进 2 张贴图，所以页面不用打光就能画出场景，任何角度都只差一格画面。每张便利贴记录在树上的角度与高度，`lib/scene.ts` 用 `scene.json` 的相机把它投影到画面上。服务器只保存用来删除便利贴的 `XMAX_TOKEN`。

## 其他

给 AI agent 的结构化信息与开发说明在[英文版](README.md#for-ai-agents)。

## 授权

[MIT](LICENSE)。3D 模型维持各自的授权：[Holiday Kit](https://kenney.nl/assets/holiday-kit)，Kenney 制作，CC0。
