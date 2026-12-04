import React, { useMemo, useState } from 'react';
import Icon from '../../components/AppIcon';
import Tag from '../../components/ui/Tag';
import DishImage from '../../components/DishImage';
import { APP_NAME } from '../../constants/brand';

// Familiar dishes to start from, by name; any that the catalogue lacks are
// skipped. Picking one explains what Pakaram will do with it, and opens its
// page, where the server lists the alternatives.
const PICKS = [
  'Puttu & Kadala Curry',
  'Appam & Vegetable Stew',
  'Porotta & Beef Fry',
  'Meen Mulakittathu (Earthen Pot)',
  'Avial',
  'Pazhampori',
];

const TryADish = ({ foods, onOpen }) => {
  const picks = useMemo(
    () => PICKS.map((name) => foods.find((f) => f.name === name)).filter(Boolean),
    [foods],
  );
  const [chosenId, setChosenId] = useState(null);
  const chosen = picks.find((f) => f.id === chosenId) || picks[0];

  const groupSize = useMemo(
    () => (chosen ? foods.filter((f) => f.category === chosen.category).length : 0),
    [foods, chosen],
  );

  if (!chosen) return null;

  return (
    <div className="grid lg:grid-cols-12 gap-5 lg:gap-8 items-start">
      <div className="lg:col-span-5">
        <div role="group" aria-label="Dishes to pick from" className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {picks.map((food) => {
            const active = food.id === chosen.id;
            return (
              <button
                key={food.id}
                type="button"
                aria-pressed={active}
                onClick={() => setChosenId(food.id)}
                className={`group relative flex-col items-stretch justify-start overflow-hidden rounded-2xl border text-left transition-[border-color,box-shadow,transform] duration-200 motion-reduce:transition-none ${
                  active
                    ? 'border-accent ring-2 ring-accent shadow-card'
                    : 'border-line hover:border-line-2 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0'
                }`}
              >
                <span className="block overflow-hidden">
                  <DishImage src={food.image} className="photo-zoom w-full aspect-square object-cover bg-sand" />
                </span>
                <span className="block px-2 py-1.5 text-xs sm:text-[13px] font-medium leading-snug text-ink bg-surface line-clamp-2">
                  {food.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div key={chosen.id} className="word-in lg:col-span-7 rounded-card bg-surface border border-line shadow-card overflow-hidden">
        <div className="grid sm:grid-cols-2">
          <DishImage src={chosen.image} className="w-full h-48 sm:h-full object-cover bg-sand" />
          <div className="p-5 sm:p-6">
            <h3 className="text-xl leading-tight">{chosen.name}</h3>
            <div className="mt-2"><Tag>{chosen.category}</Tag></div>
            <ol className="mt-4 space-y-3 text-[15px]">
              <li className="flex gap-3">
                <span aria-hidden="true" className="flex-none w-6 h-6 grid place-items-center rounded-full bg-tag text-tag-ink text-xs font-semibold">1</span>
                <span>
                  Its food group is <strong className="font-semibold">{chosen.category}</strong>, with {groupSize} dishes in the catalogue.
                </span>
              </li>
              <li className="flex gap-3">
                <span aria-hidden="true" className="flex-none w-6 h-6 grid place-items-center rounded-full bg-tag text-tag-ink text-xs font-semibold">2</span>
                <span>You choose the allergens to avoid, or continue without filtering.</span>
              </li>
              <li className="flex gap-3">
                <span aria-hidden="true" className="flex-none w-6 h-6 grid place-items-center rounded-full bg-tag text-tag-ink text-xs font-semibold">3</span>
                <span>{APP_NAME} lists dishes from that group, in the server&apos;s order, each with what is and isn&apos;t confirmed.</span>
              </li>
            </ol>
            <button
              type="button"
              onClick={() => onOpen(chosen)}
              className="mt-5 h-11 gap-2 px-5 rounded-full bg-accent text-on-accent text-sm font-medium hover:opacity-90"
            >
              See what can go in its place
              <Icon name="ArrowRight" size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TryADish;
