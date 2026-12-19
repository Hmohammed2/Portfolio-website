const { createHead, renderLayout } = require("./layout");
const fs = require("fs");
const path = require("path");
const matter = require("gray-matter");
const { marked } = require("marked");

const siteUrl = "https://hamzamohammed.com";
const he = require("he");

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
  return he
    .decode(text.replace(/<[^>]*>/g, ""))
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function addHeadingIdsAndExtractToc(html) {
  const toc = [];
  const usedIds = new Set();

  const updatedHtml = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, innerHtml) => {
    const plainText = he.decode(innerHtml.replace(/<[^>]*>/g, "")).trim();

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

function createPostHtml(post) {
  const title = escapeHtml(post.title);
  const description = escapeHtml(post.description);
  const category = escapeHtml(post.category || "Ecommerce Guide");

  const canonicalUrl = `${siteUrl}/blog/${post.slug}.html`;

  const readTime = estimateReadTimeFromHtml(post.contentHtml);

  const tocHtml = createTableOfContents(post.toc || []);

  return renderLayout({
    head: `
  ${createHead({
    title: `${post.title} | Hamza Mohammed`,
    description: post.description,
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
`,
    main: `<main id="main-content" class="pt-28 md:pt-32 pb-16 md:pb-24 px-4 sm:px-6">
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
  </main>`,
    active: "",
  });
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

  return renderLayout({
    head: `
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
`,
    main: `<main id="main-content" class="pt-28 md:pt-32 pb-16 md:pb-24 px-4 sm:px-6">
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
  </main>`,
    active: "blog",
  });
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
