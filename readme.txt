=== Keyideas Universal Filter & Search ===
Contributors: keyideas
Tags: woocommerce, product filter, ajax filter, product search, live search
Requires at least: 6.5
Tested up to: 7.1
Requires PHP: 7.4
Requires Plugins: woocommerce
Stable tag: 0.2.5
License: GPLv3 or later
License URI: https://www.gnu.org/licenses/gpl-3.0.html

WooCommerce product filters and live product search, built from your existing categories, attributes, prices, stock, ratings and custom fields.

== Description ==

**Keyideas Universal Filter & Search** helps shoppers find the right product faster. It builds product filters from the catalog you already have, and adds a fast live search box to any page.

You do not need to rebuild your store. The plugin reads your WooCommerce categories, tags, attributes, prices, stock, ratings and custom fields, and turns them into filters your shoppers can use right away.

Everything runs inside your own WordPress site. The plugin does not send your catalog or your shoppers' data to any outside service. The free version has no limits, no license key and no trial period.

= Free features: Product filters =

* **Setup Wizard** with 7 store presets that scans your catalog and builds a starter filter set.
* **Data Scanner** that shows the categories, attributes and terms your catalog has.
* **Unlimited filter sets**, created with the wizard or by hand, all fully editable.
* **Filter by** category, tag, attribute, price, stock status, rating and custom fields.
* **12 display styles:** checkbox, radio, dropdown, price slider, non-linear slider, toggle, pills, icon circles, icon labels, icon pills, stepper and sort.
* **AJAX filtering** without page reloads. Every filtered page keeps a shareable URL.
* **Instant apply** or an **Apply button**, pagination or infinite loading, and active filter chips.
* **Show filters where you want:** the shop page, chosen product categories, or any page with a shortcode.
* **Built-in SVG icon packs** for apparel, beauty, rings, electronics, food, health, home, metals and shoes.

= Free features: Smart Search =

* **Unlimited search forms**, each with its own settings and shortcode.
* **Live results dropdown** with image, price and highlighted words, up to 20 products.
* **Searches** product title and short description, with all words, any word or exact phrase matching.
* **Three layouts:** search bar, search icon or full-screen overlay.
* **Recent searches**, saved only in the shopper's own browser.
* **Results page** on the shop page, where your filters keep working, or on the WooCommerce search page.
* **Replace your theme's search box** in one click.
* **Fast and light:** result cache, scripts load only where needed, and search pages are marked noindex.

= Pro features =

