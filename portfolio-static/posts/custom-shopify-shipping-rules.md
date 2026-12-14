---
title: "How to Set Up Complex Shipping Rules in Shopify"
description: "Learn how to configure custom Shopify shipping rules, postcode-based delivery, shipping profiles and delivery restrictions, and when custom development is needed."
date: "2026-12-14"
slug: "custom-shopify-shipping-rules"
category: "Shopify Development"
---

Shipping is one of those areas of Shopify that seems relatively straightforward until your business starts to grow or your fulfilment requirements become a little more complicated.

Charging £4.99 for standard delivery and offering free shipping on orders over £50 is easy enough. But what happens when certain products can only be delivered locally? What if you need to charge different rates depending on a customer's postcode, or restrict deliveries to particular days of the week?

This is where the standard Shopify setup can start to feel limiting.

Having worked on Shopify stores with more specific delivery and fulfilment requirements, I've found that the challenge isn't always a limitation of Shopify itself. Sometimes it's how the existing shipping profiles, applications and fulfilment settings interact with one another.

In this article, I'll go through what Shopify can handle natively, where third-party applications make sense and when you might need custom development.

## What shipping rules does Shopify support natively?

Before installing another application or paying a developer, it's worth establishing whether Shopify already supports what you're trying to achieve.

Shopify provides several options for configuring shipping, including:

- Flat-rate shipping.
- Free shipping above a specified order value.
- Shipping rates based on order weight.
- Different shipping rates for geographical regions.
- Product-specific shipping profiles.
- Local delivery and collection.
- Carrier-calculated shipping, where supported.

Most of these settings can be managed by navigating to **Settings > Shipping and delivery** within your Shopify admin.

Shopify is also gradually introducing shipping options managed through Markets, so the exact interface and available configuration options may differ depending on your store.

You can find the official setup instructions in Shopify's [guide to shipping zones and rates](https://help.shopify.com/en/manual/fulfillment/setup/shipping-rates/setting-up-shipping-rates) and its [shipping options by market documentation](https://help.shopify.com/en/manual/fulfillment/setup/shipping-options).

For a business with fairly standard fulfilment requirements, the native functionality may be all you need.

## Using Shopify shipping profiles for different products

One of the more useful features within Shopify is the ability to create separate shipping profiles.

Rather than applying the same shipping rules to every product, you can group products according to their fulfilment requirements.

Let's say you run a furniture business selling both smaller household accessories and larger pieces of furniture.

Your shipping requirements might look something like this:

| Product type                | Delivery requirement         |
| --------------------------- | ---------------------------- |
| Household accessories       | Standard nationwide delivery |
| Small furniture             | £15 delivery charge          |
| Large furniture             | £45 specialist delivery      |
| Selected oversized products | Local delivery only          |

Applying one shipping rate across all these products wouldn't make much commercial sense.

By creating separate shipping profiles, you can assign different rates and eligible delivery regions to individual product groups.

