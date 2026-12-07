# Keyideas Universal Filter & Search

Keyideas Universal Filter & Search helps WooCommerce store owners build product archive filters from the catalog data they already have. Use product categories, product attributes, taxonomy terms, WooCommerce fields, and selected custom meta fields to create storefront filtering without rebuilding your product structure.

## Summary

The plugin focuses on practical WooCommerce product filtering and search. It includes the setup wizard, data scanner, unlimited editable filter sets, AJAX filtering, normal URL-based fallback behavior, Smart Search live product search, built-in icon packs, and multiple filter control styles.

## Creating Filter Sets

Create a starter filter set through the Setup Wizard, or create filter sets yourself from Filter Sets. Edit filters, labels, display controls, status, and archive assignments for any saved set. Re-running the wizard updates its existing starter set. There is no limit on the number of filter sets.

## Requirements

- WordPress 6.5 or newer.
- PHP 7.4 or newer.
- WooCommerce, installed and active.

## Features

- Setup wizard for generating starter WooCommerce filter sets.
- Data scanner for reviewing product categories, attributes, terms, and available filter sources.
- Unlimited filter sets, created manually or through the Setup Wizard, all fully editable.
- Filters from product categories, product tags, attributes, price, stock, rating, and custom meta fields.
- Checkbox, radio, dropdown, range, non-linear range, sort, toggle, pills, icon, and stepper controls.
- AJAX product refresh with shareable filter URLs.
- Apply-button and instant-filtering behavior.
- Standard plugin pagination and infinite loading.
- Filter set assignment for all products or selected product categories.
- Built-in SVG icon packs for visual filter controls.
- Shortcode support for placing a filter set manually.
- Smart Search: unlimited live AJAX product search forms placed with the `[kufs_live_search]` shortcode.
- Search in product title, SKU, descriptions, categories, tags, attributes, and custom fields, with all-words, any-word, or exact-phrase matching.
- Search box layouts: full search bar, icon that opens a search bar, or full-screen overlay.

## Available In A Separate Premium Plugin

These tools are distributed outside WordPress.org and their code is not included in this plugin:

- AskAI storefront assistant.
- Custom icon pack upload, import, rename, delete, or download tools.

## Installation

1. Upload the plugin folder to `/wp-content/plugins/`, or install the plugin ZIP from **Plugins > Add New > Upload Plugin**.
2. Make sure WooCommerce is active, then activate **Keyideas Universal Filter & Search** in the WordPress admin.
3. Make sure your products have categories, attributes, terms, prices, or other fields you want to filter by.
4. Open **Keyideas Universal Filter & Search** in the admin menu.
5. Complete the setup wizard to generate a starter set, or create filter sets yourself from **Filter Sets**.
6. Optionally create a search form under **Smart Search** and place its `[kufs_live_search id="123"]` shortcode.

## Storefront Usage

Assigned filter sets render on WooCommerce shop, product category, product tag, and product taxonomy archive pages when the current archive matches the filter set assignment.

You can also place filters manually with a shortcode:

```text
[kufs_filter_set]
```

Use a specific active filter set ID when needed:

```text
[kufs_filter_set id="123"]
```

## External Services

This plugin does not connect to any external service. Filtering, scanning, search, and rendering run inside WordPress. It does not require a license key or an account, and it does not send product catalog data or contact details anywhere.

The plugin contains no public attribution display.

## Source and Build Tools

The shipped `assets/admin/js/admin.js`, `assets/frontend/js/frontend.js`, and `assets/frontend/js/live-search.js` are readable JavaScript source. Readable CSS is included beside each `.min.css` file. Install Node.js 18 or newer, run `npm install`, then `npm run build:assets` to regenerate CSS with the bundled `build-tools/build-assets.js` and pinned Tailwind CSS 3.4.19 dependency.

Shopify Draggable 1.2.1 includes its matching readable `index.js`, minified `index.min.js`, and MIT notice in `assets/vendor/shopify-draggable`. Upstream source: https://github.com/Shopify/draggable. Tailwind source: https://github.com/tailwindlabs/tailwindcss/tree/v3.4.19 (MIT).

## FAQ

### Does this plugin require WooCommerce?

Yes. WooCommerce must be installed and active, because the plugin filters WooCommerce products.

### How many filter sets can I create?

There is no limit. Create as many filter sets as you need from Filter Sets, or generate a starter set with the Setup Wizard. Every saved set can be edited, activated or deactivated, and assigned to product archives.

### What filter sources are supported?

The plugin can use WooCommerce product categories, product tags, global product attributes, taxonomy terms, price, stock, rating, and selected custom meta fields.

### Does AJAX filtering change the page URL?

The plugin uses normal `kufs_` query parameters so filtered views can be shared or reloaded. If JavaScript is unavailable, the filter form can still submit through a normal page load.

### Does the plugin change my WooCommerce catalog data?

The plugin primarily reads existing catalog data. The setup and scanner flows may offer to create missing attributes or terms, but only after an admin chooses that action.

### Can I upload my own icon packs?

This plugin includes built-in icon packs. Uploading, importing, renaming, deleting, or downloading custom icon packs is part of the separate premium plugin and is not included here.

## Changelog

### 0.2.5

- Fixed: filter and search requests now read only known fields, and every value is sanitized when it is read.
- Fixed: filter set, Setup Wizard and Data Scanner forms are sanitized field by field.
- Fixed: the WooCommerce sorting dropdown stays visible when the filter set has no sort filter, and AJAX filtering keeps the chosen order.
- Fixed: backslashes in filter values are kept.
- Fixed: product cards refreshed over AJAX keep the markup printed by the theme and other plugins.
- Fixed: password-protected products are left out of Smart Search.
- Fixed: the number of cached search results is limited.
- Fixed: admin screens no longer mention icon upload and import tools that are not part of this plugin.
- Improved: text shown by JavaScript can be translated.
- Changed: requires WordPress 6.5 or newer.

### 0.2.2

- Fixed: admin menu position. The plugin menu now appears after the WooCommerce menus instead of near the top of the admin menu.
- Fixed: output escaping. Filter forms, product loops, pagination, active filter chips, and icons are now escaped when they are printed.

### 0.2.1

- Added manual filter set creation with no limit on the number of sets.
- Added Smart Search: unlimited live product search forms with the `[kufs_live_search]` shortcode, search across title, SKU, descriptions, categories, tags, attributes, and custom fields, all-words, any-word, and exact-phrase matching, and bar, icon, and overlay layouts.
- Removed the optional contact form and support links. The plugin no longer connects to any external service.
- Removed usage limits and premium references from the plugin code and admin screens.

### 0.2.0

- Initial WordPress.org package.
- Added WooCommerce product archive filters built from existing catalog data.
- Added setup wizard, data scanner, editable starter filter sets, AJAX filtering, infinite loading, built-in icons, and shortcode rendering.
