import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Icon from '../../components/AppIcon';
import AllergenProfileForm from './components/AllergenProfileForm';
import { useAllergenProfile } from '../../context/AllergenProfileContext';
import { ALLERGEN_LABELS } from '../../constants/allergens';

const CARD = 'rounded-card bg-surface border border-line shadow-card p-5 sm:p-7';

// Allergen setup: no account, one step. Nothing here is written to browser
// storage; the choice is the visit's in-memory allergen profile.
const UserRegistration = () => {
  const { profile } = useAllergenProfile();
  const [done, setDone] = useState(false);

  const summary = profile.status === 'restrictions'
    ? `Avoiding ${profile.avoid.map((code) => ALLERGEN_LABELS[code]).join(', ')}.`
    : 'No allergen filtering.';

  return (
    <div className="min-h-screen bg-ground bg-page-top bg-no-repeat [background-size:100%_360px] text-ink">
      <Header />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 md:pt-6 pb-16">
        <h1 className="text-[28px] sm:text-4xl tracking-[-0.02em]">Your allergens</h1>
        <p className="mt-2 mb-6 text-ink-2 max-w-[52ch]">
          Used only when you ask what can go in place of a dish, and sent only with that request.
        </p>

        {done && profile.status !== 'unconfigured' ? (
          <div className={CARD} role="status">
            <span className="inline-flex w-12 h-12 items-center justify-center rounded-full bg-tag text-tag-ink">
              <Icon name="Check" size={24} aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-xl">Set for this visit</h2>
            <p className="mt-2 font-medium">{summary}</p>
            <p className="mt-2 text-sm text-ink-2">
              Nothing is stored in your browser. Reloading the page clears this choice.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/food-search-results" className="h-11 px-5 gap-2 rounded-full bg-accent text-on-accent text-sm font-medium hover:opacity-90">
                <Icon name="Compass" size={16} aria-hidden="true" />
                Explore dishes
              </Link>
              <button
                type="button"
                onClick={() => setDone(false)}
                className="h-11 px-5 rounded-full border border-line text-sm font-medium hover:border-line-2"
              >
                Change
              </button>
            </div>
          </div>
        ) : (
          <div className={CARD}>
            <AllergenProfileForm onDone={() => setDone(true)} />
          </div>
        )}
      </main>
    </div>
  );
};

export default UserRegistration;
