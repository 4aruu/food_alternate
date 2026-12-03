// Categories featured on the home page, with the icon shown on their links.
// These are categories the seeded catalogue fills well; Explore builds its
// own category list from whatever the server returns.
export const CATEGORIES = Object.freeze([
  Object.freeze({ key: 'Breakfast', icon: 'Coffee' }),
  Object.freeze({ key: 'Main Course', icon: 'UtensilsCrossed' }),
  Object.freeze({ key: 'Side Dish', icon: 'Salad' }),
  Object.freeze({ key: 'Seafood', icon: 'Fish' }),
  Object.freeze({ key: 'Snack', icon: 'Cookie' }),
  Object.freeze({ key: 'Dessert', icon: 'CakeSlice' }),
]);

export const CATEGORY_KEYS = Object.freeze(CATEGORIES.map((c) => c.key));
