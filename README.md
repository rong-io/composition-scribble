# composition-scribble

Live: [https://composition-scribble.rong-io.workers.dev](https://composition-scribble.rong-io.workers.dev)

---

## English

Randomly generate composition lines (straight, curve, scribble, closed shape) for use as sketch drafts. Pure algorithm, no AI.

This is an independent rewrite. The idea comes from [@oooooo0________](https://x.com/oooooo0________)’s [Random Pattern Generator](https://0w0randompattern.netlify.app/). That site has no public source and no license. This repo does not copy its code or layout, and is not affiliated with the original author.

### Features

- Sheet size: square, A4, 16:9, 4:3, custom
- Mark kind: mix, scribble, cubic Bézier, arc, straight, closed shape
- Count, weight, opacity, complexity
- Ink and paper colors
- Optional watermark (empty by default)
- Generate, save PNG, Space to generate
- Languages: TW, CN, JP, EN
- Light / dark theme
- Latin UI stays Fira Mono. TW / CN / JP use [jf open 粉圓 2.1](https://github.com/justfont/open-huninn-font) (SIL OFL)

### Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8765
```

Then open `http://127.0.0.1:8765`.

### Deploy to Cloudflare

This site is static files. The public URL is a Cloudflare Worker:

[https://composition-scribble.rong-io.workers.dev](https://composition-scribble.rong-io.workers.dev)

1. Install a Cloudflare account and run `npx wrangler login`.
2. In the repo root, deploy the folder as static assets:

```bash
npx wrangler deploy --assets=./ --name composition-scribble
```

3. Open the `*.workers.dev` URL Wrangler prints.

You can also create a Worker with static assets in the [Cloudflare Dashboard](https://dash.cloudflare.com/) and upload this folder. Leave the build command empty. Point the asset directory at the repo root so `index.html` is the entry file.

A second Workers or Pages project on the same account does not replace this one. Each project has its own URL.

### License

MIT. See [LICENSE](LICENSE).

The bundled CJK font is [jf open 粉圓 2.1](https://github.com/justfont/open-huninn-font) by justfont, SIL Open Font License 1.1. See [fonts/OFL.txt](fonts/OFL.txt).

---

## 繁體中文

隨機產生構圖線（直線、曲線、塗鴉、封閉形），當素描草稿用。純演算法，不用 AI。

這是獨立重寫。靈感來自 [@oooooo0________](https://x.com/oooooo0________) 的 [Random Pattern Generator](https://0w0randompattern.netlify.app/)。原站沒有公開原始碼，也沒有授權條款。本專案沒有複製原站程式碼或版面，與原作者無關。

線上使用：[https://composition-scribble.rong-io.workers.dev](https://composition-scribble.rong-io.workers.dev)

### 功能

- 畫布：正方形、A4、16:9、4:3、自訂
- 線種：混合、塗鴉、三次貝茲、圓弧、直線、封閉形
- 條數、粗細、不透明度、複雜度
- 線色、紙色
- 浮水印可留空
- 產生、存成 PNG、空白鍵產生
- 語言：TW、CN、JP、EN
- 淺色／深色主題
- 拉丁字用 Fira Mono。繁中、簡中、日文用 [jf open 粉圓 2.1](https://github.com/justfont/open-huninn-font)（SIL OFL）

### 本機執行

用瀏覽器開啟 `index.html`，或在資料夾跑靜態伺服器：

```bash
python3 -m http.server 8765
```

然後打開 `http://127.0.0.1:8765`。

### 部署到 Cloudflare

這是靜態網站。目前公開網址是 Cloudflare Worker：

[https://composition-scribble.rong-io.workers.dev](https://composition-scribble.rong-io.workers.dev)

1. 準備 Cloudflare 帳號，執行 `npx wrangler login`。
2. 在專案根目錄把資料夾當靜態資源部署：

```bash
npx wrangler deploy --assets=./ --name composition-scribble
```

3. 打開 Wrangler 印出的 `*.workers.dev` 網址。

也可以在 [Cloudflare Dashboard](https://dash.cloudflare.com/) 新建 Worker（靜態資源），把這個資料夾上傳。Build 指令留空。資源目錄設成專案根目錄，讓 `index.html` 當入口。

同一個帳號再多一個 Worker 或 Pages 專案，不會蓋掉這個站。每個專案有自己的網址。

### 授權

MIT。見 [LICENSE](LICENSE)。

內建中日文字型是 justfont 的 [jf open 粉圓 2.1](https://github.com/justfont/open-huninn-font)，SIL Open Font License 1.1。見 [fonts/OFL.txt](fonts/OFL.txt)。
