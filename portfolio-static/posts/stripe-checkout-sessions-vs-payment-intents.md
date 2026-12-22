---
title: "Stripe Checkout Sessions vs Payment Intents: Which API Should You Use?"
description: "Compare Stripe Checkout Sessions and Payment Intents for hosted, embedded and custom checkout. Understand development effort, flexibility and when to use each API."
date: "2026-12-22"
updated: "2026-12-22"
slug: "stripe-checkout-sessions-vs-payment-intents"
category: "Payment Integrations"
---

If you're building a payment flow for an ecommerce website or SaaS application, one of the most important decisions is how much of the checkout process your application should manage.

Stripe provides two approaches that are commonly compared: the Checkout Sessions API and the Payment Intents API. Both can be used to accept payments, but they operate at different levels.

For most new integrations, I would start with Checkout Sessions, even if the checkout needs to be embedded inside your own website. Payment Intents becomes more attractive when you need to own the surrounding payment flow and have specific requirements that justify the extra development work.

## What is the difference between Checkout Sessions and Payment Intents?

A Checkout Session represents the broader purchasing journey. It can describe what a customer is buying, their payment options and how checkout should be handled.

A PaymentIntent focuses on collecting a particular payment amount and tracking the progress of that payment, including authentication and payment confirmation.

The distinction matters because the process of accepting a payment is not necessarily the same as building a complete checkout.

| Requirement | Checkout Sessions | Payment Intents |
| --- | --- | --- |
| Hosted payment page | Available | Not provided by the API itself |
| Embedded payment experience | Available | Available through Stripe Elements |
| Custom checkout interface | Available through Elements | Available through Elements |
| Products and itemised checkout | Built-in support | Managed by your application |
| Discounts and shipping | Built-in support in suitable configurations | Additional implementation |
| Tax calculation | Stripe Tax integration available | Separate Tax API integration |
| Subscription creation | Supported through Checkout | Requires a separate Billing integration |
| Development and maintenance | Usually lower | Usually higher |

Stripe's [official comparison of Checkout Sessions and Payment Intents](https://docs.stripe.com/payments/checkout-sessions-and-payment-intents-comparison) recommends Checkout Sessions for most integrations. That does not mean every Checkout integration has to use Stripe's hosted page.

## Can you use Checkout Sessions for embedded checkout?

Yes. One of the misconceptions I see around payment architecture is that Checkout Sessions automatically means redirecting customers away from your website.

The API can support different payment interfaces, including a prebuilt checkout experience and more customised integrations using Stripe Elements.

For a business that wants customers to complete payment within its website or application, Checkout Sessions with an embedded interface is often a practical starting point.

The important distinction is between the **checkout interface** and the **API that manages the checkout**. You can have a custom-looking payment experience without choosing the lower-level Payment Intents API.

If your main concern is whether to redirect customers to a payment page or keep the checkout within your site, I've explored the user experience and conversion implications in my [Stripe Checkout vs Embedded Checkout comparison](/blog/stripe-checkout-vs-embedded-checkout.html).

## When should you use Checkout Sessions?

I would consider Checkout Sessions first when the business needs a reasonably conventional purchasing journey, such as an online store accepting one-off payments or a SaaS product selling monthly subscriptions.

For example, imagine a custom ecommerce website where customers add products to a cart, enter delivery information and complete payment.

A backend integration could validate the basket, create a Checkout Session and associate it with an order in the application's database. Stripe can provide much of the checkout functionality without requiring the development team to recreate it.

Checkout Sessions is particularly useful when you want to:

- Reduce the amount of payment-related logic in your codebase.
- Support a conventional purchasing journey with products, discounts or shipping.
- Offer recurring subscription checkout through Stripe Billing.
- Integrate relevant tax and local payment options without building everything from scratch.
- Launch a reliable payment flow before investing in more specialised functionality.

You still need backend validation, appropriate error handling and payment confirmation. A prebuilt checkout is not the same as a complete order management system.

## When does the Payment Intents API make sense?

The Payment Intents API is useful when your own application needs greater responsibility for the payment lifecycle and surrounding checkout state.

A good example would be an existing order management platform that already calculates its own prices, discounts and tax, and has a specialised payment workflow which cannot be adequately represented using Checkout Sessions.

