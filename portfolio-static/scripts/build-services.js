const fs = require("fs");
const path = require("path");

const {
  createHead,
  renderLayout,
  escapeHtml,
  siteUrl,
  root,
} = require("./layout");

const e = escapeHtml;
const base = "/services/";
const contact = "/#contact";

const services = [
  {
    slug: "shopify-development",
    name: "Shopify development",
    title: "Freelance Shopify Developer UK | Hamza Mohammed",
    h1: "Freelance Shopify developer for existing stores",
    description:
      "Hire a UK-based Shopify developer for custom Liquid themes, product filters, shipping rules, delivery logic and Shopify app integrations.",
    intro:
      "Extend your existing Shopify store with custom functionality, practical fixes and maintainable theme changes. I work directly with store owners and digital agencies, using your existing theme and apps wherever that makes sense.",
    summary:
      "Custom Liquid sections, theme development, product filters, cart improvements and complex shipping or delivery requirements.",
    icon: "shopping-cart",
    accent: "bg-emerald-500/15 text-emerald-300",

    highlights: [
      "Custom Liquid and Online Store 2.0",
      "Shipping profiles, pickup and delivery",
      "Theme changes and app troubleshooting",
    ],

    problems: [
      [
        "Custom theme functionality",
        "Build editable Liquid sections, product or collection templates and theme features that work within your existing Shopify theme and content model.",
      ],
      [
        "Shipping and fulfilment rules",
        "Configure or troubleshoot shipping profiles, postcode restrictions, local pickup and delivery availability. Assess where native Shopify settings are enough and where an app or custom integration is needed.",
      ],
      [
        "Cart and product discovery",
        "Improve cart behaviour, collection filtering, product presentation and the path from product discovery to checkout, within the capabilities of your store and Shopify plan.",
      ],
      [
        "App conflicts and technical fixes",
        "Investigate unexpected storefront behaviour, configuration problems and interactions between Shopify apps, Liquid and JavaScript before proposing a fix.",
      ],
    ],

    approach: [
      "Review your live store, theme, installed apps and the exact business requirement.",
      "Agree a scope and work in a duplicate or development theme where applicable.",
      "Test the relevant products, devices and fulfilment scenarios before handover or publishing.",
    ],

    example: {
      title: "Shopify brand page templates & fulfilment support",
      body: "For agency projects, I have built independently editable brand page templates for a retailer and worked on shipping and delivery configuration for an existing ecommerce store. Both involved making targeted changes within established Shopify setups rather than rebuilding the entire storefront.",
      href: "/#projects",
      label: "See selected client work",
    },

    resources: [
      [
        "How much does a Shopify developer cost in the UK?",
        "/blog/how-much-does-a-shopify-developer-cost-uk.html",
      ],
      [
        "How to set up complex shipping rules in Shopify",
        "/blog/custom-shopify-shipping-rules.html",
      ],
      [
        "Shopify inventory for collection and delivery",
        "/blog/shopify-inventory-collection-delivery.html",
      ],
    ],

    faq: [
      [
        "Can you customise my existing Shopify theme?",
        "Yes. I can extend an existing Liquid theme, including Online Store 2.0 templates and sections, where the theme architecture supports the change.",
      ],
      [
        "Do I need to install another app?",
        "Not necessarily. I first check native Shopify functionality and the apps you already use. I will explain when an additional app or custom development is genuinely justified.",
      ],
      [
        "Can you change the Shopify checkout?",
        "It depends on the requested change, your Shopify plan and the available checkout extensibility options. I assess those constraints before committing to a solution.",
      ],
      [
        "How much does Shopify development cost?",
        "The cost depends on the requirement, theme complexity and testing needed. Send your store URL and a description of the change for an hourly estimate or fixed-scope quote.",
      ],
    ],
  },

  {
    slug: "stripe-integration",
    name: "Stripe & payment integrations",
    title: "Stripe Integration Developer UK | Hamza Mohammed",
    h1: "Stripe integration developer for websites and SaaS",
    description:
      "UK-based Stripe integration developer for Checkout, recurring subscriptions, webhooks, billing portals and custom payment flows.",
    intro:
      "Add a reliable payment flow to your existing website or application, whether you need one-off checkout, recurring billing or a fix to an integration that is not behaving correctly. I handle the frontend and backend work required to connect payments to your application.",
    summary:
      "Stripe Checkout, subscription billing, payment webhooks, customer portals and custom payment workflows.",
    icon: "credit-card",
    accent: "bg-purple-500/15 text-purple-300",

    highlights: [
      "Hosted and embedded Stripe Checkout",
      "Recurring payments and customer portals",
      "Webhook handling and payment state",
    ],

    problems: [
      [
        "Checkout for existing applications",
        "Create a backend Checkout Session, connect it to your website and handle success, cancellation and error states. Choose hosted or embedded checkout based on the actual user journey.",
      ],
      [
        "Subscription billing",
        "Connect recurring payments to customer accounts, subscription plans and access permissions. Support billing portal flows and determine how cancellations and failed payments should affect your application.",
      ],
      [
        "Webhooks and payment reliability",
        "Verify signed webhook events, make handlers safe to retry and keep your order or subscription state consistent with Stripe. Review edge cases rather than relying on a success-page redirect.",
      ],
      [
        "Troubleshooting and improvements",
        "Investigate existing payment errors, incomplete integrations and mismatched billing records. Identify whether the problem is in Stripe configuration, frontend code, backend logic or deployment.",
      ],
    ],

    approach: [
      "Map what should happen when a customer pays, subscribes, cancels or encounters a failed payment.",
      "Implement the integration using test credentials and verified webhook endpoints; keep secret keys server-side.",
      "Test the agreed payment and failure scenarios, document configuration and support the agreed live handover.",
    ],

    example: {
      title: "Custom recurring payment integration",
      body: "An existing business needed Stripe subscription checkout integrated into its website. I implemented the payment flow and supported deployment; the client subsequently returned for further Stripe configuration.",
      href: "/case-studies/stripe-subscription-integration/",
      label: "Read the Stripe integration case study",
    },

    resources: [
      [
        "How much does a Stripe integration cost in the UK?",
        "/blog/stripe-integration-cost-uk.html",
      ],
      [
        "Stripe Checkout vs embedded checkout",
        "/blog/stripe-checkout-vs-embedded-checkout.html",
      ],
    ],

    faq: [
      [
        "Can you add Stripe to an existing website?",
        "Yes, provided your site or backend supports the required integration. I work with existing React, Next.js, Node.js and Python applications and can assess other stacks.",
      ],
      [
        "Can you set up recurring payments?",
        "Yes. I can build recurring billing, webhook-driven subscription state and customer portal access based on your subscription model.",
      ],
      [
        "Will payment details pass through my server?",
        "I generally use Stripe-hosted or Stripe-provided payment components so your application does not need to handle raw card details. The exact architecture and compliance responsibilities are confirmed during scoping.",
      ],
      [
        "What does a Stripe integration cost?",
        "A simple checkout is different from a subscription platform with webhooks, account permissions and retries. I quote after reviewing your requirements and existing codebase.",
      ],
    ],
  },

  {
    slug: "api-integration",
    name: "API integrations & automation",
    title: "API Integration & Automation Developer UK | Hamza Mohammed",
    h1: "API integration and automation developer",
    description:
      "Connect ecommerce systems, third-party APIs and internal tools with a UK freelance developer specialising in Node.js, Python and reliable automation.",
    intro:
      "Connect the software you already use instead of duplicating data and relying on manual processes. I build custom API integrations, webhook services and backend workflows for established businesses and development teams.",
    summary:
      "Connect storefronts, web applications and third-party systems using reliable APIs, webhooks and automated data workflows.",
    icon: "zap",
    accent: "bg-indigo-500/15 text-indigo-300",

    highlights: [
      "REST APIs and secure authentication",
      "Order and data synchronisation",
      "Webhook-driven backend workflows",
    ],

    problems: [
      [
        "Third-party API integration",
        "Connect an existing application or online store to an external service using its documented API. Define authentication, field mapping and how records should be created or updated.",
      ],
      [
        "Data synchronisation",
        "Design customer, product or order workflows that keep systems aligned without repeatedly creating duplicate records. Where needed, add reconciliation and a way to retry failed operations.",
      ],
      [
        "Process automation",
        "Turn repetitive administrative or data-processing tasks into maintainable Node.js or Python workflows, with appropriate validation, scheduling and visibility into failures.",
      ],
      [
        "Custom backend services",
        "Build or extend REST APIs, database-backed workflows and webhook handlers using technologies such as FastAPI, Django, Express and PostgreSQL.",
      ],
    ],

    approach: [
      "Identify the source and destination systems, supported API capabilities and rules for handling data.",
      "Agree an integration design that accounts for authentication, duplicate prevention, rate limits and failure handling.",
      "Test representative records and errors, then document how to monitor and maintain the integration.",
    ],

    example: {
      title: "Custom ecommerce backend for ArcadeStickLabs",
      body: "For my own ecommerce store, I built a decoupled storefront and API-driven backend with product catalogue, payment and fulfilment workflows. The project demonstrates integrating a customer-facing application with business logic and external payment providers.",
      href: "/case-studies/arcadesticklabs/",
      label: "Read the ArcadeStickLabs case study",
    },

    resources: [
      [
        "Custom ecommerce development case study",
        "/case-studies/arcadesticklabs/",
      ],
      [
        "Stripe integration and webhooks guide",
        "/blog/stripe-integration-cost-uk.html",
      ],
    ],

    faq: [
      [
        "Can you connect two existing applications?",
        "Yes, if the systems expose the necessary APIs, webhooks or supported export methods. I review the documentation and permissions before confirming feasibility.",
      ],
      [
        "Can you automate manual spreadsheets or data processes?",
        "Often. I can inspect the workflow and identify a suitable integration or script, including validation and error reporting where appropriate.",
      ],
      [
        "Can you prevent duplicate records?",
        "Where the source systems provide stable identifiers, I can design idempotent processing and record-matching rules. The appropriate approach depends on the APIs and data quality.",
      ],
      [
        "Which technologies do you use?",
        "I primarily work with Node.js, TypeScript, Python, FastAPI, Django and PostgreSQL, selecting tools that fit your existing infrastructure.",
      ],
    ],
  },

  {
    slug: "agency-support",
    name: "White-label agency support",
    title:
      "White-Label Shopify Development & Agency Support UK | Hamza Mohammed",
    h1: "White-label Shopify and ecommerce agency support",
    description:
      "Independent UK-based freelance developer providing white-label Shopify development, payment integrations and overflow technical support to digital agencies.",
    intro:
      "Bring in experienced technical support when your digital agency needs additional development capacity. I work alongside your designers, project managers and developers on scoped client tasks, troubleshooting and integrations, without requiring a permanent hire.",
    summary:
      "Flexible development capacity for digital agencies, from Shopify theme changes and technical investigations to backend integrations.",
    icon: "briefcase-business",
    accent: "bg-sky-500/15 text-sky-300",

    highlights: [
      "White-label, NDA-friendly engagements",
      "Ad-hoc or scoped project work",
      "Staging, review and documented handover",
    ],

    problems: [
      [
        "Shopify development overflow",
        "Take on Liquid sections, theme customisations, product and collection requirements, delivery logic and scoped Shopify tasks when your in-house team is at capacity.",
      ],
      [
        "Technical diagnosis",
        "Investigate reported bugs, app conflicts and configuration problems. Provide findings and practical recommendations so the agency can communicate next steps clearly to its client.",
      ],
      [
        "Custom integrations",
        "Implement payment flows, APIs and backend functionality that need specialist development beyond ordinary theme or CMS configuration.",
      ],
      [
        "Ongoing development support",
        "Work within your existing backlog, staging environment, review and release process. Provide task updates, test notes and handover documentation appropriate to the engagement.",
      ],
    ],

    approach: [
      "Agree the scope, estimated hours, communication process and relevant confidentiality requirements.",
      "Work through agreed tasks in your existing development environment and flag blockers early.",
      "Hand over tested changes and clear notes for your team to review before release.",
    ],

    example: {
      title: "Development support for established ecommerce retailers",
      body: "Through agency engagements, I have delivered custom Shopify page templates, assisted with delivery configuration and investigated ecommerce app issues. Client information is kept anonymised where agreements require it.",
      href: "/#projects",
      label: "See anonymised client work",
    },

    resources: [
      [
        "Shopify developer pricing in the UK",
        "/blog/how-much-does-a-shopify-developer-cost-uk.html",
      ],
      [
        "Stripe integration case study",
        "/case-studies/stripe-subscription-integration/",
      ],
      [
        "Complex Shopify shipping rules",
        "/blog/custom-shopify-shipping-rules.html",
      ],
    ],

    faq: [
      [
        "Can you work under our agency brand?",
        "Yes. I am comfortable with white-label arrangements, agreed confidentiality requirements and working within an agency team.",
      ],
      [
        "Do you take small tasks as well as longer projects?",
        "Yes, subject to availability and scope. I can help with a defined fix, a larger integration or ongoing development overflow.",
      ],
      [
        "Will you communicate directly with our clients?",
        "That depends on your preference. I can work through your project manager or participate in client discussions when explicitly agreed.",
      ],
      [
        "How do you estimate agency tasks?",
        "I review the brief and available technical context, then provide an estimate or suggest a diagnostic phase when the cause or constraints are uncertain.",
      ],
    ],
  },
];

