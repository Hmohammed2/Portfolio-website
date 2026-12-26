---
title: "Custom Stripe Subscription Integration Case Study | Webflow"
heading: "Integrating Stripe subscriptions and custom checkout into a Webflow ecommerce website"
description: "How I built a serverless Stripe Checkout integration for an ecommerce business, supporting recurring payments, volume-based pricing and custom shipping calculations."
url: "/case-studies/stripe-subscription-integration/"
eyebrow: "Case study · Stripe and payment integrations"
project: "Custom Stripe subscription integration"

liveUrl: ""

technologies:
  - Stripe
  - Stripe Checkout
  - Node.js
  - JavaScript
  - Webflow
  - Vercel
  - GitHub

heroImage:
  src: ""
  alt: ""
  caption: ""

details:
  Project type: "Custom payment and subscription integration"
  My role: "Backend integration developer"
  Industry: "Direct-to-consumer ecommerce"
  Engagement: "Freelance client project"

sections:
  - title: "The challenge"
    body: |
      An ecommerce business preparing to launch its Webflow website
      needed a payment integration that could support both one-off
      purchases and recurring subscriptions.

      The business had a custom pricing model in which subscription
      prices depended on the combined quantity of eligible products.
      Shipping costs also varied with order quantities, while certain
      products were only available as one-time purchases.

      A standard checkout link would not have been sufficient to
      accommodate these requirements without additional business logic.

      The client needed a solution that could work with the existing
      Webflow storefront rather than requiring the website to be rebuilt
      or migrated to another ecommerce platform.

  - title: "The solution"
    body: |
      I developed a custom serverless integration using Node.js,
      the Stripe API and Vercel, creating a backend that connected
      the existing Webflow shopping experience to Stripe Checkout.

      The storefront submitted the selected products, quantities
      and purchase type to the backend. The backend applied the
      agreed pricing and shipping rules before creating the
      appropriate Stripe Checkout Session.

      The implementation supported:

      - One-time purchases using card payments.
      - Recurring payments using Stripe's US bank account payment method.
      - Dynamically generated Stripe Checkout Sessions and line items.
      - Custom quantity-based subscription pricing.
      - Shipping calculations based on the selected quantities.
      - Product eligibility rules for recurring purchases.

      Payment details were collected through Stripe-hosted Checkout
      rather than directly through the Webflow website. Stripe secret
      keys remained on the backend.

  - title: "Tiered pricing and subscription logic"
    body: |
      One of the main technical challenges was calculating the correct
      subscription price across different eligible products.

      Instead of treating each product in isolation, the backend
      calculated the combined eligible quantity and used it to determine
      the applicable pricing tier. Stripe line items were then created
      using the calculated prices and the selected purchase type.

      The backend also normalised the purchase types received from
      the storefront so that one-time and recurring orders were
      consistently mapped to the appropriate Stripe Checkout mode.

      Products restricted to one-time purchases could not be added
      to the subscription checkout. Mixed one-time and subscription
      carts were intentionally excluded from the initial scope,
      keeping the payment workflow aligned with the agreed launch
      requirements.

      This placed the key pricing logic on the server rather than
      relying solely on calculations performed in the browser.

  - title: "Integration testing and troubleshooting"
    body: |
      An important part of the project was ensuring the Webflow
      storefront and Stripe backend were communicating correctly.

      During testing, the frontend was sending an outdated product
      quantity to the checkout endpoint, causing incorrect totals
      despite the backend pricing logic returning the expected
      results in direct API tests.

      I isolated the issue by sending requests to the deployed API
      independently of Webflow and comparing the returned calculations
      with the storefront payload.

      Working with the client's Webflow developer, we traced the
      discrepancy to the frontend quantity handling and established
      the required payload behaviour.

      This approach helped distinguish frontend integration issues
      from Stripe configuration and backend business logic, rather
      than introducing unnecessary changes to pricing calculations
      that were already returning the correct values.

  - title: "Deployment and technical handover"
    body: |
      The serverless backend was deployed through Vercel, with the
      source code transferred to the client's GitHub repository.

      I assisted with the client's GitHub and Vercel configuration,
      resolving an issue where deployment protection prevented the
      storefront from accessing a checkout endpoint.

      The Webflow developer connected the storefront to the production
      API endpoint, and the integration was handed over to the client
      for final quality assurance.

      Hosting the backend within the client's own infrastructure
      also meant the business could retain control of its deployment
      and future configuration.

  - title: "The outcome"
    body: |
      The project delivered a custom Stripe payment integration
      that supported the client's defined pricing model, recurring
      purchases and one-time checkout without replacing the existing
      Webflow storefront.

      The client provided positive feedback on my technical
      guidance, communication and collaboration with their development
      team. They subsequently returned for additional Stripe work.

      The project demonstrates my ability to integrate payment
      systems into existing websites, translate non-standard
      commercial requirements into backend business logic and
      troubleshoot integrations across multiple platforms.
---

## Looking for similar functionality?

I help businesses integrate Stripe Checkout, recurring payments
and custom payment workflows into existing websites and applications,
including projects where standard payment plugins or fixed-price
checkout links do not meet the underlying business requirements.

[Explore my Stripe integration services](/services/stripe-integration/).
