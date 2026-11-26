// Bundles the site into publish.html (inline CSS and JS) for hosting as a single page.
const fs = require("fs"), path = require("path");
const dir = __dirname, read = (f) => fs.readFileSync(path.join(dir, f), "utf8");
const html = read("index.html");
const font = html.match(/<link href="https:\/\/fonts\.googleapis\.com[^>]+>/)[0];
let body = html.split(/<body>/)[1].split(/<\/body>/)[0];
body = body.replace(/<script src="js\/(\w+)\.js"><\/script>/g, (_, n) => `<script>\n${read(`js/${n}.js`)}\n</script>`);
const css = read("css/style.css") + `\nbody::before { content: ""; position: fixed; inset: 0 0 auto; height: env(safe-area-inset-top, 0px); z-index: 10; background: var(--bg); }\n`;
const out = `<title>Chicrestempire</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="description" content="Handpicked shoes and bags for women, men, kids and babies. Retail and wholesale, delivered across Nigeria and the UK.">
${font}
<style>
${css}
</style>
${body}`;
fs.writeFileSync(path.join(dir, "publish.html"), out);
console.log("publish.html", (out.length / 1024).toFixed(1) + " KB");
