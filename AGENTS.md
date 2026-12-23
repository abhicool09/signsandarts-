# Product publishing

Include every new or changed product and each purchasable variant in Google Merchant. Run `npm run merchant` before committing and commit the XML and CSV together. Check IDs, prices, images and landing pages against the storefront. Keep existing Merchant IDs stable.

The build reads pixel-led/products.json, top-level product folders with variants.json (using ?style=ID), and new top-level pages with Product JSON-LD and one INR Offer. For other formats or multiple offers add explicit entries in scripts/generate-google-merchant-feed.js. Published admin products with images are added when the live XML is requested.
