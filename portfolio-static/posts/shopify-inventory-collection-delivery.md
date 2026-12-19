---
title: "How to Manage Shopify Inventory for Collection and Delivery in 2027"
description: "Learn how to manage separate collection and delivery stock in Shopify using inventory locations, order routing and Zapiet, and prepare for Shopify's 2027 fulfilment changes."
date: "2026-12-19"
slug: "shopify-inventory-collection-delivery"
category: "Shopify Development"
---

Something I've come across when working with Shopify stores is that managing stock becomes a little more complicated when a business offers both collection and delivery.

It's not necessarily a problem with how much stock the business has. It's how that stock is made available to customers depending on how they intend to receive their order.

A product might be available for collection but sold out for delivery. Another might be delivery-only. The business may also want to adjust these allocations regularly without having to change its entire store configuration.

With Shopify expanding its fulfilment capabilities ahead of 2027, I think it's a good time to look at how businesses can manage these requirements and what they should consider before making changes to their existing setup.

## Why separate stock for collection and delivery?

Let's say a retailer has 100 units of a product. It wants to reserve 40 for customers collecting from its shop and 60 for delivery orders.

| Fulfilment method | Available stock |
| --- | ---: |
| Collection | 40 |
| Delivery | 60 |
| Total | 100 |

If everything is managed as one pool of inventory, a large delivery order could use stock the business intended to reserve for collection.

On the other hand, if only the delivery allocation has sold out, the product shouldn't necessarily be marked as unavailable for collection.

There are businesses where sharing inventory makes perfect sense. I'd only recommend separating stock when there is a genuine operational reason to do so. Otherwise you're introducing another set of inventory figures that someone has to maintain.

## How Shopify inventory locations work

Shopify allows merchants to track inventory by location. A location can represent a shop, warehouse or another place where products are stocked or fulfilled.

For a merchant with multiple locations, stock is tracked at the variant level for each location. This means the same product can have different available quantities across the business without necessarily creating another product listing.

You can manage locations under **Settings > Locations** and review quantities through the inventory section of the Shopify admin.

See Shopify's [guide to locations](https://help.shopify.com/en/manual/inventory-and-locations/locations/) and [location setup documentation](https://help.shopify.com/en/manual/inventory-and-locations/locations/setup).

For the example above, the merchant could investigate using separate fulfilment locations to represent its collection and delivery stock. However, creating two locations doesn't automatically ensure that customers can only purchase from the correct allocation.

You'll need to consider the delivery methods enabled at each location, how orders are routed and what any connected applications do with that inventory.

## What role does order routing play?

This is where I think some Shopify inventory problems become unnecessarily confusing.

There's a difference between whether a product is in stock, whether a customer is eligible for a particular delivery method and which location actually fulfils the order.

Shopify uses order routing to determine fulfilment locations based on inventory and configured priorities. Depending on those rules, an order might be fulfilled from a different location than expected or divided between locations.

That might be perfectly reasonable for a business shipping from several warehouses. It could be less desirable for a retailer that deliberately reserves stock for collection.

Before changing routing priorities, establish whether stock should be transferable between allocations. If delivery stock runs out, should the next delivery order be rejected, or is the business happy to use collection stock instead?

The answer changes how I'd approach the implementation.