// Shared styles

const wrap = "max-w-7xl mx-auto px-6";

const card = "glass-card rounded-2xl border border-white/10 p-6 md:p-8";

const primary =
  "inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-lg font-semibold transition";

const secondary =
  "inline-flex items-center justify-center border border-gray-600 hover:border-gray-300 px-6 py-3 rounded-lg font-semibold transition";

const textLink =
  "text-indigo-300 hover:text-indigo-100 font-semibold inline-flex items-center gap-2";

const arrow = '<span aria-hidden="true">→</span>';

// Helpers

function serviceHref(service) {
  return `${base}${service.slug}/`;
}

function url(href) {
  return new URL(href, siteUrl).href;
}

function link(href, label, classes = textLink) {
  return `
    <a href="${e(href)}" class="${classes}">
      ${e(label)} ${arrow}
    </a>
  `;
}

function list(items) {
  return `
    <ul class="space-y-3 text-gray-200">
      ${items
        .map(
          (item) => `
        <li class="flex items-start gap-3">
          <span class="text-emerald-300 font-bold" aria-hidden="true">
            ✓
          </span>
          <span>${e(item)}</span>
        </li>
      `,
        )
        .join("")}
    </ul>
  `;
}

function breadcrumb(service) {
  return `
    <nav class="text-sm text-gray-400 mb-8" aria-label="Breadcrumb">
      <ol class="flex flex-wrap items-center gap-2">
        <li>
          <a href="/" class="hover:text-indigo-200">Home</a>
        </li>

        <li aria-hidden="true">/</li>

        ${
          service
            ? `
              <li>
                <a href="${base}" class="hover:text-indigo-200">
                  Services
                </a>
              </li>
              <li aria-hidden="true">/</li>
              <li class="text-gray-200" aria-current="page">
                ${e(service.name)}
              </li>
            `
            : `
              <li class="text-gray-200" aria-current="page">
                Services
              </li>
            `
        }
      </ol>
    </nav>
  `;
}

