const fs = require("fs");
const path = require("path");

const SITE_URL = "https://hamzamohammed.com";
const ROOT = path.resolve(process.argv[2] || ".");

const ignoredDirs = new Set([
  "node_modules",
  "scripts",
  "templates",
  "assets",
  "src",
  "pages",
]);

const ignoredFiles = new Set(["404.html", "500.html", "thank-you.html"]);

function getHtmlFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);

    if (entry.name.startsWith(".")) return [];

    if (entry.isDirectory()) {
      return ignoredDirs.has(entry.name) ? [] : getHtmlFiles(fullPath);
    }

    return entry.name.endsWith(".html") && !ignoredFiles.has(entry.name)
      ? [fullPath]
      : [];
  });
}

function escapeXml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

const urls = [
  ...new Set(getHtmlFiles(ROOT).map(getPageUrl).filter(Boolean)),
].sort();

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (url) => `  <url>
    <loc>${escapeXml(url)}</loc>
  </url>`,
  )
  .join("\n")}
</urlset>
`;

fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemap);

function getAttribute(tag, name) {
  const pattern = new RegExp(
    `\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
    "i",
  );

  const match = tag.match(pattern);

  return match ? (match[1] ?? match[2] ?? match[3] ?? "") : "";
}

function getPageUrl(file) {
  const relative = path
    .relative(ROOT, file)
    .split(path.sep)
    .map(encodeURIComponent)
    .join("/")
    .replace(/(^|\/)index\.html$/, "$1");

  const fallbackUrl = new URL(`/${relative}`, SITE_URL);
  const html = fs.readFileSync(file, "utf8");

  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head\s*>/i)?.[1] || "";

  const metaTags = head.match(/<meta\b[^>]*>/gi) || [];

  const noindex = metaTags.some((tag) => {
    const name = getAttribute(tag, "name").toLowerCase();
    const content = getAttribute(tag, "content");

    return (
      ["robots", "googlebot"].includes(name) &&
      /\b(noindex|none)\b/i.test(content)
    );
  });

  if (noindex) return null;

  const linkTags = head.match(/<link\b[^>]*>/gi) || [];

  const canonicalTag = linkTags.find(
    (tag) => getAttribute(tag, "rel").toLowerCase() === "canonical",
  );

  const canonical = canonicalTag ? getAttribute(canonicalTag, "href") : "";

  const url = new URL(canonical || fallbackUrl.href, fallbackUrl);

  if (url.origin !== SITE_URL) return null;

  url.hash = "";

  return url.href;
}

console.log(`Sitemap generated with ${urls.length} URLs.`);
