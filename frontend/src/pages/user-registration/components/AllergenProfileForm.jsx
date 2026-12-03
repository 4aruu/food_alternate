import React from 'react';
import Icon from '../../../components/AppIcon';
import { useAllergenProfile } from '../../../context/AllergenProfileContext';
import {
  ALLERGEN_CODES,
  ALLERGEN_LABELS,
  NONE_CONFIRMED_HELPER,
  NONE_CONFIRMED_LABEL,
} from '../../../constants/allergens';
import { FOCUS_RING, PRESSED_CHIP } from '../../../constants/chipStyles';
import { APP_NAME } from '../../../constants/brand';

// Icon and a short plain description for each allergen. `id` is the
// canonical code (a contract test checks the set); labels and order come
// from constants/allergens.js, so the list can't drift from the server's.
const DETAILS = [
  {
    id: 'milk',
    icon: 'Milk',
    hint: 'Milk and milk products',
  },
  {
    id: 'eggs',
    icon: 'Egg',
    hint: 'Eggs and egg products',
  },
  {
    id: 'peanuts',
    icon: 'Nut',
    hint: 'Peanuts and peanut products',
  },
  {
    id: 'tree_nuts',
    icon: 'Nut',
    hint: 'Cashews, almonds, walnuts and others',
  },
  {
    id: 'fish',
    icon: 'Fish',
    hint: 'All fish',
  },
  {
    id: 'shellfish',
    icon: 'Shell',
    hint: 'Prawns, crab, lobster and others',
  },
  {
    id: 'soy',
    icon: 'Bean',
    hint: 'Soybeans and soy products',
  },
  {
    id: 'wheat',
    icon: 'Wheat',
    hint: 'Wheat and wheat products',
  },
  {
    id: 'gluten',
    icon: 'Wheat',
    hint: 'Gluten from wheat, barley or rye',
  },
  {
    id: 'sesame',
    icon: 'Sprout',
    hint: 'Sesame seeds and sesame oil',
  },
  {
    id: 'sulfites',
    icon: 'FlaskConical',
    hint: 'Preservatives in some dried and pickled foods',
  },
];
const DETAIL_BY_CODE = new Map(DETAILS.map((detail) => [detail.id, detail]));

// The selection is the visit's allergen profile (in memory only).
const AllergenProfileForm = ({ onDone = () => {} }) => {
  const { profile, dispatch } = useAllergenProfile();
  const selected = profile.status === 'restrictions' ? profile.avoid : [];
  const configured = profile.status !== 'unconfigured';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (configured) onDone();
  };

  return (
    <form onSubmit={handleSubmit} aria-describedby="allergen-form-note">
      <fieldset>
        <legend className="text-lg font-semibold">Allergens to avoid</legend>
        <p className="mt-1 text-sm text-ink-2">
          Choose every one that applies. {APP_NAME} lists an alternative only when its data shows these are absent.
        </p>
        <ul className="mt-5 grid sm:grid-cols-2 gap-2.5">
          {ALLERGEN_CODES.map((code) => {
            const isSelected = selected.includes(code);
            const detail = DETAIL_BY_CODE.get(code);
            return (
              <li key={code}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => dispatch({ type: 'toggle', code })}
                  className={`group w-full justify-start gap-3 p-4 rounded-2xl border border-line bg-surface text-left hover:border-line-2 aria-pressed:p-[14px] ${PRESSED_CHIP} ${FOCUS_RING}`}
                >
                  <span className="inline-flex w-10 h-10 flex-none items-center justify-center rounded-full bg-sand text-ink-2 group-aria-pressed:bg-on-accent/15 group-aria-pressed:text-on-accent">
                    <Icon name={detail.icon} size={20} aria-hidden="true" />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-medium">{ALLERGEN_LABELS[code]}</span>
                    <span className="block text-[13px] text-ink-3 group-aria-pressed:text-on-accent">{detail.hint}</span>
                  </span>
                  <Icon
                    name={isSelected ? 'CircleCheck' : 'Circle'}
                    size={22}
                    className="flex-none text-line-2 group-aria-pressed:text-on-accent"
                    aria-hidden="true"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </fieldset>

      <div className="mt-6 pt-5 border-t border-line">
        <button
          type="button"
          aria-pressed={profile.status === 'none_confirmed'}
          onClick={() => dispatch({ type: 'confirm_none' })}
          className={`h-11 px-4 rounded-full border border-line bg-surface text-sm font-medium hover:border-line-2 aria-pressed:px-[14px] ${PRESSED_CHIP} ${FOCUS_RING}`}
        >
          {NONE_CONFIRMED_LABEL}
        </button>
        <p className="mt-2 text-sm text-ink-3">{NONE_CONFIRMED_HELPER}</p>
      </div>

      {selected.length > 0 && (
        <p className="mt-5 flex gap-2 rounded-2xl bg-sand p-3.5 text-sm text-ink-2">
          <Icon name="ShieldCheck" size={16} className="mt-[2px] flex-none" aria-hidden="true" />
          Allergen data is incomplete for many dishes, so avoiding {selected.length === 1 ? 'this' : 'these'} can leave few or no alternatives.
        </p>
      )}

      <div className="mt-6 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
        <p id="allergen-form-note" className="text-[13px] text-ink-3 max-w-[42ch]">
          Kept for this visit only. Not stored in your browser; a reload clears it.
        </p>
        <button
          type="submit"
          disabled={!configured}
          className="h-12 px-6 gap-2 rounded-full bg-accent text-on-accent text-sm font-medium hover:opacity-90 disabled:bg-sand disabled:text-ink-3 disabled:cursor-not-allowed disabled:hover:opacity-100"
        >
          Done
          <Icon name="ArrowRight" size={16} aria-hidden="true" />
        </button>
      </div>
    </form>
  );
};

export default AllergenProfileForm;