function panel(title, body, href = contact, label = "Discuss your project") {
  return `
    <section class="${wrap} pb-16 md:pb-20">
      <div class="rounded-2xl border border-indigo-400/20
                  bg-indigo-950/50 p-7 md:p-12 flex flex-col
                  md:flex-row md:items-center gap-7">

        <div class="flex-1">
          <h2 class="text-3xl md:text-4xl font-bold mb-3">
            ${e(title)}
          </h2>

          <p class="text-gray-300 leading-relaxed">
            ${e(body)}
          </p>
        </div>

        <div class="flex-shrink-0">
          ${link(href, label, primary)}
        </div>
      </div>
    </section>
  `;
}

function faq(items) {
  return `
    <section class="${wrap} pb-16 md:pb-20">
      <div class="max-w-3xl">
        <h2 class="text-3xl md:text-4xl font-bold mb-6">
          Frequently asked questions
        </h2>

        <div class="space-y-3">
          ${items
            .map(
              ([question, answer]) => `
            <details class="rounded-xl border border-white/10
                            bg-gray-900/70 p-5">
              <summary class="font-semibold text-lg cursor-pointer">
                ${e(question)}
              </summary>
              <p class="mt-3 text-gray-300 leading-relaxed">
                ${e(answer)}
              </p>
            </details>
          `,
            )
            .join("")}
        </div>
      </div>
    </section>
  `;
}