Shopify explains this in more detail in its [shipping profiles documentation](https://help.shopify.com/en/manual/fulfillment/setup/shipping-profiles).

### Be careful with combined shipping rates

Something worth paying attention to is how Shopify handles orders containing products from multiple shipping profiles.

Depending on your shipping configuration, separate rates can be combined at checkout.

For example, a customer purchasing an accessory with a £4.99 shipping rate and a piece of furniture with a £15 shipping rate could be presented with a combined charge of £19.99.

This might be exactly what you want. Equally, it might not reflect how your business actually fulfils those orders.

It's worth testing mixed-product baskets before assuming your shipping profiles are working as intended.

Shopify has a useful explanation of [combined shipping rates](https://help.shopify.com/en/manual/fulfillment/setup/shipping-profiles/combined-shipping-rates) and how different fulfilment locations affect the calculation.

## How to set up postcode-based delivery in Shopify

Postcode-based delivery is particularly relevant to UK businesses that operate within a specific geographical area.

Examples include local food suppliers, florists, furniture retailers and businesses selling perishable goods.

Imagine you operate a business in East London with the following requirements:

| Postcode area           | Delivery charge            |
| ----------------------- | -------------------------- |
| RM8 and RM9             | £3.00                      |
| RM10                    | £4.50                      |
| IG11                    | £5.00                      |
| Outside supported areas | Local delivery unavailable |

Shopify's native local delivery functionality allows you to configure delivery areas using postcodes or a specified radius around a fulfilment location.

To configure this:

1. Open your Shopify admin.
2. Navigate to Settings > Shipping and delivery.
3. Locate the local delivery settings.
4. Select the relevant fulfilment location.
5. Define the delivery area using postcodes.
6. Configure the delivery price and minimum order value, if required.

For UK addresses, Shopify supports matching complete postcode areas and outward codes. For instance, entering RM8 would match addresses within that outward postcode rather than every postcode beginning with RM.

Shopify's [official local delivery documentation](https://help.shopify.com/en/manual/fulfillment/setup/delivery-methods/local-delivery) provides further guidance on supported postcode formats.

### Where postcode-based delivery becomes complicated

Native local delivery is useful, but it doesn't necessarily cover every possible shipping scenario.

You might need to introduce rules such as:

- Different delivery charges for specific products within the same postcode.
- Free local delivery only when certain conditions are met.
- Delivery availability based on the day of the week.
- Restrictions depending on the contents of the customer's basket.
- Different fulfilment options depending on warehouse availability.

Some of these requirements can be achieved through native settings, whereas others require a specialist application or custom functionality.

It's also important to understand that postcode-based local delivery is not the same as having unrestricted postcode-based rules for every nationwide courier service.

## Setting up delivery dates and time slots

Delivery scheduling is another area where businesses often need more flexibility than a standard shipping configuration provides.

A food delivery business, for example, might need customers to select a delivery date at checkout.

However, the business may only deliver to certain areas on particular days.

An illustrative example might look like this:

| Delivery area  | Available delivery days |
| -------------- | ----------------------- |
| East London    | Monday and Thursday     |
| Essex          | Tuesday and Friday      |
| Central London | Wednesday               |
| All locations  | No delivery on Sundays  |

You may also need to account for order cut-off times, delivery capacity, public holidays and products requiring additional preparation time.

This is quite different from simply allowing customers to select a date on a calendar.

The date selection needs to reflect what the business can actually fulfil.

Shopify provides native delivery options, but for more detailed customer-selected scheduling, businesses often use specialist delivery and pickup applications.

Before choosing one, I'd recommend checking whether it supports your exact combination of postcode restrictions, scheduling rules and product requirements.

Installing an application that covers most of your requirements but fails on an important operational rule can create more work than it saves.

## Should you use a Shopify shipping application?

In many cases, yes.

I'm generally in favour of using an existing application when it solves the problem properly. There isn't much benefit in building and maintaining custom software for functionality that already exists at a reasonable cost.

However, I would assess the application beyond its initial feature list.

Consider the following:

- Does it support your existing Shopify plan?
- Can it handle baskets containing different product types?
- Does it work alongside your current fulfilment applications?
- Can your staff manage the rules without developer assistance?
- What happens when the application cannot calculate a rate?
- How much will it cost to maintain over the next two or three years?

The monthly subscription price is only one part of the equation.

If your staff are still manually correcting orders because the application doesn't quite accommodate your business rules, you haven't necessarily solved the original problem.

## When is custom Shopify development necessary?

Custom development becomes worth considering when the business requirements cannot be reliably achieved through configuration or existing applications.

There are several technical approaches, depending on what needs to be accomplished.

### Shopify Delivery Customization Functions

Shopify provides a Delivery Customization Function API that allows eligible applications to hide, rename or reorder available delivery options.

This can be useful when certain shipping methods should only be available under specific conditions.

For example, a business might want to hide an express delivery option when the basket contains a product requiring additional preparation.

It's important to understand the distinction here. Delivery Customization Functions manipulate available delivery options; they aren't a general-purpose mechanism for calculating arbitrary shipping prices.

Shopify also has restrictions around how Functions can be distributed. Custom applications containing Shopify Functions generally require Shopify Plus, while supported publicly distributed applications can be available on other eligible plans.

You can read more in the [Delivery Customization Function API documentation](https://shopify.dev/docs/api/functions/latest/delivery-customization) and [Shopify Functions documentation](https://shopify.dev/docs/apps/build/functions).

### Custom calculated shipping rates

For businesses requiring more complex rate calculations, Shopify also supports integrations with external shipping rate services.

An external service can calculate a shipping rate using information supplied by Shopify, subject to the capabilities and limitations of the relevant API.

Potential requirements might include:

- Rates calculated using external logistics systems.
- More detailed product and destination rules.
- Integration with a specialist fulfilment provider.
- Shipping prices based on a business's own calculation method.

Third-party carrier-calculated shipping is available on Shopify Advanced and Plus, with eligible Grow stores able to obtain the feature through annual billing or an additional monthly charge.

I'd recommend checking [Shopify's carrier-calculated shipping documentation](https://help.shopify.com/en/manual/fulfillment/setup/shipping-rates/third-party-carrier-calculated-shipping) before committing to this approach.

### Custom Shopify theme development

There are also situations where the shipping calculation itself works correctly, but the customer experience needs improving.

This might involve:

- Displaying postcode eligibility before checkout.
- Improving how delivery information is presented on product pages.
- Adding clearer messages when a product has restricted availability.
- Integrating delivery selection into the storefront.

These changes can often be made within the existing Shopify theme using Liquid and JavaScript.

However, storefront JavaScript should not be treated as a reliable way of enforcing checkout restrictions. The actual delivery rules need to be implemented through supported Shopify or application functionality.

## A practical approach to planning your shipping rules

Before touching the Shopify settings, I would document how the business actually delivers its products.

A simple spreadsheet is usually enough to start with.

Record the following:

| Requirement             | Example                                     |
| ----------------------- | ------------------------------------------- |
| Delivery regions        | Selected UK postcodes                       |
| Product restrictions    | Perishable items require local delivery     |
| Standard delivery fee   | £4.99                                       |
| Free shipping threshold | Orders over £50                             |
| Delivery schedule       | Monday to Friday                            |
| Order cut-off           | 2pm                                         |
| Exceptions              | Oversized items require specialist delivery |

These are illustrative requirements, but having something similar for your own business makes it much easier to establish whether Shopify's existing functionality is sufficient.

It also helps a developer provide a more accurate estimate if custom work is necessary.

Without this information, it's easy to spend time implementing a solution only to discover additional exceptions after it goes live.

## Testing your shipping configuration

I wouldn't recommend publishing changes to shipping rules without testing different customer scenarios.

At a minimum, check:

- Orders just below and above your free shipping threshold.
- Eligible and ineligible delivery postcodes.
- Baskets containing products from different shipping profiles.
- Products with special delivery restrictions.
- Different fulfilment locations.
- Any delivery application or accelerated checkout that your customers use.

You should also test what happens when no valid delivery option is available.

Shopify provides a dedicated guide to [testing and troubleshooting shipping rates](https://help.shopify.com/en/manual/fulfillment/setup/shipping-rates/troubleshooting), which is worth referring to when investigating unexpected behaviour.

A shipping rule might work perfectly for one particular basket and still cause problems elsewhere in the store.

## Frequently asked questions

### Can Shopify calculate shipping based on UK postcodes?

Yes, Shopify supports postcode-based local delivery.

For more advanced postcode-based courier rates and product-specific restrictions, you may need a third-party application or supported custom rate integration.

### Can I offer different shipping rates for different products?

Yes. Shipping profiles allow you to configure product-specific shipping arrangements.

Be mindful of how Shopify combines rates when customers purchase items from different profiles or fulfilment locations.

### Do I need Shopify Plus for custom shipping rules?

Not necessarily.

Many shipping requirements can be handled through native settings and existing applications on other Shopify plans.

However, certain approaches involving custom Shopify Functions, checkout extensions or calculated rate services have specific plan requirements.

### Can I restrict delivery to certain days?

Depending on the level of scheduling required, you may need a delivery scheduling application or additional custom development.

The important thing is ensuring that the customer's selected delivery date matches the business's actual fulfilment capacity.

### Do I need to rebuild my Shopify store to fix shipping issues?

Generally, no.

Most shipping problems can be addressed within an existing store by reviewing the configuration, applications and relevant custom functionality.

## Need help with your Shopify shipping setup?

If you're struggling to configure shipping rules that reflect how your business actually operates, it may be worth having the existing setup reviewed before investing in another application.

I provide freelance Shopify development support for businesses and digital agencies, including custom functionality, delivery configuration, third-party integrations and technical troubleshooting.

Whether it's a relatively small configuration issue or something requiring a more involved technical solution, I'm happy to discuss the requirements.

[Explore my Shopify development services](/services/shopify-development/) or [get in touch to discuss your project](/#contact).
