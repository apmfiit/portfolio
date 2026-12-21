const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
const root = path.join(__dirname, "..");
const catalog = JSON.parse(fs.readFileSync(path.join(root, "content/projects.generated.json"), "utf8"));
const files = fs.readdirSync(path.join(root, "content/data/projects")).filter((f) => f.endsWith(".json"));
assert.equal(catalog.length, files.length, "Every CMS case must appear in the catalog");
const ruCV = "/Petr-Afanasyev-CV-RU.pdf";
const enCV = "/Petr-Afanasyev-CV-EN.pdf";
assert.ok(fs.existsSync(path.join(root, "out", ruCV)), "Russian CV must ship with the site");
assert.ok(fs.existsSync(path.join(root, "out", enCV)), "English CV must ship with the site");
for (const locale of ["ru", "en"]) {
  const prefix = locale === "en" ? "/en" : "";
  for (const route of ["/", "/about/", ...catalog.map((p) => `/work/${p.slug}/`)]) {
    const url = prefix + route;
    const html = fs.readFileSync(path.join(root, "out", url, "index.html"), "utf8");
    assert.ok(html.includes(`<html lang="${locale}"`), `Wrong language: ${url}`);
    assert.ok(html.includes(`<link rel="canonical" href="https://petrafanasyev.com${url}"`), `Wrong canonical: ${url}`);
    const [cv, otherCV] = locale === "en" ? [enCV, ruCV] : [ruCV, enCV];
    assert.ok(html.split("<a ").slice(1).some((part) => {
      const attrs = part.split(">")[0];
      return attrs.includes(`href="${cv}"`) && /\bdownload\b/.test(attrs);
    }) && !html.includes(`href="${otherCV}"`), `Wrong CV link: ${url}`);
    if (route === "/work/vtb-push-onboarding/") {
      assert.equal((html.match(/<span class="sr-only">(?:Exact figure withheld|Точное значение скрыто)<\/span>/g) || []).length, 2, "Expected two accessible redactions");
      assert.doesNotMatch(html, /\d[.,]\d+\s*(?:млн|M\b|million)/i, "Keep absolute registration figures out of the export");
    }
    for (const [lang, href] of [["ru", route], ["en", `/en${route}`]]) {
      assert.ok(html.includes(`hrefLang="${lang}" href="https://petrafanasyev.com${href}"`), `Wrong alternate: ${url}`);
    }
  }
}
// Exercise the actual TSX text splitters, not a duplicated implementation.
for (const prefix of ["", "/en"]) {
  const html = fs.readFileSync(path.join(root, "out", prefix, "work/vtb-push-onboarding/index.html"), "utf8");
  assert.ok(html.includes('data-vtb-push-demo="true"'), "VTB case must include the push notification demo");
  assert.equal(html.split('data-push-cover="web"').length - 1, 2, "VTB hero and release must both show the animated cover");
  assert.ok(html.includes('data-vtb-ecosystem="live"'), "VTB case must include its live ecosystem diagram");
  assert.ok(!/<img[^>]+src="\/images\/cases\/vtb-push-onboarding\/img-2\.png"/.test(html), "Static ecosystem image must be replaced");
}
assert.ok(fs.statSync(path.join(root, "out/images/vtb-ecosystem/omega-ui-geometric-vf.ttf")).size > 0, "Omega UI font must ship with the diagram");

const pushDemo = fs.readFileSync(path.join(root, "out/demos/vtb-push-notifications/index.html"), "utf8");
assert.ok(pushDemo.includes('id="replay"') && pushDemo.includes('id="toggle"'), "Push demo must ship playback controls");

// Catch prefix optimization regressions in the shipped CSS, not just the source.
const chunks = path.join(root, "out/_next/static/chunks");
const css = fs.readdirSync(chunks).filter((file) => file.endsWith(".css"))
  .map((file) => fs.readFileSync(path.join(chunks, file), "utf8")).join("\n");
const glassRule = css.match(/\.VtbEcosystem[^{}]*__disc\s*\{([^}]+)\}/)?.[1];
assert.ok(glassRule && /(?:^|;)\s*backdrop-filter:\s*blur\(/.test(glassRule), "Glass discs must retain unprefixed backdrop blur in the production build");

// Exercise the actual TSX text splitters, not a duplicated implementation.
const compiled = ts.transpileModule(fs.readFileSync(path.join(root, "lib/reveal.tsx"), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;
const exportsObject = {};
vm.runInNewContext(compiled, { exports: exportsObject, require });
const { renderToStaticMarkup } = require("react-dom/server");
for (const split of [exportsObject.revealChars, exportsObject.revealWords]) {
  const html = renderToStaticMarkup(split("Живу в\u00a0Москве", { i: 0 }, 0, 1));
  assert.ok(html.includes("\u00a0"), "Animated text must preserve NBSP");
}
console.log(`Export checks passed: ${(catalog.length + 2) * 2} pages, catalog, and both text splitters`);