function serviceCard(service) {
  return `
    <article class="${card} flex flex-col">

      <div class="w-12 h-12 rounded-xl ${service.accent}
                  flex items-center justify-center mb-5"
           aria-hidden="true">

        <i data-lucide="${service.icon}" class="w-6 h-6"></i>

      </div>

      <h3 class="text-2xl font-semibold mb-3">
        <a href="${serviceHref(service)}"
           class="hover:text-indigo-300">
          ${e(service.name)}
        </a>
      </h3>

      <p class="text-gray-300 leading-relaxed mb-5">
        ${e(service.summary)}
      </p>

      <div class="mb-6">
        ${list(service.highlights)}
      </div>

      <div class="mt-auto">
        ${link(serviceHref(service), `Explore ${service.name.toLowerCase()}`)}
      </div>

    </article>
  `;
}

function resourceLinks(resources) {
  return `
    <ul class="space-y-3">
      ${resources
        .map(
          ([label, href]) => `
        <li class="border-b border-white/10 pb-3">
          ${link(href, label)}
        </li>
      `,
        )
        .join("")}
    </ul>
  `;
}

function steps(items) {
  return `
    <ol class="space-y-4">
      ${items
        .map(
          (item, index) => `
        <li class="flex items-start gap-4">
          <span class="w-8 h-8 rounded-full bg-indigo-500/15
                       text-indigo-300 font-semibold flex
                       items-center justify-center flex-shrink-0"
                aria-hidden="true">
            ${index + 1}
          </span>

          <p class="text-gray-300 leading-relaxed pt-1">
            ${e(item)}
          </p>
        </li>
      `,
        )
        .join("")}
    </ol>
  `;
}

