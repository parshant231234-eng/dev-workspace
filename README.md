# VastraKart.in — Apparel & Fashion Marketplace

Multi-page Indian e-commerce clothing storefront and Seller Studio built with Node.js 22 and zero external dependencies.

## Pages Included

- **Home (`/`):** Hero collection banner, department quadrant cards, 35%+ wardrobe deals, and bestsellers
- **Shop & Search (`/shop`):** Faceted filtering by department (Men, Women, Kids, Ethnic, Activewear, Footwear, Accessories), size, ₹ price range, customer rating, deals, and sorting
- **Product Details (`/product?id=...`):** Studio imagery, color & size selectors, interactive size chart modal, PIN delivery estimator, buy box, specs, and live customer reviews
- **Shopping Bag (`/cart`):** Quantity controls, wishlist transfer, free delivery threshold (₹999+), and promo codes (`VASTRA10`, `FIRST200`)
- **Checkout (`/checkout`):** Indian address & 6-digit PIN validation, UPI / Card / COD payment options, and order confirmation receipt
- **Orders & Tracking (`/orders`):** Order history with live status stepper
- **Wishlist (`/wishlist`) & Account (`/account`):** Saved items and default delivery profile
- **Seller Studio (`/sell`):** List any new clothing item with custom photo upload or studio presets, and manage live inventory & pricing

## Run & Test

```bash
node src/server.js
node --test tests/*.test.js
```
