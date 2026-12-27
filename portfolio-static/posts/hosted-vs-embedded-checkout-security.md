---
title: "Hosted vs Embedded Checkout: Security and PCI Compliance"
description: "Understand the security trade-offs of hosted and embedded payment forms, PCI DSS responsibilities, payment page scripts and secure Stripe integration practices."
date: "2026-12-26"
updated: "2026-12-26"
slug: "hosted-vs-embedded-checkout-security"
category: "Payment Integrations"
---

When businesses decide between a hosted payment page and an embedded checkout form, the discussion often focuses on branding and conversion. Security and compliance deserve just as much attention.

A hosted checkout typically reduces how much of the payment page a business needs to run and protect itself. An embedded checkout can also be implemented securely, but the merchant's own page introduces additional security considerations.

The important question is not simply where the customer enters their payment details. It is which systems collect sensitive information, which systems can influence the payment experience and how responsibilities are divided between the business and its payment provider.

## What is the security difference between hosted and embedded checkout?

With hosted Stripe Checkout, the customer is redirected to a payment page delivered by Stripe. Stripe is responsible for operating the payment interface, while the merchant's application creates the relevant Checkout Session and handles the result.

With an embedded Stripe checkout or an appropriately implemented Stripe Elements integration, the customer interacts with payment components inside the merchant's website. Sensitive card details can be collected by Stripe-controlled components without passing through the merchant's backend.

Both approaches can reduce direct exposure to raw payment card data. The principal difference is that an embedded experience operates within a page controlled by the merchant, with its own frontend dependencies and surrounding content.

| Security consideration | Hosted payment page | Embedded payment form |
| --- | --- | --- |
| Payment interface | Delivered on the provider's payment page | Provider-managed form or fields inside the merchant's page |
| Merchant access to raw card details | Generally unnecessary in a standard integration | Generally unnecessary with supported, correctly implemented components |
| Security of the surrounding page | Merchant secures the originating website and integration | Merchant also secures the page containing the payment form |
| Third-party scripts | Less control over the hosted payment page itself | Scripts on the merchant's page need additional consideration |
| Compliance assessment | Often simpler | Depends on implementation and eligibility criteria |
| Backend payment verification | Required for reliable order processing | Required for reliable order processing |

For a broader comparison covering design, conversion and development complexity, see my [Stripe Checkout vs Embedded Checkout article](/blog/stripe-checkout-vs-embedded-checkout.html).

## Is hosted checkout more secure than embedded checkout?

A properly implemented hosted checkout can reduce the amount of payment-related frontend infrastructure that a business must secure.

This is particularly useful for small ecommerce brands that use several marketing applications, analytics tools or other third-party scripts on their website. The actual payment form operates separately from most of those dependencies.

That does not make hosted checkout immune to security problems.

A compromised merchant website could still redirect customers to a fraudulent destination. Weak backend validation could result in incorrect payment amounts. A poorly implemented webhook endpoint could cause orders to be fulfilled incorrectly.

Embedded checkout can also be a secure option when supported payment components are used properly, the surrounding page is protected and the integration is maintained.

I would generally consider hosted checkout the lower-complexity starting point when there is no strong business requirement for keeping payment inside the application's interface.

## What is PCI DSS and who is responsible for it?

The Payment Card Industry Data Security Standard, commonly called PCI DSS, establishes security requirements for organisations involved in handling payment card data.

Using a payment provider such as Stripe does not automatically make a merchant's entire business PCI compliant.

Stripe operates as a PCI DSS compliant service provider. The merchant still needs to implement its payment integration securely and complete whatever compliance validation is appropriate for its environment.

A supported integration that avoids direct handling of raw card details can substantially reduce the merchant's compliance burden compared with collecting those details in its own forms and processing them through its own servers.