A separate premium plugin, sold outside WordPress.org, adds more tools. It is not included in this plugin. [Learn more about the Pro version](https://apps.keyideasinfotech.com/pages/universal-filter-search).

* **Filters:** color and image swatches with size control, discount filter, New arrivals, Best sellers and Featured filters, a search box inside the filters, collapsed groups with Show more, one placement for all filters, a floating Filters button on phones, and custom icon packs.
* **Search:** SKU, description, category, tag, attribute and custom field search, typo tolerance with "Did you mean", synonyms, stop words, pin, hide and redirect rules, product boosts, trending searches, Add to cart in results, and a search index for large catalogs.
* **Analytics:** most used filters and searches, and the searches and filter choices that found nothing.
* **AskAI:** a storefront assistant that turns a shopper's question into matching filters. Uses a monthly message allowance.

= Theme compatibility =

The plugin uses standard WooCommerce templates and hooks. On classic themes products update with AJAX. On block themes it works with the Product Collection and Product Catalog blocks, and the page reloads when a filter changes. Page builders can use the shortcodes.

Tested with: Storefront, Astra, Kadence, OceanWP, GeneratePress, Neve, Hello Elementor, Go, Hestia, Colibri WP, Kubio, Zakra and Twenty Twenty-Five (block theme).

= Shortcodes =

* `[kufs_filter_set]` shows the filter set assigned to the current page.
* `[kufs_filter_set id="123"]` shows a specific filter set.
* `[kufs_live_search id="123"]` shows a specific search form.

= Useful links =

* [Documentation and video tutorials](https://apps.keyideasinfotech.com/pages/universal-filter-search)
* [Live demo](https://wp-store.apps.keyideasglobal.com/product-category/engagement-rings/)
* [Support](https://www.keyideasinfotech.com/contact-us/)

== Installation ==

1. Go to **Plugins > Add New Plugin**, search for **Keyideas Universal Filter & Search**, then click **Install Now** and **Activate**. Or upload the plugin ZIP under **Plugins > Add New Plugin > Upload Plugin**.
2. Make sure WooCommerce is installed and active.
3. Open **Keyideas Universal Filter & Search > Setup Wizard** and finish the wizard, or create a filter set yourself under **Filter Sets**.
4. Assign the filter set to the shop page or to product categories, or place its shortcode on any page.
5. To add a search box, create a form under **Smart Search** and place its shortcode, or turn on "Replace theme search".

== Frequently Asked Questions ==

= Does this plugin need WooCommerce? =

Yes. WooCommerce must be installed and active.

= Is the free version limited? =

No. There is no limit on products, filter sets, search forms or searches, and no license key or trial period.

= Where do the filters appear? =

On the shop page or the product categories you assign the filter set to, or on any page with the `[kufs_filter_set]` shortcode.

= Does it work with my theme? =

It works with most WooCommerce themes, classic and block. If something does not look right, please [contact support](https://www.keyideasinfotech.com/contact-us/) with your theme name.

= Does the plugin send data to an external service? =

No. Scanning, filtering and searching run inside your WordPress site. Recent searches are stored only in the shopper's own browser.

== Screenshots ==

1. Setup Wizard: the store data found and the industry presets.
2. Data Scanner: the categories, attributes and terms found in your catalog.
3. Filter Sets list: create, edit and assign as many filter sets as you need.
4. Filter set editor: add filters, choose a display style and drag to reorder.
5. Filter set settings: name, status, Apply button, pagination and where the filters show.
6. Icon Packs: built-in SVG icons for filter items.
7. Smart Search forms list: each form has its own shortcode.
8. Search form settings: layout and what the live results show.
9. Live search dropdown on the store, with product images, prices and highlighted matches.

== Source code and build tools ==

assets/admin/js/admin.js, assets/frontend/js/frontend.js and assets/frontend/js/live-search.js are readable sources. Readable CSS sits beside each .min.css file. To rebuild the CSS, install Node.js 18 or newer, run npm install, then npm run build:assets (build-tools/build-assets.js, Tailwind CSS 3.4.19, no CDN).

Third-party code (MIT):
* Shopify Draggable 1.2.1, with its readable index.js and LICENSE.md: https://github.com/Shopify/draggable
* Tailwind CSS 3.4.19, build time only: https://github.com/tailwindlabs/tailwindcss/tree/v3.4.19

== Changelog ==

= 0.2.5 =
* Fixed: filter and search requests now read only known fields, and every value is sanitized when it is read.
* Fixed: filter set, Setup Wizard and Data Scanner forms are sanitized field by field.
* Fixed: the WooCommerce sorting dropdown stays visible when the filter set has no sort filter, and AJAX filtering keeps the chosen order.
* Fixed: backslashes in filter values are kept.
* Fixed: product cards refreshed over AJAX keep the markup printed by the theme and other plugins.
* Fixed: password-protected products are left out of Smart Search.
* Fixed: the number of cached search results is limited.
* Fixed: admin screens no longer mention icon upload and import tools that are not part of this plugin.
* Improved: text shown by JavaScript can be translated.
* Changed: requires WordPress 6.5 or newer.

= 0.2.4 =
* Fixed: the WooCommerce sorting dropdown now stays visible when the active filter set has no sort filter, and AJAX filtering keeps the chosen order.
* Fixed: filter values from AJAX requests are no longer copied into the page request, so backslashes in values are kept.
* Fixed: password-protected products are left out of Smart Search.
* Fixed: product cards refreshed over AJAX keep all markup printed by the theme and other plugins.
* Fixed: the number of cached search results is limited.
* Fixed: admin screens no longer describe icon upload and import tools that are not part of this plugin.
* Improved: text shown by JavaScript can be translated.

= 0.2.3 =
* Fixed: the WooCommerce "Default sorting" dropdown was hidden on every shop page as soon as the plugin was activated. It is now hidden only on shop and category pages that have an active filter set, for both classic and block themes.

= 0.2.2 =
* Fixed: admin menu position. The plugin menu now appears after the WooCommerce menus instead of near the top of the admin menu.
* Fixed: output escaping. Filter forms, product loops, pagination, active filter chips, and icons are now escaped when they are printed.


= 0.2.1 =
* Added: unlimited filter sets and Smart Search live product search with the [kufs_live_search] shortcode.
* Added: product title and short description search, with all-words, any-word and exact-phrase matching, and three search box layouts.
* Removed: the optional contact form. The plugin no longer connects to any external service.

= 0.2.0 =
* Initial release: Setup Wizard, editable filter sets, AJAX filtering, custom field filters, infinite loading and built-in icon packs.

== Upgrade Notice ==

= 0.2.5 =
Security and reliability fixes for filter requests, search and admin forms. Requires WordPress 6.5 or newer.

= 0.2.2 =
Stricter escaping of front-end output.
