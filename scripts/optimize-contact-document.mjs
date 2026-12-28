import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import ts from "typescript";

// Contact, legal pages and published service guides contain native HTML controls and links.
// Their direct documents can use the same native analytics/form wiring while
// retaining Next's RSC entry points for client-side navigation.
const serviceRecords = JSON.parse(await readFile("app/services/_guide/pages.json", "utf8"));
const documents = [
  { page: ".next/server/app/contact-us.html", marker: 'id="contactPageForm"' },
  ...["cancellation", "cancellation-policy", "privacy", "terms"].map(slug => ({
    page: `.next/server/app/${slug}.html`,
    marker: 'class="legal-page"',
  })),
  ...Object.keys(serviceRecords).map(slug => ({
    page: `.next/server/app/services/${slug}.html`,
    marker: 'class="vc-ledger"',
  })),
];
const analytics = JSON.parse(await readFile("app/lib/analytics-config.json", "utf8"));
const runtimeSource = await readFile("app/lib/contact-browser.ts", "utf8");
if (/^\s*import\s/m.test(runtimeSource)) {
  throw new Error("The contact document runtime must remain self-contained.");
}
const initialize = `
const { startLabels: labelContactCtas } = mountAcrBrowser(true);
// The tracker checks for page-load times below 50 ms. The preload keeps its
// fetch early. Start both trackers in separate rendering opportunities so
// their initialization does not compete with initial form layout.
let trackersStarted = false;
let databullStarted = false;
const startDatabull = () => {
  if (databullStarted) return;
  databullStarted = true;
  const script = document.createElement("script");
  script.id = "databull-analytics";
  script.src = ${JSON.stringify(analytics.databull.script)};
  script.dataset.websiteId = ${JSON.stringify(analytics.databull.websiteId)};
  script.dataset.domain = ${JSON.stringify(analytics.databull.domain)};
  document.head.appendChild(script);
};
const startTracker = () => {
  if (trackersStarted) return;
  trackersStarted = true;
  labelContactCtas();
  const script = document.createElement("script");
  script.src = ${JSON.stringify(analytics.acrScript)};
  const nextTracker = () => afterContactPaint(startDatabull);
  script.addEventListener("load", nextTracker, { once: true });
  script.addEventListener("error", nextTracker, { once: true });
  document.head.appendChild(script);
  // A slow or blocked external request must not prevent the second tracker.
  setTimeout(nextTracker, 250);
};
afterContactPaint(() => setTimeout(startTracker, Math.max(0, 60 - performance.now())));
`;
const source = runtimeSource.replace(/^export /gm, "") + initialize;
const result = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2017, module: ts.ModuleKind.None },
  reportDiagnostics: true,
});
if (result.diagnostics?.some(diagnostic => diagnostic.category === ts.DiagnosticCategory.Error)) {
  throw new Error("Could not compile the contact document runtime.");
}
const runtime = `(() => {\n${result.outputText}\n})();\n`;
const hash = createHash("sha256").update(runtime).digest("hex").slice(0, 16);
const filename = `contact-document-${hash}.js`;
await writeFile(`.next/static/${filename}`, runtime);

for (const { page, marker } of documents) {
  const original = await readFile(page, "utf8");
  let removed = 0;
  let html = original.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, tag => {
    if (/type="application\/ld\+json"/i.test(tag)) return tag;
    // Next's emitted runtime chunks and inline Flight/bootstrap instructions.
    if (/src="\/_next\/static\/chunks\//.test(tag) || /(?:self\.__next_[fs]|\(self\.__next_[fs])/.test(tag) || /globalThis\["TURBOPACK"\]/.test(tag)) {
      removed++;
      return "";
    }
    return tag;
  });
  html = html.replace(/<link\b[^>]*href="\/_next\/static\/chunks\/[^"]+"[^>]*\/?\s*>/gi, tag =>
    /as="script"/i.test(tag) ? "" : tag
  );
  if (removed === 0 || !html.includes(marker) || !html.includes("</head>")) {
    throw new Error(`Expected prerendered native document was not found: ${page}`);
  }

  const scripts = [
    `<script id="acr-tracker-config">window.ACR_TRACKER_CONFIG=${JSON.stringify(analytics.acr)};</script>`,
    `<script src="/_next/static/${filename}" defer></script>`,
  ].join("");
  html = html.replace("</head>", `${scripts}</head>`);

  if (/<script\b[^>]*src="\/_next\/static\/chunks\//i.test(html) || /self\.__next_[fs]|globalThis\["TURBOPACK"\]/.test(html)) {
    throw new Error(`Unexpected framework bootstrap remains in ${page}`);
  }
  await writeFile(page, html);
  console.log(`Optimized ${page}: removed ${removed} framework scripts; added ${filename}.`);
}