// Main services hub

function hub() {
  return `
    <section class="${wrap} pt-10 md:pt-16 pb-16">

      ${breadcrumb()}

      <div class="grid lg:grid-cols-12 gap-10
                  lg:gap-16 items-center">

        <div class="lg:col-span-8">

          <h1 class="text-4xl sm:text-5xl lg:text-6xl
                     font-bold leading-tight tracking-tight mb-6">
            Freelance ecommerce &amp; web development services
          </h1>

          <p class="text-xl text-gray-200 max-w-2xl
                    leading-relaxed mb-4">
            Practical development support for established businesses
            and digital agencies that need to improve the systems
            they already use.
          </p>

          <p class="text-gray-400 max-w-2xl leading-relaxed mb-8">
            I'm Hamza Mohammed, a London-based independent full-stack
            developer. From custom Shopify functionality to Stripe
            payments and API integrations, I help turn specific
            technical requirements into maintainable production
            solutions.
          </p>

          <div class="flex flex-col sm:flex-row gap-3">
            ${link(contact, "Discuss your project", primary)}

            <a href="#service-options" class="${secondary}">
              Explore services
            </a>
          </div>

        </div>

        <aside class="lg:col-span-4 ${card}">

          <div class="flex items-center gap-4 mb-5">

            <img
              src="/assets/HamzaM.webp"
              alt="Hamza Mohammed"
              width="64"
              height="64"
              class="w-16 h-16 object-cover object-top rounded-xl"
            />

            <div>
              <p class="font-semibold text-lg">
                Hamza Mohammed
              </p>
              <p class="text-sm text-indigo-300">
                Independent developer · UK
              </p>
            </div>

          </div>

          ${list([
            "Work directly with the developer",
            "One-off and ongoing engagements",
            "Top Rated on Upwork",
            "Agency and business experience",
          ])}

          <a href="/#about" class="${textLink} mt-5">
            More about me ${arrow}
          </a>

        </aside>

      </div>

    </section>

    <section id="service-options" class="${wrap} pb-16 md:pb-20">

      <div class="max-w-3xl mb-8">
        <h2 class="text-3xl md:text-4xl font-bold mb-3">
          How I can help
        </h2>

        <p class="text-gray-400 text-lg">
          Choose the service that matches your current
          technical challenge.
        </p>
      </div>

      <div class="grid md:grid-cols-2 gap-5">
        ${services.map(serviceCard).join("")}
      </div>

    </section>

    <section class="${wrap} pb-16 md:pb-20">

      <div class="grid lg:grid-cols-2 gap-5">

        <div class="${card}">

          <h2 class="text-3xl font-bold mb-4">
            How we work together
          </h2>

          ${steps([
            "Send your website URL, current platform and the problem you need solved.",
            "I review the requirement and agree a realistic scope, estimate and delivery process.",
            "I implement, test and hand over the agreed work, with clear communication along the way.",
          ])}

        </div>

        <div class="${card}">

          <h2 class="text-3xl font-bold mb-4">
            Selected work
          </h2>

          <p class="text-gray-300 leading-relaxed mb-4">
            Explore examples of ecommerce development, custom
            payment systems and bespoke web applications.
          </p>

          ${resourceLinks([
            [
              "ArcadeStickLabs — custom ecommerce platform",
              "/case-studies/arcadesticklabs/",
            ],
            [
              "Stripe — custom subscription integration",
              "/case-studies/stripe-subscription-integration/",
            ],
            ["Talibah — bespoke SaaS platform", "/case-studies/talibah/"],
          ])}

        </div>

      </div>

    </section>

    ${faq([
      [
        "Do you work on existing websites rather than new builds?",
        "Yes. Much of my work involves extending, troubleshooting or improving an existing Shopify store or web application without an unnecessary rebuild.",
      ],
      [
        "Do you work with digital agencies?",
        "Yes. I provide white-label and overflow development support, including working within your existing task, review and deployment process.",
      ],
      [
        "How much do your services cost?",
        "Pricing depends on scope and technical complexity. I can offer an hourly estimate or fixed-scope quote after reviewing the requirements.",
      ],
      [
        "What should I send before we discuss a project?",
        "A link to your website or application, a clear description of what is not working or what you want to build, any deadline, and budget expectations if available.",
      ],
    ])}

    ${panel(
      "Have a development requirement?",
      "Tell me what you need help with and I will advise on the most practical next step. You can work with me directly on a scoped project or ongoing support.",
    )}
  `;
}