For further information, see [Stripe's integration security guide](https://docs.stripe.com/security/guide).

## Do hosted and embedded checkout have different PCI requirements?

Both redirected and embedded payment integrations may be eligible for the SAQ A self-assessment questionnaire when the applicable conditions are met. SAQ A eligibility is not automatic simply because a business uses Stripe or an iframe.

One significant consideration concerns scripts on the merchant's payment page.

Under the SAQ A eligibility guidance for PCI DSS v4.0.1, an ecommerce merchant using an embedded third-party payment form needs to establish that its site is appropriately protected against script-based attacks that could affect the ecommerce environment. This specific eligibility condition does not apply in the same way to merchants redirecting customers to a third-party payment provider.

The PCI Security Standards Council explains that merchants may address the condition using appropriate protective techniques or obtain suitable confirmation from their compliant payment provider about the protections included in its correctly implemented solution.

This is explained in the council's [SAQ A eligibility guidance for scripts (FAQ 1588)](https://www.pcisecuritystandards.org/faqs/1588/).

Other eligibility conditions still apply, and a merchant's required validation method depends on the full payment architecture. Businesses should confirm the correct assessment with their payment provider and relevant compliance-accepting organisation, such as their acquiring bank.

## Why do third-party scripts matter?

An ecommerce checkout page often contains more than its payment form.

It may also load tracking scripts, advertising pixels, chat widgets, tag managers, third-party applications and frontend libraries.

Every unnecessary dependency on a page that influences the payment journey introduces another component that needs to be trusted and maintained. If a script or its delivery mechanism is compromised, it could potentially manipulate the surrounding checkout interface.

Stripe-managed payment fields provide important isolation, but they do not protect every part of the merchant's webpage against malicious changes.

For an embedded payment page, I would review which scripts are genuinely needed and remove unnecessary functionality from that part of the user journey.

Depending on the architecture and applicable compliance requirements, security measures may include:

- Restricting script sources using an appropriate Content Security Policy (CSP) that remains compatible with Stripe's integration requirements.
- Maintaining an inventory of authorised checkout dependencies and reviewing significant changes.
- Using integrity checks where technically appropriate and supported.
- Monitoring payment-page changes and keeping frontend dependencies up to date.
- Restricting access to tag management, content administration and production deployments.

These are examples of practical security measures, not a complete PCI compliance checklist.

## Should your backend ever receive raw card numbers?

For most ecommerce and SaaS integrations, there is no reason for the application's backend to receive raw card numbers or card verification codes.

Use supported Stripe payment pages or Stripe-managed components to collect sensitive payment details.

The backend can focus on business data such as internal order IDs, validated product prices, Stripe object identifiers and payment status.

Avoid collecting sensitive card information in ordinary HTML inputs, application logs, error-reporting platforms or customer support forms. Stripe's secret API keys must also remain on the server rather than being exposed through frontend JavaScript.

A custom checkout design does not require building your own unprotected card collection form. My [Stripe Checkout vs Stripe Elements guide](/blog/stripe-checkout-vs-stripe-elements.html) explains how supported payment components can be used within a bespoke interface.

## How should payment amounts be protected?

Whether the customer uses hosted or embedded checkout, the merchant's backend should independently determine the amount that is payable.

For example, if a customer is purchasing three products, the application should verify the product IDs, quantities, prices and relevant delivery charges using trusted server-side information.

A frontend request should not be treated as authoritative merely because it came from the website's checkout interface.

The backend should establish the correct order details before creating a Checkout Session or PaymentIntent and associate the payment with the appropriate internal record.

Even if Stripe successfully processes a payment, it does not automatically establish that the merchant calculated the correct amount or associated it with the right order.

I've explored the API-level differences in my [Checkout Sessions vs Payment Intents article](/blog/stripe-checkout-sessions-vs-payment-intents.html).

## How do you securely confirm successful payments?

A customer arriving on an order confirmation page is not sufficient proof that payment has completed.

Customers may close a browser, return to the website before a delayed payment settles or encounter an interrupted authentication flow.

For both hosted and embedded checkout, I would use verified Stripe webhook events alongside durable order records to determine what should happen after payment.

An implementation should:

- Verify webhook signatures using the correct endpoint signing secret.
- Confirm relevant payment status and associate the event with the expected order.
- Verify the payment amount and currency against the authoritative order record.
- Handle repeated or out-of-order events safely so that an order is not fulfilled twice.
- Account for delayed payment methods and failed or pending payments.

For subscription products, the application must also recognise changes to subscription status and billing outcomes. A customer portal can initiate billing changes, but the application still needs to synchronise the results with its own account records.

See [Stripe's webhook documentation](https://docs.stripe.com/webhooks) and [checkout fulfilment guide](https://docs.stripe.com/checkout/fulfillment) for implementation guidance.

## What about 3D Secure and payment authentication?

Both hosted and embedded Stripe integrations can support additional cardholder authentication when required.

A customer may need to complete a security challenge through their bank or another payment service, even when the checkout is normally displayed within the merchant's website.

For that reason, businesses should avoid promising that customers will never leave their website during a payment.

The application should handle required authentication steps, failures and interrupted journeys appropriately rather than attempting to remove security controls to make the payment experience appear more seamless.

See [Stripe's 3D Secure documentation](https://docs.stripe.com/payments/3d-secure) for more information.

## What should businesses check before launching a checkout?

Before moving a payment integration into production, I would want to verify:

- HTTPS is correctly configured across the website and payment endpoints.
- Secret keys and webhook signing secrets are stored securely, with separate test and live configurations.
- Order amounts and account permissions are validated on the backend.
- Webhook events cannot result in duplicate order fulfilment or premature access to paid features.
- Failed payments, authentication challenges and delayed payments have been tested.
- The checkout page contains only necessary and authorised third-party scripts.
- The business understands its compliance validation obligations and who is responsible for ongoing security maintenance.

For an existing payment system, reviewing these areas may be more commercially valuable than rebuilding the checkout just to change its appearance.

## Frequently asked questions

### Does Stripe Checkout make my business PCI compliant automatically?

No. Stripe can reduce the scope of payment card data handling through its supported integrations, but the business remains responsible for secure implementation and applicable compliance validation.

### Is an embedded checkout form unsafe?

No. A supported embedded integration can be secure when implemented according to the payment provider's guidance. The merchant needs to account for risks associated with the surrounding page.

### Does using an iframe eliminate every payment security risk?

No. Payment fields may be isolated from the surrounding website, but the merchant's page, scripts, backend and order management remain relevant to security.

### Is a hosted checkout better for a small ecommerce store?

It is often a sensible starting point because the payment interface requires less custom development and maintenance. However, the correct decision depends on business requirements and the payment architecture.

## Which checkout would I recommend?

For most small businesses with conventional purchasing journeys, I would evaluate hosted Checkout first because it reduces the amount of payment-related interface that needs to be developed and maintained.

I would choose embedded Checkout or Elements when there is a concrete business requirement for an integrated payment experience, provided the team is prepared to maintain the surrounding application securely.

Neither option should be selected on the assumption that the payment provider takes responsibility for the entire ecommerce system.

## Need help implementing or reviewing your Stripe integration?

I work with businesses and digital agencies on Stripe payment functionality, recurring billing, backend validation and reliable webhook-based order processing.

If you are planning a payment integration or reviewing an existing checkout, explore my [Stripe integration development services](/services/stripe-integration/) or [get in touch to discuss your requirements](/#contact).

For an example of practical implementation work, see my [Stripe subscription integration case study](/case-studies/stripe-subscription-integration/). If you are budgeting for development, my [Stripe integration cost guide](/blog/stripe-integration-cost-uk.html) explains the factors that affect project scope.