Payment Intents lets you focus on collecting and managing the payment while your application handles the surrounding business logic.

That flexibility comes with a cost. Your development team will need to maintain more parts of the integration, including the relationship between the payment and order, changes to the final total, retries and error recovery.

I would not select Payment Intents purely because a client asks for a custom design. Stripe Elements can also be used with Checkout Sessions, so the requirement should be a meaningful difference in how the payment flow needs to behave.

## Does the API choice affect conversion?

Neither API automatically produces a better conversion rate.

Customers are more likely to notice the experience of completing payment than which API your backend uses.

A poorly implemented custom checkout can introduce slow loading, confusing errors or missing payment options. A well-designed checkout using a higher-level API can be more effective simply because it avoids unnecessary complexity.

If the business wants to improve conversion, first identify what is actually preventing customers from completing purchases. That may be unexpected delivery charges, a difficult mobile experience or a payment failure that the existing application does not handle properly.

Changing APIs without identifying the problem could introduce development costs without improving the checkout experience.

## What happens after the payment?

This is where both approaches require careful integration.

Creating a Checkout Session or PaymentIntent is only part of the work. Your application needs to determine when the customer has successfully paid and what should happen next.

For an ecommerce store, that might involve updating an order and starting fulfilment. For a SaaS application, it could mean granting access to paid functionality.

I would normally design the integration around verified Stripe webhook events and durable application records.

With Checkout Sessions, the relevant events may include `checkout.session.completed` and, for delayed payment methods, `checkout.session.async_payment_succeeded`. A Payment Intents-based flow may use `payment_intent.succeeded`. The exact events depend on your payment methods and fulfilment requirements.

Do not assume that a completed Checkout Session always means a delayed payment has settled, or that a customer reaching a success page proves payment succeeded.

Make webhook handlers safe to retry, verify event signatures and prevent duplicate fulfilment. See [Stripe's fulfilment guide](https://docs.stripe.com/checkout/fulfillment) for implementation considerations.

## Which approach is easier to maintain?

For most projects, Checkout Sessions should require less ongoing work because more of the checkout behaviour is managed through Stripe's supported functionality.

With Payment Intents, the application is responsible for more of its own purchasing logic. Changes to pricing, promotional rules or order state may require custom development across several parts of the system.

That is not necessarily a disadvantage if the business genuinely needs that control. However, it should be considered when budgeting for the integration rather than treated as a one-off decision.

My guide to [Stripe integration costs in the UK](/blog/stripe-integration-cost-uk.html) explains how the scope of a payment integration can affect development and maintenance costs.

## Frequently asked questions

### Can Stripe Elements be used without Payment Intents?

Stripe Elements can be integrated using Checkout Sessions or Payment Intents. The correct setup and available features depend on the selected API and UI configuration.

### Is Payment Intents better for subscriptions?

Not necessarily. Checkout Sessions supports subscription checkout through Stripe Billing. A PaymentIntent on its own does not create or manage a subscription.

If you need customers to manage their subscriptions after purchasing, consider the options in my [Stripe Customer Portal vs custom billing portal guide](/blog/stripe-customer-portal-vs-custom-billing-portal.html).

### Can customers remain on my website with either API?

Both approaches can support an embedded payment experience. However, some payment methods and authentication flows may require customers to interact with an external service or complete a redirect.

### Should I migrate an existing Payment Intents integration?

Not automatically. If the existing integration is reliable and meets the business requirements, a migration needs a clear benefit. For new functionality, assess whether Checkout Sessions can reduce implementation and maintenance work.

## Which Stripe API would I choose?

For most new ecommerce and SaaS integrations, I would evaluate Checkout Sessions first.

If the project requires more control over the customer interface, I would explore the supported embedded and Elements-based approaches before choosing Payment Intents.

The lower-level API is a reasonable choice where the business has a concrete requirement to control the surrounding payment lifecycle. It should not be selected simply because it offers more flexibility on paper.

## Need help designing a Stripe integration?

I work with businesses and digital agencies on payment functionality for custom websites and applications, including checkout, subscriptions, webhook handling and integrations with existing backend systems.

If you're deciding between these APIs or encountering issues with an existing checkout, you can explore my [Stripe integration development services](/services/stripe-integration/) or [get in touch to discuss your requirements](/#contact).
