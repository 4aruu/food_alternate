import React from 'react';
import Tag from './ui/Tag';
import SaveButton from './SaveButton';
import DishImage from './DishImage';
import { formatFoodNutrient } from '../utils/nutrition';

// A dish: photo with its category tag and a save heart, name, and
// calories · protein. The name is the button that opens the dish; the photo is
// a larger mouse target for the same action (decorative to assistive tech).
// `children` renders under the meta line (Explore puts its actions there).
const FoodCard = ({ food, onOpen, children, headingLevel: Heading = 'h3' }) => {
  const nameId = `food-${food.id}-name`;
  return (
    <article className="group flex flex-col rounded-card bg-surface border border-line shadow-card overflow-hidden">
      <div className="relative aspect-[4/3] bg-sand overflow-hidden">
        <DishImage
          src={food.image}
          onClick={onOpen}
          className="absolute inset-0 w-full h-full object-cover cursor-pointer transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        {food.category && <Tag className="absolute left-2.5 bottom-2.5">{food.category}</Tag>}
        <SaveButton food={food} className="absolute right-2 top-2" />
      </div>
      <div className="flex flex-col gap-1 p-3 sm:p-4 flex-1">
        <Heading className="text-[15px] sm:text-base leading-snug">
          <button
            type="button"
            id={nameId}
            onClick={onOpen}
            className="min-h-0 justify-start text-left hover:text-accent"
          >
            {food.name}
          </button>
        </Heading>
        <p className="text-[13px] sm:text-sm text-ink-3">
          {formatFoodNutrient(food, 'calories', ' kcal')}
          <span aria-hidden="true"> · </span>
          {formatFoodNutrient(food, 'protein', ' g protein')}
        </p>
        {children && <div className="mt-auto pt-2">{children}</div>}
      </div>
    </article>
  );
};

export default FoodCard;
