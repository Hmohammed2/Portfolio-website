const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");

const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

const write = (file, value) => {
  const destination = path.join(root, file);

  fs.mkdirSync(path.dirname(destination), {
    recursive: true,
  });

  fs.writeFileSync(destination, value.trim() + "\n");
};

// ==========================================
// HTML EXTRACTION
// ==========================================

function tag(source, name) {
  const match = source.match(
    new RegExp(`<${name}\\b[^>]*>[\\s\\S]*?<\\/${name}>`, "i"),
  );

  if (!match) {
    throw new Error(`Missing <${name}> element`);
  }

  return match[0];
}

function inner(source, name) {
  return tag(source, name).replace(
    new RegExp(`^<${name}\\b[^>]*>|<\\/${name}>$`, "gi"),
    "",
  );
}

const home = read("index.html");
const blog = read("scripts/build-blog.js");

const body = inner(home, "body");
const originalFooter = tag(body, "footer");

// Convert homepage anchors into site-wide links.

const links = (html) =>
  html
    .replace(/href="#/g, 'href="/#')
    .replace(/href="\/blog\/index\.html"/g, 'href="/blog/"');

const nav = links(tag(body, "nav")).replace(/\bmd:(flex|hidden)\b/g, "lg:$1");

const footer = links(originalFooter).replace(/©\s*\d{4}/, "© {{year}}");

const main = tag(body, "main");

if (!/\bid=["']main-content["']/.test(main)) {
  throw new Error("Expected main-content ID in homepage");
}

// ==========================================
// EXTRACT EXISTING STYLES
// ==========================================

const head = inner(home, "head");

const homeCss = [...head.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)]
  .map((match) => match[1])
  .join("\n");

const blogCss = inner(blog, "style");

const articleStart = blogCss.indexOf(".blog-content");

if (!homeCss || articleStart < 0) {
  throw new Error("Cannot locate existing CSS");
}

// Preserve homepage metadata and page-specific dependencies.

const homeHead = head
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
  .replace(
    /<script\b[^>]*src=["']https:\/\/(?:cdn\.tailwindcss\.com|unpkg\.com\/lucide)[^"']*["'][^>]*>\s*<\/script>/gi,
    "",
  )
  .replace(/<meta\b[^>]*\bcharset\s*=[^>]*>/gi, "")
  .replace(/<meta\b[^>]*\bname\s*=\s*["']viewport["'][^>]*>/gi, "");

const homeScripts = body.slice(
  body.indexOf(originalFooter) + originalFooter.length,
);

// ==========================================
// MIGRATE BLOG GENERATOR
// ==========================================

// Remove duplicated head, navigation and footer functions.

const start = blog.indexOf("function createHead(");
const end = blog.indexOf("function createPostHtml(");

if (start < 0 || end <= start) {
  throw new Error("Unexpected blog generator structure");
}

let updatedBlog =
  'const { createHead, renderLayout } = require("./layout");\n' +
  blog.slice(0, start) +
  blog.slice(end);

let converted = 0;

updatedBlog = updatedBlog.replace(
  /return\s+`\s*<!doctype html>\s*<html\b[^>]*>\s*<head>([\s\S]*?)<\/head>\s*<body>\s*\$\{createNav\((true)?\)\}\s*([\s\S]*?)\s*\$\{createFooter\(\)\}\s*<\/body>\s*<\/html>\s*`;/gi,
  (_, metadata, index, content) => {
    converted++;

    metadata = metadata
      .replace(
        "title: `${title} | Hamza Mohammed`,",
        "title: `${post.title} | Hamza Mohammed`,",
      )
      .replace(
        /\bdescription,\s*(?=canonicalUrl,)/,
        "description: post.description,\n    ",
      );

    content = content.replace(/<main\b/, '<main id="main-content"');

    return (
      "return renderLayout({\n" +
      "  head: `" +
      metadata +
      "`,\n" +
      "  main: `" +
      content +
      "`,\n" +
      "  active: " +
      JSON.stringify(index ? "blog" : "") +
      "\n});"
    );
  },
);

if (converted !== 2) {
  throw new Error("Expected two blog templates. No files changed.");
}

// ==========================================
// CREATE SHARED TEMPLATES
// ==========================================

const output = {
  "templates/layout.html": `
<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />

  {{head}}

  <link rel="stylesheet" href="/css/site.css" />
  <script src="https://unpkg.com/lucide@latest"></script>
</head>

<body>
  <a
    href="#main-content"
    class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-white focus:text-gray-900 focus:p-3"
  >
    Skip to content
  </a>

  {{nav}}

  {{main}}

  {{footer}}

  {{scripts}}
</body>
</html>`,

  "templates/nav.html": nav,

  "templates/footer.html": footer,

  "templates/home-head.html": homeHead,

  "templates/home-scripts.html": homeScripts,

  "pages/home.html": main,

  // Tailwind input with existing custom styles.

  "css/tailwind.css":
    "@tailwind base;\n" +
    "@tailwind components;\n" +
    "@tailwind utilities;\n\n" +
    homeCss +
    "\n" +
    blogCss.slice(articleStart) +
    "\n.blog-content h2[id] { scroll-margin-top: 7rem; }\n",

  // Shared mobile navigation and Lucide initialisation.

  "js/site.js": `
const toggle = document.getElementById("menu-toggle");
const menu = document.getElementById("nav-menu");

function closeMenu() {
  menu.classList.add("hidden");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Open menu");
}

if (toggle && menu) {
  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("hidden") === false;

    toggle.setAttribute("aria-expanded", String(open));

    toggle.setAttribute(
      "aria-label",
      open ? "Close menu" : "Open menu",
    );
  });

  menu.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      !menu.classList.contains("hidden")
    ) {
      closeMenu();
      toggle.focus();
    }
  });
}

if (window.lucide) {
  window.lucide.createIcons();
}
`,

  // Reusable contact CTA for new pages.

  "templates/contact-cta.html": `
<section class="section-shell rounded-2xl p-6 md:p-10 mt-12">
  <p class="text-indigo-300 text-sm font-semibold uppercase tracking-wide mb-3">
    Development support
  </p>

  <h2 class="text-2xl md:text-3xl font-bold mb-3">
    Have a similar technical challenge?
  </h2>

  <p class="text-gray-300 leading-relaxed mb-6">
    Get in touch to discuss your requirements.
  </p>

  <a
    href="/#contact"
    class="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-lg font-semibold transition"
  >
    Discuss your project

    <i
      data-lucide="arrow-right"
      class="w-5 h-5"
      aria-hidden="true"
    ></i>
  </a>
</section>
`,
};

// ==========================================
// BACKUP AND WRITE FILES
// ==========================================

// Prevent accidentally running the migration twice.

for (const file of [
  ...Object.keys(output),
  ".layout-backup/build-blog.js",
  ".layout-backup/index.html",
  "css/site.css",
]) {
  if (fs.existsSync(path.join(root, file))) {
    throw new Error(`Already exists: ${file}`);
  }
}

// Back up original files.

write(".layout-backup/build-blog.js", blog);
write(".layout-backup/index.html", home);

// Create templates and source files.

for (const [file, value] of Object.entries(output)) {
  write(file, value);
}

// Replace the blog generator with its migrated version.

write("scripts/build-blog.js", updatedBlog);

console.log(
  "Shared templates created. Original files backed up in .layout-backup.",
);
