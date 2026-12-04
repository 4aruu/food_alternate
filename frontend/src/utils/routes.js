// Addresses of the app's pages that carry an id, so links to them can be
// shared, bookmarked and refreshed.

export const DISH_ROUTE = '/dish/:id';

/** Path of a dish page. Throws on anything but a positive integer id. */
export function dishPath(id) {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error(`Invalid dish id: ${String(id)}`);
  }
  return `/dish/${id}`;
}

/**
 * Parse the :id segment of a dish address. Returns a positive integer, or
 * null for anything else ("12abc", "0", "-3", "1.5", "", a 16-digit number).
 */
export function parseDishId(segment) {
  if (typeof segment !== 'string' || !/^[1-9]\d{0,8}$/.test(segment)) return null;
  return Number(segment);
}
