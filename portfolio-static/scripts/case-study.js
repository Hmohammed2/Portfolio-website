const { marked } = require("marked");

const { escapeHtml, readTemplate } = require("./layout");

// ==========================================
// RENDER MARKDOWN
// ==========================================

function renderMarkdown(content = "") {
  const html = marked(String(content));

  if (typeof html !== "string") {
    throw new Error("Expected synchronous Markdown output");
  }

  return html;
}

// ==========================================
// VALIDATE URL
// ==========================================

function validateUrl(value) {
  if (typeof value !== "string") return "";

  // Allow local assets, but not protocol-relative URLs.
  if (/^\/(?!\/)/.test(value)) {
    return value;
  }

  try {
    const url = new URL(value);

    if (url.protocol === "https:") {
      return url.href;
    }
  } catch {
    return "";
  }

  return "";
}

// ==========================================
// SCREENSHOT COMPONENT
// ==========================================

function createScreenshot(image, hero = false) {
  if (!image || !image.src) return "";

  const src = validateUrl(image.src);

  if (!src) {
    throw new Error(`Invalid screenshot URL: ${image.src}`);
  }

  return `
    <figure class="${hero ? "mb-12 md:mb-16" : "min-w-0"}">

      <div
        class="rounded-2xl overflow-hidden border border-white/10 bg-gray-950/50 shadow-xl"
      >
        <a
          href="${escapeHtml(src)}"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open full-size screenshot"
          class="block"
        >
          <img
            src="${escapeHtml(src)}"
            alt="${escapeHtml(image.alt || "")}"
            class="w-full h-auto object-contain"
            ${hero ? 'fetchpriority="high"' : 'loading="lazy"'}
            decoding="async"
          />
        </a>
      </div>

      ${
        image.caption
          ? `
            <figcaption
              class="text-sm text-gray-400 text-center mt-3"
            >
              ${escapeHtml(image.caption)}
            </figcaption>
          `
          : ""
      }

    </figure>
  `;
}

// ==========================================
// TECHNOLOGY TAGS
// ==========================================

function createTechnologies(technologies = []) {
  if (!Array.isArray(technologies)) return "";

  return technologies
    .map(
      (technology) => `
        <span
          class="inline-flex items-center px-4 py-2 rounded-lg bg-indigo-500/10 border border-indigo-400/20 text-indigo-200 text-sm font-medium"
        >
          ${escapeHtml(technology)}
        </span>
      `,
    )
    .join("");
}

// ==========================================
// PROJECT DETAILS
// ==========================================

function createProjectDetails(details = {}) {
  const entries = Object.entries(details || {}).filter(([, value]) => value);

  if (!entries.length) return "";

  return `
    <dl
      class="section-shell rounded-2xl p-6 md:p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16 md:mb-24"
    >
      ${entries
        .map(
          ([label, value]) => `
            <div>
              <dt class="text-sm text-gray-400 mb-2">
                ${escapeHtml(label)}
              </dt>

              <dd class="text-lg text-white font-semibold">
                ${escapeHtml(value)}
              </dd>
            </div>
          `,
        )
        .join("")}
    </dl>
  `;
}

// ==========================================
// CASE STUDY SECTIONS
// ==========================================

function createSections(sections = []) {
  if (!Array.isArray(sections)) return "";

  return sections
    .map((section, index) => {
      const screenshot = createScreenshot(section.image);

      const reverse = index % 2 !== 0;

      const number = String(index + 1).padStart(2, "0");

      return `
        <section>

          <div class="flex items-center gap-3 mb-6">
            <span class="text-indigo-400 font-semibold text-lg">
              ${number}
            </span>

            <h2 class="text-3xl md:text-4xl font-bold tracking-tight">
              ${escapeHtml(section.title)}
            </h2>
          </div>

          <div
            class="${
              screenshot
                ? "grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center"
                : "max-w-4xl"
            }"
          >

            <div
              class="blog-content min-w-0 ${
                screenshot && reverse ? "lg:order-2" : ""
              }"
            >
              ${renderMarkdown(section.body || "")}
            </div>

            ${
              screenshot
                ? `
                  <div
                    class="min-w-0 ${reverse ? "lg:order-1" : ""}"
                  >
                    ${screenshot}
                  </div>
                `
                : ""
            }

          </div>
        </section>
      `;
    })
    .join("");
}

// ==========================================
// LIVE WEBSITE LINK
// ==========================================

function createLiveLink(url) {
  const safeUrl = validateUrl(url);

  if (!safeUrl) return "";

  return `
    <div class="mt-8">
      <a
        href="${escapeHtml(safeUrl)}"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-lg font-semibold transition"
      >
        Visit live website

        <i
          data-lucide="external-link"
          class="w-4 h-4"
          aria-hidden="true"
        ></i>
      </a>
    </div>
  `;
}

// ==========================================
// MAIN CASE STUDY RENDERER
// ==========================================

function renderCaseStudy({ data, html = "" }) {
  const parts = {
    project: escapeHtml(data.project || data.heading || data.title),

    eyebrow: escapeHtml(data.eyebrow || "Development case study"),

    heading: escapeHtml(data.heading || data.title),

    description: escapeHtml(data.description),

    technologies: createTechnologies(data.technologies),

    liveLink: createLiveLink(data.liveUrl),

    heroImage: createScreenshot(data.heroImage, true),

    projectDetails: createProjectDetails(data.details),

    sections: createSections(data.sections),

    additionalContent: html.trim()
      ? `
        <div class="max-w-4xl mx-auto mt-16 blog-content">
          ${html}
        </div>
      `
      : "",

    contactCta: readTemplate("contact-cta.html"),
  };

  return readTemplate("case-study.html").replace(
    /\{\{(\w+)\}\}/g,
    (_, key) => parts[key] ?? "",
  );
}

module.exports = {
  renderCaseStudy,
};