// Individual service landing pages

function detail(service) {
  return `
    <section class="${wrap} pt-10 md:pt-16 pb-16">

      ${breadcrumb(service)}

      <div class="grid lg:grid-cols-12 gap-10
                  lg:gap-16 items-center">

        <div class="lg:col-span-8">

          <h1 class="text-4xl sm:text-5xl lg:text-6xl
                     font-bold leading-tight tracking-tight mb-6">
            ${e(service.h1)}
          </h1>

          <p class="text-xl text-gray-200 leading-relaxed
                    max-w-3xl mb-8">
            ${e(service.intro)}
          </p>

          <div class="flex flex-col sm:flex-row gap-3">

            ${link(contact, "Discuss your project", primary)}

            <a href="#scope" class="${secondary}">
              What I can help with
            </a>

          </div>

        </div>

        <aside class="lg:col-span-4 ${card}">

          <div class="w-12 h-12 rounded-xl ${service.accent}
                      flex items-center justify-center mb-4"
               aria-hidden="true">

            <i data-lucide="${service.icon}" class="w-6 h-6"></i>

          </div>

          <h2 class="text-xl font-semibold mb-4">
            Typical requirements
          </h2>

          ${list(service.highlights)}

          <p class="text-sm text-gray-400 mt-5">
            Independent UK-based developer. Available for scoped
            projects and ongoing support, subject to availability.
          </p>

        </aside>

      </div>

    </section>

    <section id="scope" class="${wrap} pb-16 md:pb-20">

      <h2 class="text-3xl md:text-4xl font-bold mb-6">
        What I can help with
      </h2>

      <div class="grid md:grid-cols-2 gap-5">

        ${service.problems
          .map(
            ([heading, body]) => `
          <article class="${card}">

            <h3 class="text-2xl font-semibold mb-3">
              ${e(heading)}
            </h3>

            <p class="text-gray-300 leading-relaxed">
              ${e(body)}
            </p>

          </article>
        `,
          )
          .join("")}

      </div>

    </section>

    <section class="${wrap} pb-16 md:pb-20">

      <div class="grid lg:grid-cols-2 gap-5">

        <div class="${card}">

          <h2 class="text-3xl font-bold mb-5">
            My approach
          </h2>

          ${steps(service.approach)}

        </div>

        <div class="rounded-2xl border border-indigo-400/20
                    bg-indigo-950/50 p-6 md:p-8">

          <h2 class="text-3xl font-bold mb-4">
            Relevant experience
          </h2>

          <h3 class="text-xl font-semibold mb-3">
            ${e(service.example.title)}
          </h3>

          <p class="text-gray-300 leading-relaxed mb-5">
            ${e(service.example.body)}
          </p>

          ${link(service.example.href, service.example.label)}

        </div>

      </div>

    </section>

    <section class="${wrap} pb-16 md:pb-20">

      <div class="max-w-3xl">

        <h2 class="text-3xl md:text-4xl font-bold mb-6">
          Related guides and work
        </h2>

        ${resourceLinks(service.resources)}

      </div>

    </section>

    ${faq(service.faq)}

    ${panel(
      "Need help with your project?",
      "Send a short brief with your current setup, what needs to change and your preferred timeline. I will review the requirement before proposing a scope.",
    )}

    <section class="${wrap} pb-16">

      <h2 class="text-2xl font-bold mb-5">
        Other development services
      </h2>

      <div class="flex flex-wrap gap-x-7 gap-y-3">

        ${services
          .filter((item) => item.slug !== service.slug)
          .map((item) => link(serviceHref(item), item.name))
          .join("")}

      </div>

      <div class="mt-6">
        ${link(base, "View all services")}
      </div>

    </section>
  `;
}

