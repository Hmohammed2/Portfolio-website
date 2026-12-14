const fs = require("fs");
const path = require("path");
const matter = require("gray-matter");
const { marked } = require("marked");

const siteUrl = "https://hamzamohammed.com";

const rootDir = path.join(__dirname, "..");
const postsDir = path.join(rootDir, "posts");
const blogDir = path.join(rootDir, "blog");

if (!fs.existsSync(postsDir)) fs.mkdirSync(postsDir);
if (!fs.existsSync(blogDir)) fs.mkdirSync(blogDir);

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function normalizeDate(value, file, field) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid ${field} in ${file}`);
  }

  return date.toISOString().slice(0, 10);
}

function safeJsonLd(value) {
  return JSON.stringify(value, null, 2).replace(/</g, "\\u003c");
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function estimateReadTimeFromHtml(html) {
  const text = html.replace(/<[^>]*>/g, " ");
  const words = text.trim().split(/\s+/).filter(Boolean).length;

  return Math.max(1, Math.ceil(words / 220));
}

function slugify(text = "") {
  return text
    .toLowerCase()
    .trim()
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "and")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function addHeadingIdsAndExtractToc(html) {
  const toc = [];
  const usedIds = new Set();

  const updatedHtml = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, innerHtml) => {
    const plainText = innerHtml.replace(/<[^>]*>/g, "").trim();

    const baseId = slugify(plainText) || "section";

    let finalId = baseId;
    let count = 1;

    while (usedIds.has(finalId)) {
      finalId = `${baseId}-${count++}`;
    }

    usedIds.add(finalId);

    toc.push({
      id: finalId,
      text: plainText,
    });

    return `<h2 id="${finalId}" class="scroll-mt-2">${innerHtml}</h2>`;
  });

  return {
    contentHtml: updatedHtml,
    toc,
  };
}

// ==========================================
// TABLE OF CONTENTS
// ==========================================

function createTableOfContents(toc = []) {
  if (!toc.length) return "";

  const tocLinks = toc
    .map(
      (item) => `
        <li>
          <a
            href="#${item.id}"
            class="block text-sm text-gray-400 hover:text-white transition leading-relaxed"
          >
            ${escapeHtml(item.text)}
          </a>
        </li>
      `,
    )
    .join("");

  return `
    <div class="glass-card rounded-2xl p-5">
      <p class="text-sm font-semibold text-white mb-4">
        On this page
      </p>

      <nav aria-label="Table of contents">
        <ul class="space-y-3">
          ${tocLinks}
        </ul>
      </nav>
    </div>
  `;
}

// ==========================================
// SHARED HEAD AND STYLES
// ==========================================

function createHead({ title, description, canonicalUrl, type = "website" }) {
  return `
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />

    <title>${title}</title>

    <meta name="description" content="${description}" />
    <meta name="author" content="Hamza Mohammed" />

    <link rel="canonical" href="${canonicalUrl}" />

    <!-- Open Graph -->
    <meta property="og:type" content="${type}" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta
      property="og:image"
      content="${siteUrl}/assets/HamzaM.webp"
    />

    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="${canonicalUrl}" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <meta
      name="twitter:image"
      content="${siteUrl}/assets/HamzaM.webp"
    />

    <!-- Dependencies -->
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://unpkg.com/lucide@latest"></script>

    <style>
      html {
        scroll-behavior: smooth;
        scroll-padding-top: 6rem;
      }

      @media (prefers-reduced-motion: reduce) {
        html {
          scroll-behavior: auto;
        }

        *,
        *::before,
        *::after {
          transition: none !important;
        }
      }

      :focus-visible {
        outline: 2px solid #818cf8;
        outline-offset: 4px;
      }

      body {
        background: linear-gradient(
          to bottom,
          #020617 0%,
          #0f172a 35%,
          #111827 100%
        );

        color: #f8fafc;
      }

      .section-shell {
        background: rgba(31, 41, 55, 0.55);
        backdrop-filter: blur(16px);
        border: 1px solid rgba(255, 255, 255, 0.06);
      }

      .glass-card {
        background: rgba(17, 24, 39, 0.75);
        border: 1px solid rgba(255, 255, 255, 0.08);
      }

      .gradient-border {
        position: relative;
        overflow: hidden;
      }

      .gradient-border::before {
        content: "";
        position: absolute;
        inset: 0;
        padding: 1px;
        border-radius: inherit;

        background: linear-gradient(
          135deg,
          rgba(96, 165, 250, 0.4),
          rgba(168, 85, 247, 0.3)
        );

        -webkit-mask:
          linear-gradient(#fff 0 0) content-box,
          linear-gradient(#fff 0 0);

        mask:
          linear-gradient(#fff 0 0) content-box,
          linear-gradient(#fff 0 0);

        -webkit-mask-composite: xor;
        mask-composite: exclude;

        pointer-events: none;
      }

      /* Article typography */

      .blog-content {
        overflow-wrap: anywhere;
      }

      .blog-content h2 {
        font-size: 1.75rem;
        line-height: 1.2;
        font-weight: 700;
        margin-top: 2.5rem;
        margin-bottom: 1rem;
        color: #ffffff;
      }

      .blog-content h3 {
        font-size: 1.35rem;
        line-height: 1.3;
        font-weight: 700;
        margin-top: 2rem;
        margin-bottom: 0.75rem;
        color: #ffffff;
      }

      .blog-content p {
        margin-bottom: 1.25rem;
        line-height: 1.8;
        color: #d1d5db;
        font-size: 1.05rem;
      }

      .blog-content ul,
      .blog-content ol {
        margin: 1.25rem 0;
        padding-left: 1.5rem;
        color: #d1d5db;
      }

      .blog-content li {
        margin-bottom: 0.65rem;
        line-height: 1.75;
      }

      .blog-content ul {
        list-style-type: disc;
      }

      .blog-content ol {
        list-style-type: decimal;
      }

      .blog-content a {
        color: #818cf8;
        text-decoration: underline;
        text-underline-offset: 3px;
      }

      .blog-content blockquote {
        border-left: 4px solid #6366f1;
        padding-left: 1rem;
        margin: 2rem 0;
        color: #e5e7eb;
        font-style: italic;
      }

      .blog-content code {
        background: rgba(15, 23, 42, 0.9);
        padding: 0.15rem 0.35rem;
        border-radius: 0.35rem;
        color: #c7d2fe;
        font-size: 0.95rem;
      }

      .blog-content pre {
        background: rgba(15, 23, 42, 0.95);
        padding: 1rem;
        border-radius: 0.75rem;
        overflow-x: auto;
        margin: 1.5rem 0;
        border: 1px solid rgba(255, 255, 255, 0.08);
      }

      .blog-content pre code {
        background: transparent;
        padding: 0;
      }

      .blog-content img {
        max-width: 100%;
        height: auto;
        border-radius: 0.75rem;
      }

      .blog-content table {
        display: block;
        max-width: 100%;
        overflow-x: auto;
        border-collapse: collapse;
        margin: 1.5rem 0;
      }

      .blog-content th,
      .blog-content td {
        border: 1px solid rgba(255, 255, 255, 0.12);
        padding: 0.65rem;
        text-align: left;
      }
    </style>
  `;
}

// ==========================================
// SHARED NAVIGATION
// ==========================================

function createNav(isIndex = false) {
  return `
    <nav
      class="fixed top-0 left-0 w-full h-20 bg-gradient-to-b from-gray-950/90 to-gray-950/50 backdrop-blur z-50 border-b border-white/5"
    >
      <div
        class="max-w-7xl mx-auto px-6 h-full flex items-center justify-between"
      >
        <a
          class="text-lg sm:text-xl font-bold tracking-tight"
          href="/"
        >
          Hamza<span class="text-indigo-400">.</span> Mohammed
        </a>

        <!-- Desktop navigation -->

        <ul class="hidden lg:flex items-center gap-6 text-gray-300">
          <li>
            <a class="hover:text-white" href="/#projects">
              Work
            </a>
          </li>

          <li>
            <a class="hover:text-white" href="/#services">
              Services
            </a>
          </li>

          <li>
            <a class="hover:text-white" href="/#agency">
              For agencies
            </a>
          </li>

          <li>
            <a class="hover:text-white" href="/#about">
              About
            </a>
          </li>

          <li>
            <a
              class="text-indigo-300 font-semibold"
              href="/blog/"
              ${isIndex ? 'aria-current="page"' : ""}
            >
              Blog
            </a>
          </li>

          <li>
            <a
              class="bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition"
              href="/#contact"
            >
              Get in touch
            </a>
          </li>
        </ul>

        <!-- Mobile menu button -->

        <button
          aria-controls="nav-menu"
          aria-expanded="false"
          aria-label="Open menu"
          class="lg:hidden text-gray-300 hover:text-white focus:outline-none"
          id="menu-toggle"
          type="button"
        >
          <svg
            class="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              d="M4 6h16M4 12h16M4 18h16"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
            ></path>
          </svg>
        </button>
      </div>

      <!-- Mobile navigation -->

      <div
        class="hidden lg:hidden bg-gray-950/95 backdrop-blur border-t border-gray-800"
        id="nav-menu"
      >
        <ul class="flex flex-col px-6 py-6 space-y-4 text-gray-300">
          <li>
            <a class="block hover:text-white" href="/#projects">
              Work
            </a>
          </li>

          <li>
            <a class="block hover:text-white" href="/#services">
              Services
            </a>
          </li>

          <li>
            <a class="block hover:text-white" href="/#agency">
              For agencies
            </a>
          </li>

          <li>
            <a class="block hover:text-white" href="/#about">
              About
            </a>
          </li>

          <li>
            <a
              class="block text-indigo-300 font-semibold"
              href="/blog/"
              ${isIndex ? 'aria-current="page"' : ""}
            >
              Blog
            </a>
          </li>

          <li>
            <a
              class="inline-block bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition"
              href="/#contact"
            >
              Get in touch
            </a>
          </li>
        </ul>
      </div>
    </nav>
  `;
}

// ==========================================
// SHARED FOOTER AND SCRIPTS
// ==========================================

function createFooter() {
  return `
    <footer
      class="bg-gray-950/40 py-10 px-6 text-gray-400 border-t border-white/5"
    >
      <div
        class="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-5"
      >
        <div>
          <p class="text-white font-semibold">
            Hamza Mohammed
          </p>

          <p class="text-sm mt-1">
            Freelance Shopify &amp; ecommerce developer · London, UK
          </p>
        </div>

        <div class="flex flex-wrap gap-5 text-sm">
          <a class="hover:text-white" href="/#services">
            Services
          </a>

          <a class="hover:text-white" href="/#agency">
            Agency support
          </a>

          <a class="hover:text-white" href="/blog/">
            Blog
          </a>

          <a class="hover:text-white" href="/#contact">
            Contact
          </a>
        </div>

        <p class="text-sm">
          © ${new Date().getFullYear()} Hamza Mohammed
        </p>
      </div>
    </footer>

    <script>
      const menuToggle = document.getElementById("menu-toggle");
      const navMenu = document.getElementById("nav-menu");

      if (menuToggle && navMenu) {
        menuToggle.addEventListener("click", () => {
          const isOpen = !navMenu.classList.contains("hidden");

          navMenu.classList.toggle("hidden");

          menuToggle.setAttribute(
            "aria-expanded",
            String(!isOpen)
          );

          menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Open menu" : "Close menu"
          );
        });

        navMenu.querySelectorAll("a").forEach((link) => {
          link.addEventListener("click", () => {
            navMenu.classList.add("hidden");

            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open menu");
          });
        });

        document.addEventListener("keydown", (event) => {
          if (
            event.key === "Escape" &&
            !navMenu.classList.contains("hidden")
          ) {
            navMenu.classList.add("hidden");

            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open menu");

            menuToggle.focus();
          }
        });
      }

      if (window.lucide) {
        lucide.createIcons();
      }
    </script>
  `;
}

// ==========================================
// INDIVIDUAL BLOG POST TEMPLATE
// ==========================================

function createPostHtml(post) {
  const title = escapeHtml(post.title);
  const description = escapeHtml(post.description);
  const category = escapeHtml(post.category || "Ecommerce Guide");

  const canonicalUrl = `${siteUrl}/blog/${post.slug}.html`;

  const readTime = estimateReadTimeFromHtml(post.contentHtml);

  const tocHtml = createTableOfContents(post.toc || []);

  return `
<!doctype html>
<html lang="en-GB">

<head>
  ${createHead({
    title: `${title} | Hamza Mohammed`,
    description,
    canonicalUrl,
    type: "article",
  })}

  <script type="application/ld+json">
    ${safeJsonLd({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      dateModified: post.updated || post.date,

      author: {
        "@type": "Person",
        name: "Hamza Mohammed",
        url: siteUrl,
      },

      publisher: {
        "@type": "Person",
        name: "Hamza Mohammed",
      },

      mainEntityOfPage: canonicalUrl,
      image: `${siteUrl}/assets/HamzaM.webp`,
    })}
  </script>
</head>

<body>
  ${createNav()}

  <main class="pt-28 md:pt-32 pb-16 md:pb-24 px-4 sm:px-6">
    <article class="max-w-7xl mx-auto">

      <!-- Breadcrumbs -->

      <nav class="text-sm text-gray-400 mb-8" aria-label="Breadcrumb">
        <ol class="flex items-center gap-2 flex-wrap">
          <li>
            <a href="/" class="hover:text-white">Home</a>
          </li>

          <li aria-hidden="true">
            <i
              data-lucide="chevron-right"
              class="w-4 h-4"
              aria-hidden="true"
            ></i>
          </li>

          <li>
            <a href="/blog/" class="hover:text-white">Blog</a>
          </li>

          <li aria-hidden="true">
            <i
              data-lucide="chevron-right"
              class="w-4 h-4"
              aria-hidden="true"
            ></i>
          </li>

          <li>
            <span class="text-white" aria-current="page">
              ${title}
            </span>
          </li>
        </ol>
      </nav>

      <!-- Article header -->

      <header class="mb-10 md:mb-14 max-w-4xl">
        <span
          class="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/15 text-indigo-200 border border-indigo-400/20 rounded-full text-sm mb-6"
        >
          ${category}
        </span>

        <h1
          class="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight tracking-tight mb-6"
        >
          ${title}
        </h1>

        <p
          class="text-lg md:text-xl text-gray-300 leading-relaxed max-w-3xl mb-6"
        >
          ${description}
        </p>

        <!-- Author information -->

        <div class="flex flex-wrap items-center gap-3 text-sm text-gray-400">
          <a
            href="/#about"
            class="inline-flex items-center gap-2 hover:text-white transition"
          >
            <img
              src="/assets/HamzaM.webp"
              alt=""
              width="32"
              height="32"
              class="w-8 h-8 rounded-full object-cover"
            />

            By Hamza Mohammed
          </a>

          <span>•</span>

          <time datetime="${post.date}">
            ${formatDate(post.date)}
          </time>

          <span>•</span>

          <span>${readTime} min read</span>
        </div>
      </header>

      <!-- Mobile table of contents -->

      ${
        post.toc && post.toc.length
          ? `
            <div class="lg:hidden mb-8">
              ${tocHtml}
            </div>
          `
          : ""
      }

      <!-- Article layout -->

      <div class="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">

        <!-- Desktop sidebar -->

        <aside
          class="hidden lg:block lg:col-span-3 sticky top-28 space-y-6 max-h-[calc(100vh-8rem)] overflow-y-auto"
        >
          ${tocHtml}

          <div class="glass-card rounded-2xl p-5">
            <p class="text-sm font-semibold text-white mb-3">
              Need development support?
            </p>

            <p class="text-sm text-gray-400 leading-relaxed mb-4">
              I help businesses and digital agencies with Shopify
              development, payments, custom integrations and
              ongoing support.
            </p>

            <a
              href="/#contact"
              class="inline-flex items-center gap-2 text-sm text-indigo-300 hover:text-indigo-200 font-semibold"
            >
              Discuss your project

              <i
                aria-hidden="true"
                data-lucide="arrow-right"
                class="w-4 h-4"
              ></i>
            </a>
          </div>
        </aside>

        <!-- Main article content -->

        <div class="lg:col-span-9 min-w-0 max-w-4xl">
          <div
            class="section-shell gradient-border rounded-2xl p-5 sm:p-8 md:p-10"
          >
            <div class="blog-content">
              ${post.contentHtml}
            </div>
          </div>

          <!-- Article enquiry CTA -->

          <div class="mt-10 section-shell rounded-2xl p-6 md:p-8">
            <p
              class="text-indigo-300 text-sm font-semibold uppercase tracking-wide mb-3"
            >
              Development support
            </p>

            <h2 class="text-2xl font-bold mb-3">
              Have a similar technical challenge?
            </h2>

            <p class="text-gray-400 leading-relaxed mb-6">
              Whether you need custom Shopify functionality,
              a payment integration or additional capacity for
              your agency, get in touch to discuss your requirements.
            </p>

            <a
              href="/#contact"
              class="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-5 py-3 rounded-lg font-bold transition"
            >
              Discuss your project

              <i
                aria-hidden="true"
                data-lucide="arrow-right"
                class="w-5 h-5"
              ></i>
            </a>
          </div>

          <!-- Back to blog -->

          <div class="mt-8">
            <a
              href="/blog/"
              class="inline-flex items-center gap-2 text-indigo-300 hover:text-indigo-200 font-semibold"
            >
              <i
                data-lucide="arrow-left"
                class="w-4 h-4"
                aria-hidden="true"
              ></i>

              Back to all articles
            </a>
          </div>
        </div>
      </div>
    </article>
  </main>

  ${createFooter()}
</body>

</html>
  `;
}

// ==========================================
// BLOG INDEX TEMPLATE
// ==========================================

function createIndexHtml(posts) {
  const canonicalUrl = `${siteUrl}/blog/`;

  const featuredPost = posts[0];

  const otherPosts = posts.slice(1);

  // Featured article

  const featuredHtml = featuredPost
    ? `
      <article
        class="section-shell gradient-border rounded-2xl p-6 md:p-10 mb-12 md:mb-16"
      >
        <div
          class="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center"
        >
          <div class="lg:col-span-7">

            <div
              class="flex flex-wrap items-center gap-3 text-sm text-gray-400 mb-4"
            >
              <span
                class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 text-indigo-200 border border-indigo-400/20"
              >
                Featured Guide
              </span>

              <time datetime="${featuredPost.date}">
                ${formatDate(featuredPost.date)}
              </time>

              <span>•</span>

              <span>
                ${estimateReadTimeFromHtml(featuredPost.contentHtml)}
                min read
              </span>
            </div>

            <h2 class="text-3xl md:text-4xl font-bold leading-tight mb-4">
              <a
                href="/blog/${featuredPost.slug}.html"
                class="hover:text-indigo-300 transition"
              >
                ${escapeHtml(featuredPost.title)}
              </a>
            </h2>

            <p class="text-gray-300 text-lg leading-relaxed mb-6">
              ${escapeHtml(featuredPost.description)}
            </p>

            <a
              href="/blog/${featuredPost.slug}.html"
              class="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-lg font-semibold transition"
            >
              Read featured article

              <i
                aria-hidden="true"
                data-lucide="arrow-right"
                class="w-5 h-5"
              ></i>
            </a>
          </div>

          <!-- Featured article supporting information -->

          <div class="lg:col-span-5">
            <div class="glass-card rounded-2xl p-6">
              <p class="text-sm uppercase tracking-wide text-indigo-300 mb-3">
                For businesses &amp; agencies
              </p>

              <ul class="space-y-3 text-gray-300">
                <li class="flex gap-3">
                  <i
                    aria-hidden="true"
                    data-lucide="check-circle-2"
                    class="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5"
                  ></i>

                  <span>
                    Practical ecommerce fixes and implementation advice
                  </span>
                </li>

                <li class="flex gap-3">
                  <i
                    aria-hidden="true"
                    data-lucide="check-circle-2"
                    class="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5"
                  ></i>

                  <span>
                    Shopify, payments, checkout and performance advice
                  </span>
                </li>

                <li class="flex gap-3">
                  <i
                    aria-hidden="true"
                    data-lucide="check-circle-2"
                    class="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5"
                  ></i>

                  <span>
                    Written from hands-on development and optimisation work
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </article>
    `
    : "";

  // Remaining articles

  const postsHtml = otherPosts
    .map((post) => {
      const readTime = estimateReadTimeFromHtml(post.contentHtml);

      const category = escapeHtml(post.category || "Ecommerce Guide");

      return `
        <article
          class="glass-card rounded-2xl p-6 md:p-8 hover:border-indigo-400/40 transition group flex flex-col min-w-0"
        >
          <div
            class="flex flex-wrap items-center gap-2 text-sm text-gray-400 mb-4"
          >
            <span class="text-indigo-300">
              ${category}
            </span>

            <span>•</span>

            <time datetime="${post.date}">
              ${formatDate(post.date)}
            </time>

            <span>•</span>

            <span>${readTime} min read</span>
          </div>

          <h3 class="text-2xl font-bold mb-3 leading-tight">
            <a
              href="/blog/${post.slug}.html"
              class="group-hover:text-indigo-300 transition"
            >
              ${escapeHtml(post.title)}
            </a>
          </h3>

          <p class="text-gray-400 leading-relaxed mb-6">
            ${escapeHtml(post.description)}
          </p>

          <a
            href="/blog/${post.slug}.html"
            class="inline-flex items-center gap-2 text-indigo-300 hover:text-indigo-200 font-semibold mt-auto self-start"
          >
            Read article

            <i
              aria-hidden="true"
              data-lucide="arrow-right"
              class="w-4 h-4"
            ></i>
          </a>
        </article>
      `;
    })
    .join("");

  return `
<!doctype html>
<html lang="en-GB">

<head>
  ${createHead({
    title: "Ecommerce Development Articles | Hamza Mohammed",

    description:
      "Practical ecommerce development guides for businesses and digital agencies covering Shopify, Stripe payments, checkout UX, conversion optimisation and store performance.",

    canonicalUrl,
    type: "website",
  })}

  <script type="application/ld+json">
    ${safeJsonLd({
      "@context": "https://schema.org",
      "@type": "Blog",

      name: "Ecommerce Development Articles",

      url: canonicalUrl,

      description:
        "Practical ecommerce development guides for businesses and digital agencies covering Shopify, Stripe payments, checkout UX, conversion optimisation and store performance.",

      author: {
        "@type": "Person",
        name: "Hamza Mohammed",
        url: siteUrl,
      },
    })}
  </script>
</head>

<body>
  ${createNav(true)}

  <main class="pt-28 md:pt-32 pb-16 md:pb-24 px-4 sm:px-6">
    <section class="max-w-7xl mx-auto">

      <!-- Breadcrumbs -->

      <nav
        class="text-sm text-gray-400 mb-8"
        aria-label="Breadcrumb"
      >
        <ol class="flex items-center gap-2 flex-wrap">
          <li>
            <a href="/" class="hover:text-white transition">
              Home
            </a>
          </li>

          <li aria-hidden="true">
            <i
              aria-hidden="true"
              data-lucide="chevron-right"
              class="w-4 h-4"
            ></i>
          </li>

          <li>
            <span class="text-white" aria-current="page">
              Blog
            </span>
          </li>
        </ol>
      </nav>

      <!-- Blog introduction -->

      <header
        class="grid lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-12 md:mb-16"
      >
        <div class="lg:col-span-8 min-w-0">
          <p
            class="text-indigo-300 text-sm font-semibold tracking-wide uppercase mb-5"
          >
            Ecommerce resources · By Hamza Mohammed
          </p>

          <h1
            class="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight mb-6"
          >
            Ecommerce development articles
          </h1>

          <p class="text-sm text-gray-400 mb-4">
            ${posts.length}
            ${posts.length === 1 ? "article" : "articles"}
          </p>

          <p
            class="text-xl text-gray-200 max-w-2xl leading-relaxed mb-4"
          >
            Practical guides for businesses and digital agencies
            looking to improve their online stores and payment systems.
          </p>

          <p class="text-gray-400 max-w-2xl leading-relaxed">
            Explore Shopify development, Stripe integrations,
            checkout UX, store speed and conversion optimisation,
            with advice grounded in hands-on development work.
          </p>
        </div>

        <!-- Development support card -->

        <aside class="lg:col-span-4 min-w-0">
          <div class="glass-card rounded-2xl p-6 md:p-8">
            <div
              class="w-12 h-12 rounded-xl bg-indigo-500/15 text-indigo-300 flex items-center justify-center mb-4"
            >
              <i
                data-lucide="messages-square"
                class="w-6 h-6"
                aria-hidden="true"
              ></i>
            </div>

            <h2 class="text-xl font-bold mb-2">
              Need development support?
            </h2>

            <p class="text-gray-400 text-sm leading-relaxed mb-5">
              I work with businesses and agencies on Shopify,
              payments and custom integrations.
            </p>

            <a
              href="/#contact"
              class="inline-flex items-center gap-2 text-indigo-300 font-semibold hover:text-white transition"
            >
              Discuss your project

              <i
                data-lucide="arrow-right"
                class="w-4 h-4"
                aria-hidden="true"
              ></i>
            </a>
          </div>
        </aside>
      </header>

      <!-- Featured article -->

      ${featuredHtml}

      <!-- Latest articles -->

      <div
        class="flex flex-wrap items-center justify-between gap-4 mb-6"
      >
        <h2
          id="latest-articles"
          class="text-2xl md:text-3xl font-bold tracking-tight"
        >
          Latest articles
        </h2>

        <a
          href="/#services"
          class="inline-flex items-center gap-2 text-indigo-300 hover:text-indigo-200 font-semibold"
        >
          View services

          <i
            data-lucide="arrow-right"
            class="w-4 h-4"
            aria-hidden="true"
          ></i>
        </a>
      </div>

      <section
        class="grid md:grid-cols-2 gap-6"
        aria-labelledby="latest-articles"
      >
        ${
          postsHtml ||
          `<p class="text-gray-400">
            ${
              posts.length
                ? "No more articles published yet."
                : "No articles published yet."
            }
          </p>`
        }
      </section>

      <!-- Bottom enquiry CTA -->

      <section
        class="section-shell rounded-2xl p-6 md:p-10 mt-12 md:mt-16"
        aria-labelledby="blog-contact-heading"
      >
        <div
          class="flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        >
          <div class="max-w-2xl">
            <p
              class="text-indigo-300 text-sm font-semibold tracking-wide uppercase mb-3"
            >
              Development support
            </p>

            <h2
              id="blog-contact-heading"
              class="text-2xl md:text-3xl font-bold tracking-tight mb-3"
            >
              Have a similar technical challenge?
            </h2>

            <p class="text-gray-300 leading-relaxed">
              Whether you need custom Shopify functionality,
              a payment integration or additional capacity for
              your agency, get in touch to discuss your requirements.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row gap-3 lg:shrink-0">
            <a
              href="/#contact"
              class="inline-flex justify-center items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-lg font-semibold transition"
            >
              Get in touch

              <i
                data-lucide="arrow-right"
                class="w-5 h-5"
                aria-hidden="true"
              ></i>
            </a>

            <a
              href="/#projects"
              class="inline-flex justify-center items-center border border-gray-600 hover:border-gray-300 px-6 py-3 rounded-lg font-semibold transition"
            >
              View client work
            </a>
          </div>
        </div>
      </section>

    </section>
  </main>

  ${createFooter()}
</body>

</html>
  `;
}

// ==========================================
// BUILD BLOG
// ==========================================

function buildBlog() {
  const files = fs.readdirSync(postsDir).filter((file) => file.endsWith(".md"));

  const posts = files
    .map((file) => {
      const filePath = path.join(postsDir, file);

      const rawFile = fs.readFileSync(filePath, "utf8");

      const { data, content } = matter(rawFile);

      // Validate required frontmatter fields

      if (!data.title || !data.description || !data.date || !data.slug) {
        throw new Error(`Missing title, description, date or slug in ${file}`);
      }

      // Prevent invalid filenames and reserved slugs

      if (
        typeof data.slug !== "string" ||
        !/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(data.slug) ||
        data.slug.toLowerCase() === "index"
      ) {
        throw new Error(`Invalid or reserved slug in ${file}`);
      }

      // Convert Markdown to HTML

      const renderedHtml = marked(content);

      if (typeof renderedHtml !== "string") {
        throw new Error(`Expected synchronous Markdown output in ${file}`);
      }

      const { contentHtml, toc } = addHeadingIdsAndExtractToc(renderedHtml);

      return {
        title: data.title,
        description: data.description,

        date: normalizeDate(data.date, file, "date"),

        updated: normalizeDate(data.updated || data.date, file, "updated"),

        slug: data.slug,
        category: data.category || "Ecommerce Guide",
        contentHtml,
        toc,
      };
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  // Check for duplicate slugs before writing files

  const slugs = new Set();

  for (const post of posts) {
    const key = post.slug.toLowerCase();

    if (slugs.has(key)) {
      throw new Error(`Duplicate post slug: ${post.slug}`);
    }

    slugs.add(key);
  }

  // Generate individual article pages

  posts.forEach((post) => {
    fs.writeFileSync(
      path.join(blogDir, `${post.slug}.html`),
      createPostHtml(post),
    );
  });

  // Generate the main blog index

  fs.writeFileSync(path.join(blogDir, "index.html"), createIndexHtml(posts));

  console.log(`Built ${posts.length} blog post(s).`);
}

// Execute build

buildBlog();
