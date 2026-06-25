/**
 * Shared utility functions for parsing and rendering Shopify section HTML.
 * Used across cart, cart-drawer, cart-notification, and bulk-add components.
 */

function parseSectionHTML(html) {
  return new DOMParser().parseFromString(html, 'text/html');
}

function getSectionInnerHTML(html, selector = '.shopify-section') {
  return parseSectionHTML(html).querySelector(selector).innerHTML;
}

function getSectionDOM(html, selector = '.shopify-section') {
  return parseSectionHTML(html).querySelector(selector);
}
