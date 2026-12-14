const fs = require("fs");
const path = require("path");

const siteUrl = "https://hamzamohammed.com";
const root = path.join(__dirname, "..");

function readTemplate(name) {
  return fs.readFileSync(path.join(root, "templates", name), "utf8");
}

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createHead({ title, description, canonicalUrl, type = "website" }) {
  const t = escapeHtml(title);
  const d = escapeHtml(description);
  const u = escapeHtml(canonicalUrl);
  const image = `${siteUrl}/assets/HamzaM.webp`;

  return `
    <title>${t}</title>

    <meta name="description" content="${d}" />
    <meta name="author" content="Hamza Mohammed" />

    <link rel="canonical" href="${u}" />

    <!-- Open Graph -->
    <meta property="og:type" content="${escapeHtml(type)}" />
    <meta property="og:url" content="${u}" />
    <meta property="og:title" content="${t}" />
    <meta property="og:description" content="${d}" />
    <meta property="og:image" content="${image}" />

    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="${u}" />
    <meta name="twitter:title" content="${t}" />
    <meta name="twitter:description" content="${d}" />
    <meta name="twitter:image" content="${image}" />
  `;
}

function renderLayout({ head, main, active = "", home = false }) {
  let nav = readTemplate("nav.html");

  if (active === "blog") {
    nav = nav.replace(/href="\/blog\/"/g, 'href="/blog/" aria-current="page"');
  }

  const footer = readTemplate("footer.html").replace(
    /\{\{year\}\}/g,
    String(new Date().getFullYear()),
  );

  const parts = {
    head,
    nav,
    main,
    footer,
    scripts: home
      ? readTemplate("home-scripts.html")
      : '<script src="/js/site.js"></script>',
  };

  return readTemplate("layout.html").replace(
    /\{\{(head|nav|main|footer|scripts)\}\}/g,
    (_, key) => parts[key],
  );
}

module.exports = {
  createHead,
  renderLayout,
  escapeHtml,
  siteUrl,
  root,
  readTemplate,
};