// SEO structured data

function structuredData(service) {
  const provider = {
    "@type": "Person",
    name: "Hamza Mohammed",
    url: `${siteUrl}/`,
  };

  const canonical = url(service ? serviceHref(service) : base);

  const breadcrumbs = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: url("/"),
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Services",
      item: url(base),
    },
  ];

  if (service) {
    breadcrumbs.push({
      "@type": "ListItem",
      position: 3,
      name: service.name,
      item: canonical,
    });
  }

  const main = service
    ? {
        "@type": "Service",
        "@id": `${canonical}#service`,
        name: service.name,
        description: service.description,
        url: canonical,
        provider,
        areaServed: {
          "@type": "Country",
          name: "United Kingdom",
        },
        serviceType: service.name,
      }
    : {
        "@type": "CollectionPage",
        "@id": `${canonical}#page`,
        name: "Freelance ecommerce and web development services",
        description:
          "Explore independent Shopify, Stripe, API integration and white-label agency development services.",
        url: canonical,
        mainEntity: {
          "@type": "ItemList",
          itemListElement: services.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            url: url(serviceHref(item)),
          })),
        },
      };

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      main,
      {
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbs,
      },
    ],
  };

  return `
    <script type="application/ld+json">
      ${JSON.stringify(data).replace(/</g, "\\u003c")}
    </script>
  `;
}

// Generate HTML files

function writePage(service) {
  const pathname = service ? serviceHref(service) : base;

  const head =
    createHead({
      title:
        service?.title ||
        "Freelance Ecommerce & Web Development Services UK | Hamza Mohammed",

      description:
        service?.description ||
        "Explore UK freelance Shopify development, Stripe payment integrations, API automation and white-label agency support from Hamza Mohammed.",

      canonicalUrl: url(pathname),
    }) +
    "\n" +
    structuredData(service);

  const html = renderLayout({
    head,
    main: service ? detail(service) : hub(),
    active: "services",
  });

  const dir = path.join(root, "services", ...(service ? [service.slug] : []));

  fs.mkdirSync(dir, { recursive: true });

  fs.writeFileSync(path.join(dir, "index.html"), html, "utf8");

  console.log(`Generated ${pathname}`);
}

// Build main services page

writePage(null);

// Build individual service pages

services.forEach(writePage);

console.log("Services build completed.");
