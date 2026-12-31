---
title: "How I Built a Persistent Ecommerce Cart with Zustand and Next.js"
slug: "zustand-persistent-ecommerce-cart"
description: "How I built a persistent Next.js shopping cart using Zustand and localStorage, with GA4 ecommerce tracking and Django/PostgreSQL checkout validation."
date: "2026-12-31"
category: "Next.js & Ecommerce"
image: "/assets/zustand/shopping-cart.webp"
---

When I built [ArcadeStickLabs](https://arcadesticklabs.co.uk/), I wanted the shopping cart to feel like part of the storefront rather than a separate page that only worked after someone signed in.

Customers needed to be able to add arcade parts, browse other products, change quantities and come back to their selections after refreshing the page. The store also has colour variants and configurable bundles, so a cart line couldn't always be identified by a product ID alone.

I used **Zustand** to manage the cart state in **Next.js**, with its `persist` middleware storing selected items in the browser's `localStorage`. The backend uses **Django and PostgreSQL** to validate the cart at checkout, so the frontend state is there for convenience, not as a trusted record of what a customer can buy. Here's how the implementation works, where it gets more interesting than a basic cart tutorial, and what I'd improve as the store grows.

## The problem: cart state across the storefront

In a typical ecommerce journey, a customer might add a joystick from the product listing, open a product detail page, then navigate to the cart or checkout. The cart badge, product quantities and subtotal all need to reflect the same selections.

![ArcadeStickLabs product catalogue showing arcade parts that can be added to the cart](/assets/zustand/product-catalogue.webp)

*The shop catalogue is one of several places where customers interact with the same cart.*

Keeping the cart inside the product page's local React state wouldn't work well: navigating elsewhere would leave different parts of the application with different views of the basket. I wanted a small shared store that components could read and update without passing cart data through several layers of props.

Zustand suited that requirement. It let me keep cart actions and state together, then use the same hook from product listings, product detail pages and the cart itself.

## Defining the store with Zustand

The core store lives in `useCart.ts`. It tracks the items in the cart and exposes actions for adding, removing and updating them, alongside helpers to calculate totals.

Here's a shortened version of the shape of the store:

```typescript
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: number, colour?: string | null) => void;
  updateQuantity: (
    id: number,
    colour: string | null,
    quantity: number
  ) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  getTotalItems: () => number;
}
```

`CartItem` is my application's item type, rather than a type supplied by Zustand. The implementation also includes delivery selection, item-count helpers, toast notifications and GA4 ecommerce tracking.

A benefit of putting these operations in one place is that the cart page doesn't have to reproduce the logic for removing a product or changing quantities. It calls the store's actions and renders the updated result.

## Making cart items survive a page refresh

The persistence requirement is handled by Zustand's `persist` middleware. The important part of my configuration is quite small:

```typescript
export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      // Cart actions and computed helpers are defined here.
    }),
    {
      name: "cart-storage",
      partialize: (state) => ({ items: state.items }),
    }
  )
);
```

*The excerpt is shortened to highlight the persistence configuration; it isn't the complete store implementation.*

The `name` option defines the `localStorage` key. In this case, the key is `cart-storage`.

The `partialize` option is equally useful: **only the `items` array is persisted**. The store also has a delivery preference with a default of `standard`, but that setting isn't included in the saved data. It therefore returns to its default when the store is restored. That behaviour should be intentional, rather than an accidental side effect of which fields are persisted.

![Chrome DevTools showing persisted cart-storage items in localStorage alongside the checkout page](/assets/zustand/cart-localstorage.webp)

*Inspecting `cart-storage` in Chrome DevTools shows the serialised cart state, including the product and its quantity.*

The practical test is straightforward: add something to the cart, refresh the page and check that the selection is restored. Storage inspection confirms what was saved; testing after a refresh confirms that the application restores and displays it correctly.

This approach is particularly convenient for guest shoppers. It **doesn't** sync carts across devices, browsers or cleared storage, and it isn't a replacement for a server-side cart when those features are required.

## Adding products without losing their variants

Arcade parts aren't always one-size-fits-all. A product may come in several colours, and a custom bundle can contain a selection of different options. Treating every matching product ID as the same cart line could merge selections that a customer intended to keep separate.

My `addItem` action checks for an existing matching entry before creating a new one. For ordinary products, it compares the product ID and colour. For bundles, it compares their selected option values:

```typescript
const existingItem = items.find((i) => {
  if (i.id !== item.id) return false;

  if (item.type === "product") {
    return i.colour === item.colour;
  }

  if (item.type === "bundle") {
    return (
      JSON.stringify(i.option_values) ===
      JSON.stringify(item.option_values)
    );
  }

  return false;
});

if (existingItem) {
  const updatedItems = items.map((i) =>
    i === existingItem
      ? { ...i, quantity: i.quantity + item.quantity }
      : i
  );
  set({ items: updatedItems });
} else {
  set({ items: [...items, item] });
}
```

![ArcadeStickLabs product detail page with quantity selection and add-to-basket button](/assets/zustand/product-add-to-cart.webp)

*The product page updates the same store that the cart page reads.*

This is a useful first implementation, but it has an important limitation. The current `removeItem` and `updateQuantity` methods identify entries using **ID and colour**, rather than the bundle's `option_values`. That can cause problems if the cart contains two configurations of the same bundle.

I'd move towards a **single stable cart-line key** used consistently for adding, updating and removing items. For bundles, the key would need to be built from a canonical representation of their selected options; relying on `JSON.stringify` alone assumes a consistent property order. I'd also include the item type in the identity to avoid accidental matches between different item types.

It's the sort of detail that becomes important as soon as a storefront supports more than simple products.

## Calculating totals and the free-shipping threshold

The cart page reads the shared state and calculates the subtotal using the store's `getTotalPrice` helper:

```typescript
getTotalPrice: () =>
  get().items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  ),
```

I use that subtotal to calculate how close a customer is to ArcadeStickLabs' **£45 free UK shipping threshold**:

```typescript
const FREE_SHIPPING_THRESHOLD = 45;

const subtotal = getTotalPrice();
const remaining = FREE_SHIPPING_THRESHOLD - subtotal;
const progress = Math.min(
  (subtotal / FREE_SHIPPING_THRESHOLD) * 100,
  100
);
```

When the threshold is reached, the message changes to confirm that free shipping has been unlocked. Otherwise, the page displays the amount remaining and a progress bar. Because both values are derived from the cart, changing an item's quantity updates them without a separate request.

![ArcadeStickLabs shopping cart showing two products, subtotal and free shipping confirmation](/assets/zustand/shopping-cart.webp)

*The cart interface derives its displayed subtotal and free-shipping message from the current Zustand state.*

The same store also powers actions such as clearing the cart, removing an item and updating its quantity. The cart page remains mainly concerned with presentation and interaction, while the store owns the underlying state changes.

## Tracking cart interactions with GA4

I also wanted to understand how shoppers interact with the cart, not just how many people reach checkout. The cart now sends GA4 ecommerce events through my existing `gaEvent()` helper whenever items are added, removed or their quantities change.

A subtle issue with cart tracking is that a **quantity change is not the same as the final quantity**. If a customer changes an item from one to three, the action adds two units. If they go from three back to two, the action removes one. Sending the final quantity for both would overstate activity.

I updated the store to calculate the difference and emit an event that represents the actual action:

```typescript
const delta = quantity - current.quantity;
if (delta === 0) return;

// Update the matching cart line.
set({
  items: get().items.map((i) =>
    i.id === id && (i.colour || "") === normalizedColour
      ? { ...i, quantity }
      : i
  ),
});

trackCartChange(
  delta > 0 ? "add_to_cart" : "remove_from_cart",
  current,
  Math.abs(delta)
);
```

*This excerpt follows the current quantity-update logic. The configured-bundle line identity still needs tightening separately.*

I use one helper to construct consistent ecommerce payloads for additions and removals:

```typescript
const trackCartChange = (
  event: "add_to_cart" | "remove_from_cart",
  item: CartItem,
  quantity: number,
  article?: string | null
) => {
  if (quantity <= 0) return;

  gaEvent(event, {
    currency: "GBP",
    value: Math.round(item.price * quantity * 100) / 100,
    items: [{
      item_id: String(item.id),
      item_name: item.title,
      item_variant:
        item.type === "product"
          ? item.colour || "default"
          : "bundle",
      price: item.price,
      quantity,
      ...(article
        ? { item_list_id: article, item_list_name: article }
        : {}),
    }],
  });
};
```

The `addItem` action calls this helper **whether the product is being added for the first time or its existing cart quantity is increasing**. Removing a line reports the quantity removed, and clearing the whole cart reports the removed items together in a `remove_from_cart` event.

I also carry a `last_article` value from session storage into the add-to-cart event when it exists. This lets me associate an add-to-cart interaction with the content a shopper was viewing, although interpreting that attribution properly still depends on the wider analytics setup.

At checkout, both desktop and mobile buttons use the same handler to send `begin_checkout` with the complete list of products, quantities and cart subtotal before navigating to `/checkout`.

This is a code-level improvement to the event payloads, not a claim that every event has been verified in the live GA4 property. Checking the browser requests and GA4 DebugView is still important, especially when consent settings or analytics scripts can suppress events.

## Carrying the selection into checkout

The cart persists while the customer navigates to the checkout page, where the selected items can be displayed in the order summary.

![ArcadeStickLabs checkout showing the billing form and order summary](/assets/zustand/checkout-summary.webp)

*The checkout displays the customer's selections; the Django backend separately validates the cart rather than trusting browser-stored values.*

## Validating the cart with Django and PostgreSQL

The browser-based cart is only one part of the architecture. **ArcadeStickLabs also validates the cart on the backend using Django and PostgreSQL.** That separation matters because `localStorage` is controlled by the customer, and a persisted price or product configuration can be edited or become outdated.

Zustand stores details such as product IDs, prices, quantities and selected options so the frontend can immediately display the basket. But a displayed subtotal is **not** the same as a server-validated amount payable. At checkout, the cart is subject to backend validation, with the database-backed application acting as the trusted side of that boundary.

The design principle is that product and configuration identifiers from the client are *requests*, not proof that an item is available or that its price is correct. A robust checkout validator should independently confirm applicable product and variant data, current prices, quantities, discounts and stock before accepting an order or calculating the payment amount.

I haven't included a Django view or serializer here because this article focuses on the Zustand frontend, and the backend implementation isn't shown in these code examples. The important architectural point is that **persistence improves the shopping experience; Django-side validation protects checkout integrity**.

## A few implementation details I'd tighten up

Building the cart was a practical exercise in choosing where state should live, but there are areas I'd revisit rather than treat the implementation as finished.

**Hydration in Next.js.** Browser storage isn't available to the server when it renders the initial HTML. A persisted cart can therefore introduce a mismatch between the server's empty initial state and the client's restored items. A hydration-aware render — for example, waiting until persistence rehydration has completed before displaying storage-dependent cart content — is worth introducing and testing.

**Cart-line consistency.** As discussed above, bundle-aware identity needs to apply across every cart operation, not only `addItem`. React list keys should also distinguish differently coloured products and different bundle configurations.

**Analytics verification.** The cart event logic now distinguishes additions from removals and sends `begin_checkout` from either checkout button. The next step is verifying the data end to end in GA4 and ensuring item metadata stays consistent for configured bundles.

**Backend validation as a separate responsibility.** The Django/PostgreSQL backend already validates the cart. As the catalogue grows, it's important to keep those checks aligned with configurable bundles, price changes and other checkout rules; the frontend must not become the authority for order totals.

These aren't reasons to avoid Zustand. They're reminders that **state management, persistence, analytics and checkout integrity are different responsibilities**, even when they all touch the shopping cart.

## Was Zustand the right choice?

For this storefront, yes. The store is small enough to understand, actions are straightforward to call from different components, and `persist` handles the browser-storage piece without me writing a separate storage synchronisation layer.

It was also useful to keep the cart implementation independent of the visual layout. I can change the product cards or cart page without having to redesign the way selections are stored.

I wouldn't automatically use the same pattern for every ecommerce build. If I needed account-based carts, cross-device synchronisation or more complex server-side promotional rules, the Django backend would likely need to take on additional cart responsibilities. Zustand can still manage responsive frontend interactions, but it doesn't need to be the authority for checkout.

The main lesson from this build is that **the customer-facing cart and the validated checkout are two different concerns**. Zustand keeps shopping responsive and persistent; the Django/PostgreSQL backend provides the validation boundary. Getting the identity of complex cart lines right remains an area to improve.

If you're working on a custom Next.js storefront, Shopify integration or ecommerce feature that needs more than an off-the-shelf implementation, [get in touch](https://hamzamohammed.com/#contact). I'm available for direct projects and agency development support.