Shopify explains the available options in its [order routing documentation](https://help.shopify.com/en/manual/fulfillment/setup/order-routing) and [guide to fulfilment by location](https://help.shopify.com/en/manual/inventory-and-locations/locations/fulfillment).

## Should collection and delivery be separate products?

One approach is to create separate product listings for collection and delivery. Another is to use the same product with separate stock locations.

There isn't one answer that applies to every store.

| Approach | When it might make sense | What to consider |
| --- | --- | --- |
| Separate locations | The same product has distinct stock allocations | Delivery eligibility and routing must be configured correctly |
| Separate products | The delivery and collection offerings are genuinely different | Duplicate product information and additional stock management |
| Shared inventory | All customers can purchase from the same stock pool | One fulfilment method may consume stock intended for another |

I generally prefer not to create duplicate products solely to work around an inventory configuration issue. It can make reporting, product maintenance and the customer experience more complicated than they need to be.

Separate products may still be reasonable if the offerings differ in price, quantity or other meaningful ways. Whichever approach you take, don't count the same physical stock twice.

## Managing collection and delivery availability with Zapiet

Zapiet is an application that businesses often use when they require more control over collection and delivery dates, time slots and geographical restrictions.

One thing worth checking when using Zapiet is how its locations relate to the inventory locations in Shopify.

A location appearing in the delivery or collection widget doesn't necessarily mean the products in the basket are actually available there. Zapiet's Shopify inventory integration can connect the two systems so that availability is considered when presenting fulfilment options.

According to [Zapiet's inventory integration documentation](https://support.zapiet.com/en/articles/6279799-shopify-inventory-integration), this feature requires its Professional plan or higher. Delivery stock checking also needs to be enabled if you want the integration to cover delivery as well as collection.

There's a separate distinction between product eligibility and stock availability. A merchant may want a product to be excluded from delivery altogether, even when plenty of it is in stock.

Zapiet provides separate settings for [pickup product availability](https://support.zapiet.com/en/articles/7228524-pickup-product-availability) and [delivery product availability](https://support.zapiet.com/en/articles/7228527-delivery-product-availability).

I'd recommend checking compatibility before relying on these features for a more complicated setup. The inventory integration has limitations around orders fulfilled from multiple locations, and it does not eliminate every possible overselling scenario.

## What happens when stock quantities change regularly?

Not every retailer has a predictable amount of stock available each week.

The important thing is establishing how staff will allocate stock between collection and delivery and how often those figures need updating.

For instance, if the retailer in our example receives another 30 units, someone needs to decide how many will be allocated to each fulfilment method. That decision shouldn't necessarily require a developer.

I'd aim to keep routine stock updates in the Shopify admin wherever possible, with the relevant delivery application handling the customer-facing restrictions and scheduling.

If the business expects allocations to move automatically between locations or rely on data from an external stock system, that's a different requirement. It may warrant automation, but I'd establish how staff currently manage inventory before building anything.

## What's changing with Shopify fulfilment in 2027?

Shopify is introducing the ability for customers to choose shipping for some products and in-store pickup for others within the same purchase.

Previously, customers could need separate orders to use those different fulfilment methods. Under the new approach, a mixed order can have separate fulfilments recorded against it.

As of 19 December 2026, Shopify's published roadmap describes the following rollout:

- Plus and Enterprise merchants can currently opt in through Feature Test Drives.
- From January 2027, eligible new stores are expected to gain access.
- Existing eligible stores are expected to be enabled progressively from April, with rollout targeted for completion by 1 July 2027.

You can read the [official Shopify fulfilment roadmap](https://www.shopify.com/uk/enterprise/blog/shopify-fulfillment-2027) and the [original feature announcement](https://changelog.shopify.com/posts/ship-and-pickup-in-one-order).

This is an interesting development for merchants with products that can be collected or shipped. However, it isn't the same as combining local delivery and collection in every possible configuration. Nor does it automatically solve the problem of reserving inventory by fulfilment method.

If your store uses a delivery application or custom order processing logic, I'd recommend checking that it supports mixed fulfilments before enabling the feature. A checkout improvement can create problems further down the line if the existing systems assume every order uses a single delivery method.

## Testing the setup before it goes live

A successful test order doesn't necessarily mean that the inventory logic is correct.

I'd test the following scenarios using an existing or representative product:

| Test scenario | Expected behaviour to verify |
| --- | --- |
| Collection stock is available, delivery stock is exhausted | Collection remains available |
| Delivery stock is available, collection stock is exhausted | Delivery remains available |
| Both allocations are exhausted | Neither is offered, unless backorders are intentionally supported |
| A basket contains products with different eligibility rules | Only valid fulfilment choices are offered |
| A collection or delivery order is completed | Inventory is deducted from the intended location |
| An order is cancelled or refunded | Stock handling matches the business's restocking policy |

These expectations assume the retailer wants strict separation of its stock pools. Businesses allowing transfers or shared inventory will need different test cases.

I'd also check the behaviour when customers change their selection, use accelerated checkout or select a delivery slot that has reached capacity.

## Do you need custom development for this?

Not necessarily. A retailer may be able to achieve what it needs through Shopify's existing location settings and a properly configured delivery application.

I wouldn't start by building a bespoke integration simply because the initial configuration isn't working. I'd first establish where the restriction needs to be applied and whether the existing platforms can enforce it.

Custom development becomes worth considering when the requirements can't be met through standard configuration, particularly if the business needs to synchronise external stock data, automate allocation rules or provide a more tailored customer experience.

I've covered the wider delivery configuration questions in my guide to [complex Shopify shipping rules](/blog/custom-shopify-shipping-rules.html).

If you're trying to manage separate inventory for collection and delivery, or you're unsure how your existing setup will behave with Shopify's upcoming fulfilment changes, feel free to [get in touch](/#contact). I'm happy to discuss the requirements before recommending a particular approach.
