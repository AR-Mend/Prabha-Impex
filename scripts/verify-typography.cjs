const fs = require("fs");
const path = require("path");
const http = require("http");
const assert = require("assert");
const { chromium } = require("playwright-core");
const postcss = require("postcss");

const root = path.resolve(__dirname, "..");
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg",
  ".webp": "image/webp", ".svg": "image/svg+xml", ".ico": "image/x-icon"
};
const server = http.createServer((req, res) => {
  const file = path.resolve(root, "." + decodeURIComponent(new URL(req.url, "http://localhost").pathname));
  if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  fs.readFile(file, (error, data) => {
    if (error) { res.writeHead(404).end(); return; }
    res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  });
});

async function run() {
  const components = ["styles.css", "experience.css", "catalogue.css", "support-cards.css"];
  for (const file of components) {
    const css = postcss.parse(fs.readFileSync(path.join(root, file), "utf8"));
    css.walkDecls(decl => {
      assert(!/^(font($|-)|line-height$|letter-spacing$)/i.test(decl.prop),
        file + " contains a typography declaration: " + decl.prop);
    });
  }
  const files = fs.readdirSync(root).filter(file => file.endsWith(".html")).sort();
  for (const file of files) {
    const html = fs.readFileSync(path.join(root, file), "utf8");
    const sheets = [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/gi)].map(match => match[0]);
    assert(sheets.at(-1)?.includes("typography.css"), file + " stylesheet order");
  }
  const executablePath = process.env.CHROME_PATH || [
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
  ].find(file => fs.existsSync(file));
  const browser = await chromium.launch({ executablePath, headless: true });
  const failures = [];
  try {
    for (const [size, viewport] of Object.entries({
      desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 }
    })) {
      const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
      let errors = [];
      page.on("pageerror", error => errors.push(error.message));
      for (const file of files) {
        errors = [];
        try {
          await page.goto("http://127.0.0.1:" + server.address().port + "/" + file);
          if (["about.html", "vision-mission.html"].includes(file)) {
            await page.waitForURL(/index\.html#/);
            console.log(size, file, "redirect OK");
            continue;
          }
          await page.evaluate(() => document.fonts.ready);
          const result = await page.evaluate(() => {
            const style = selector => {
              const el = document.querySelector(selector);
              if (!el) return null;
              const css = getComputedStyle(el);
              return { family: css.fontFamily, size: css.fontSize, style: css.fontStyle };
            };
            return {
              heading: style("main h1:not(.visually-hidden), main h2"),
              accent: style("main h2 em, main h1 em"),
              headingIssues: [...document.querySelectorAll("main h1:not(.visually-hidden), main h2")]
                .filter(el => !getComputedStyle(el).fontFamily.includes("Georgia")).length,
              accentIssues: [...document.querySelectorAll("main h1 em, main h2 em")]
                .filter(el => getComputedStyle(el).fontStyle !== "italic").length,
              accentColors: [...new Set([...document.querySelectorAll("main h1 em, main h2 em")]
                .map(el => getComputedStyle(el).color))],
              reading: style("main p:not(.eyebrow):not(.code):not(.catalogue-status)"),
              nav: style(".main-nav summary"),
              fontLoaded: document.fonts.check('16px "DM Sans"')
            };
          });
          assert(result.heading?.family.includes("Georgia"), "Heading face");
          assert.equal(result.headingIssues, 0, "Heading face coverage");
          assert.equal(result.accentIssues, 0, "Italic accent coverage");
          if (result.accent) assert.equal(result.accent.style, "italic", "Heading accent");
          if (result.reading) assert(result.reading.family.includes("Georgia"), "Reading face");
          if (result.nav) assert(result.nav.family.includes("DM Sans"), "Navigation face");
          assert(result.fontLoaded, "DM Sans unavailable");

          if (file === "products.html") {
            const card = page.locator(".catalogue-card").first();
            await card.waitFor();
            assert((await card.locator("strong").evaluate(el => getComputedStyle(el).fontFamily)).includes("Georgia"), "Product card face");
            await card.click();
            assert(await page.locator(".product-dialog[open]").isVisible(), "Product dialog");
            assert((await page.locator(".dialog-summary").evaluate(el => getComputedStyle(el).fontFamily)).includes("Georgia"), "Product summary face");
            await page.locator(".product-dialog .dialog-close").click();
          }
          if (["services.html", "training.html"].includes(file)) {
            await page.locator("[data-support-card]").first().click();
            assert(await page.locator(".support-dialog[open]").isVisible(), "Support dialog");
            assert((await page.locator(".support-dialog-summary").evaluate(el => getComputedStyle(el).fontFamily)).includes("Georgia"), "Support summary face");
            await page.getByLabel("Close details").click();
          }
          assert.deepEqual(errors, [], "Page errors");
          console.log(size, file, "OK", "accents:", result.accentColors.join(", ") || "none");
        } catch (error) {
          failures.push(size + " " + file + ": " + error.message);
        }
      }
      await page.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  if (failures.length) throw new Error(failures.join("\n"));
}
server.listen(0, "127.0.0.1", () => run().catch(error => {
  console.error(error);
  server.close();
  process.exitCode = 1;
}));
