# Ashomeri | Office Supplies and Stationery

A cozy pixel-style online store for office supplies, stationery, and art materials, with a B2B bulk-quote option. Pick a tool from the pen holder, browse products, add them to your cart, check out, or request a bulk quote.

**Live Site:** https://arriettyred-wq.github.io/Ashomeri-E-commerce--FINAL1/

## Features

### Shopping
- 6 categories (Pens, Markers, Pencils, Tools, Paper, and Art Materials) with 36 products.
- Tap a tool in the pen holder or use the arrows/swipe to move between categories.
- Search, filters, and sorting (price, availability, newest, and name).
- Product options (color, size, and grade), stock labels, and low-stock warnings.
- Bulk discounts: 8% off for 10+ and 15% off for 50+ of one item.

### Cart and Checkout
- Cart saved in the browser; guest cart merges when you sign in.
- Two-step checkout: delivery details, then review and pay.
- Delivery choices: Standard, Express, and Store Pickup.
- Free standard shipping for orders of ₱2,000 and above.
- Payment choices: Cash on Delivery, GCash, and Credit/Debit Card.
- Shipping is chosen from lists only: Country, City, and Specific Place (Japan, South Korea, Paris/France, and Philippines).
- Printable receipt, optional company name, and TIN for business orders.

### Accounts and Admin
- Sign up and sign in with salted and hashed passwords.
- The first account created becomes the store owner (admin).
- Admin can add, edit, and delete products, update order status, and read bulk quote requests.

### Scene Extras
- Window scenery with trees, bushes, and drifting clouds.
- A tappable lamp that turns the room light on and off.
- A little pixel cat that walks around the table.

### Accessibility and Devices
- Works on phones, tablets, and laptops.
- Keyboard-friendly navigation.
- Readable contrast.
- Reduced-motion support.

## Files

index.html - The page structure.

ashomeridesign.css - All the styling.

ashomerijava.js - The shop logic (products, cart, checkout, accounts, and admin).

images/ - Product photos and logo.png.

README.md - This file.

All three main files must stay together. Product photos are named after the product, for example: images/ballpoint-pen.jpg.

## How to Run

### On GitHub Pages
1. Upload all the files and keep the images folder.
2. Go to Settings, then Pages.
3. Under Branch, choose main and / (root), then click Save.
4. Open the link GitHub provides after a minute or two.

### On Your Computer
Open index.html in any modern browser. No installation or server is needed.

## How to Customize

Store name, currency, and free-shipping amount: At the top of ashomerijava.js.

Products, prices, and stock: The C list in ashomerijava.js or the admin screen.

Shipping countries, cities, and places: The PLACES list in ashomerijava.js.

Delivery fees and payment methods: The DELIVERY and PAYMENT lists in ashomerijava.js.

Colors and sky: The SKY and BTN lists, and the CSS.

Logo: Replace images/logo.png.

## Important Notes

- This is a front-end demo. There is no real server. Accounts, carts, orders, and quotes are saved in each visitor's browser using localStorage, so they are not shared between devices.
- No real payments are processed. Do not enter real card numbers.
- Clearing browser data will also clear the accounts and orders.
- To make it a real store, the API section in ashomerijava.js is written so it can be moved to a real backend without changing the screens.

## Built With

HTML, CSS, and plain JavaScript.

Fonts: Pixelify Sans and Poppins (Google Fonts).

Made by Ashomeri.
