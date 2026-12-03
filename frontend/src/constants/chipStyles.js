// Shared look for allergen and filter toggles (aria-pressed buttons) on the
// nutrition explorer and the registration form, so selection reads the same
// on both pages.

// Selected look is keyed on aria-pressed, so it cannot drift from the accessible
// state: the accent fill with its own text colour (coral with white text in the
// light theme, lime with near-black text in the dark theme), and a border that
// grows from 1px to 3px. Forced-colours mode drops the fill but keeps the
// border width, so selection stays visible there. Each chip trims its own
// padding by the extra border width so selecting does not shift the layout.
export const PRESSED_CHIP =
  'aria-pressed:bg-accent aria-pressed:text-on-accent aria-pressed:border-accent aria-pressed:border-[3px]';

// Keyboard focus: a 3px dashed ink outline drawn 3px outside the chip, so it
// differs from the selected border in line style and position. An outline (not
// a box-shadow ring) because forced-colours mode removes box-shadows. ring-0
// and ring-offset-0 cancel any ring a shared component adds.
export const FOCUS_RING =
  'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-dashed focus-visible:outline-offset-[3px] focus-visible:outline-ink focus-visible:ring-0 focus-visible:ring-offset-0';
