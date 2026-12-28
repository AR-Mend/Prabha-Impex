const fs = require("fs");
const source = fs.readFileSync("site-source.html", "utf8");
const sections = [...source.matchAll(/<section\b[\s\S]*?<\/section>/g)].map(m => m[0]);
const section = id => sections.find(s => s.includes('id="' + id + '"'));
const hero = sections.find(s => s.includes('class="hero"'));
const header = source.slice(0, source.indexOf("<main>"));
const footer = source.slice(source.indexOf("</main>"))
  .replace(/<a href="#(?:about|purpose)">[\s\S]*?<\/a>/g, "");
const destinations = {
  top: "index.html", about: "index.html#about", solutions: "solutions.html",
  "showcase-panel": "solutions.html#showcase-panel",
  support: "services.html#support", "service-support": "services.html#service-support",
  catalogue: "products.html", brands: "products.html#brands",
  "digital-solutions": "digital-solutions.html", "hospital-projects": "projects.html",
  "regulatory-guide": "accreditations.html#regulatory-guide",
  "training-center": "training.html",
  purpose: "index.html#purpose", compliance: "accreditations.html", contact: "contact.html"
};
for (const id of ["hospital", "lab", "equipment", "radiology", "diagnostic", "biomed"]) {
  destinations["tab-" + id] = "solutions.html#tab-" + id;
}
const pages = [
  ["index.html", "Connecting Healthcare", []],
  ["solutions.html", "Solutions", ["solutions"]],
  ["digital-solutions.html", "Digital Solutions", ["digital-solutions"]],
  ["projects.html", "Turnkey Projects", ["hospital-projects"]],
  ["services.html", "Services", ["support"]],
  ["training.html", "Training", ["training-center"]],
  ["products.html", "Products", ["brands", "catalogue"]],
  ["accreditations.html", "Accreditations", ["compliance", "regulatory-guide"]],
  ["contact.html", "Contact our team", ["contact"]],
  ["terms-of-use.html", "Terms of Use", ["terms-of-use"]]
];
const overview = `<section class="home-overview section-pad">
  <p class="eyebrow dark"><i></i> EXPLORE PRABHA IMPEX</p>
  <h2>Healthcare technology, <em>connected.</em></h2>
  <div class="home-page-links">
    <a href="#about"><strong>About us</strong><span>Meet your healthcare technology partner. ↗</span></a>
    <a href="solutions.html"><strong>Solutions</strong><span>Explore hospital, laboratory and imaging projects. ↗</span></a>
    <a href="products.html"><strong>Products</strong><span>Browse equipment and search models. ↗</span></a>
    <a href="services.html"><strong>Services</strong><span>Find engineering and equipment support. ↗</span></a>
    <a href="#purpose"><strong>Vision &amp; Mission</strong><span>Read our guiding principles and values. ↗</span></a>
    <a href="contact.html"><strong>Contact</strong><span>Reach the right team for your enquiry. ↗</span></a>
  </div>
</section>`;
for (const [file, title, ids] of pages) {
  const home = file === "index.html";
  let content = home ? [hero, section("about"), section("purpose")].join("\n") : ids.map(section).join("\n");
  if (file === "training.html") content += "\n" + section("training-delivery-approach");
  if (!content) throw new Error("Missing content for " + file);
  const localIds = new Set([...content.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
  const rewrite = (html, navigation = false) => html.replace(/href="#([^"]+)"/g, (original, id) => {
    if (!navigation && (id === "top" || localIds.has(id))) return original;
    return destinations[id] ? 'href="' + destinations[id] + '"' : original;
  });
  let head = rewrite(header, true)
    .replace(/<title>.*?<\/title>/, "<title>Prabha Impex — " + title.replace("&", "&amp;") + "</title>");
  if (!home) head = head.replace('<body id="top">', '<body id="top" class="inner-page">');
  head = head.replace(/<a\b([^>]*\bhref="([^"]+)"[^>]*)>/g, (match, attrs, href) =>
    href === file && !attrs.includes('class="brand"') ? '<a' + attrs + ' aria-current="page">' : match);
  const heading = home ? "" : '<h1 class="visually-hidden">' + title.replace("&", "&amp;") + '</h1>\n';
  fs.writeFileSync(file, head + "<main>\n" + heading + rewrite(content) + "\n" + rewrite(footer));
}

for (const [file, target] of [
  ["about.html", "index.html#about"],
  ["vision-mission.html", "index.html#purpose"]
]) {
  fs.writeFileSync(file, `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta http-equiv="refresh" content="0; url=${target}">
<title>Prabha Impex</title>
<link rel="stylesheet" href="typography.css?v=10"></head>
<body><p><a href="${target}">Continue to Prabha Impex</a></p></body></html>
`);
}

