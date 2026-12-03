# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Malayalis, in Kerala and living abroad, who grew up eating Kerala food and now have a food allergy, a diet or a health-related nutritional requirement to work around. They know the dishes by name and want to keep eating within their own food culture.

## Product Purpose

Pakaram helps them discover what else they could eat in place of a dish they know: other dishes from the same food group. It is a discovery tool, not a calorie tracker, recipe generator or meal planner. Success is a user finding a familiar alternative they trust, with every gap in the data stated plainly.

## Positioning

Pakaram is honest about what it does not know. Allergen eligibility is a hard gate that fails closed: a dish whose allergen status is unknown is never shown as safe, and when nothing can be verified the user sees nothing rather than a guess. The catalogue is the user's own cuisine, not a generic Western food database.

## Operating Context

- Users browse a catalogue of about 230 dishes (mostly Kerala, some pan-Indian and global), filter by meal and nutrient, open a dish, and see alternatives from the same food group.
- Users can set allergens to avoid for the session; the profile is not stored.
- Users can compare two or three dishes side by side.
- Used on phones as much as on desktop, often while deciding what to cook, order or ask for.

## Capabilities and Constraints

- Allergen data today is keyword-derived only; no dish has verified ingredient-level absence, so any allergen restriction currently yields "no verified alternatives". This is correct behaviour, not a bug to hide.
- Never treat missing allergen or nutrition data as safe. Never say or imply a dish is allergen-free or safe for the user.
- Nutrition values come from differing source portions and must not be presented as equivalent amounts.
- Not medical advice; not validated for any medical condition.
- Cultural relevance, locality and variety may only rank eligible dishes, never make them eligible.
- No accounts, no login, no stored passwords. Recent views are kept on the device only.

## Brand Commitments

- Name: Pakaram. The English name leads everywhere.
- The Malayalam (പകരം, "in place of") is available when the user asks for it, not set side by side with the English name.
- Voice: plain, factual, no hype, no health claims. The old hero line "Puttu, but a different way" is retired as a cliché.

## Evidence on Hand

- 230 real dish photographs: `frontend/public/assets/images/*.jpg`.
- Dish names, categories, descriptions and nutrition in `backend/seed.py`.
- No testimonials, user counts, partners, press or benchmarks exist. Never fabricate them.

## Product Principles

1. Eligibility first, ranking second; unknown is never safe.
2. Show the user's own food, by its own names.
3. State gaps plainly instead of decorating around them.
4. Nothing the user enters is kept beyond what they asked for.

## Accessibility & Inclusion

WCAG 2.1 AA: visible keyboard focus, 44px touch targets, sufficient contrast, motion that respects `prefers-reduced-motion`.
