const fs = require("fs");
const path = require("path");
const matter = require("gray-matter");
const { marked } = require("marked");
const { renderCaseStudy } = require("./case-study");

const {
  root,
  siteUrl,
  createHead,
  renderLayout,
  escapeHtml,
  readTemplate,
} = require("./layout");

const pagesDir = path.join(root, "pages");

// ==========================================
// GENERATE HOMEPAGE
// ==========================================

const home = renderLayout({
  head: readTemplate("home-head.html"),

  main: fs.readFileSync(path.join(pagesDir, "home.html"), "utf8"),

  home: true,
});

const pages = [
  {
    target: path.join(root, "index.html"),
    html: home,
  },
];

const routes = new Set();

// ==========================================
// GENERATE SERVICE PAGES AND CASE STUDIES
// ==========================================

for (const file of fs
  .readdirSync(pagesDir)
  .filter((file) => file.endsWith(".md"))) {
  const { data, content } = matter(
    fs.readFileSync(path.join(pagesDir, file), "utf8"),
  );

  const {
    title,
    description,
    url,
    heading = title,
    eyebrow = "Development services",
  } = data;

  // Validate required metadata and URL.

  const requiredFields = {
    title,
    description,
    url,
    heading,
    eyebrow,
  };

  for (const [field, value] of Object.entries(requiredFields)) {
    if (typeof value !== "string" || !value.trim()) {
      throw new Error(
        `Invalid frontmatter in ${file}: "${field}" must be a non-empty string. Received: ${JSON.stringify(value)}`,
      );
    }
  }

  if (!/^\/(services|case-studies)\/[a-z0-9-]+\/$/.test(url)) {
    throw new Error(
      `Invalid URL in ${file}: "${url}". Expected /services/your-slug/ or /case-studies/your-slug/`,
    );
  }

  // Prevent duplicate page URLs.

  if (routes.has(url)) {
    throw new Error(`Duplicate page URL: ${url}`);
  }

  routes.add(url);

  // Render Markdown content.

  const html = marked(content);

  if (typeof html !== "string") {
    throw new Error(`Expected synchronous Markdown in ${file}`);
  }

  // Shared page content layout.

  const main = `
    <main
      id="main-content"
      class="pt-28 md:pt-32 pb-16 md:pb-24 px-4 sm:px-6"
    >
      <div class="max-w-7xl mx-auto">

        <header class="max-w-4xl mb-10 md:mb-14">

          <p
            class="text-indigo-300 text-sm font-semibold uppercase tracking-wide mb-5"
          >
            ${escapeHtml(eyebrow)}
          </p>

          <h1
            class="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight mb-6"
          >
            ${escapeHtml(heading)}
          </h1>

          <p
            class="text-lg md:text-xl text-gray-300 leading-relaxed max-w-3xl"
          >
            ${escapeHtml(description)}
          </p>

        </header>

        <!-- Page content -->

        <div
          class="section-shell gradient-border rounded-2xl p-5 sm:p-8 md:p-10 blog-content"
        >
          ${html}
        </div>

        <!-- Shared contact CTA -->

        ${readTemplate("contact-cta.html")}

      </div>
    </main>
  `;

  const isCaseStudy = url.startsWith("/case-studies/");

  const pageMain = isCaseStudy
    ? renderCaseStudy({
        data,
        html,
      })
    : main;

  pages.push({
    target: path.join(root, url.slice(1), "index.html"),

    html: renderLayout({
      head: createHead({
        title: `${title} | Hamza Mohammed`,
        description,
        canonicalUrl: siteUrl + url,
      }),

      main: pageMain,
    }),
  });
}

// ==========================================
// WRITE GENERATED PAGES
// ==========================================

for (const { target, html } of pages) {
  fs.mkdirSync(path.dirname(target), {
    recursive: true,
  });

  fs.writeFileSync(target, html);
}

console.log(`Built ${pages.length} page(s).`);
