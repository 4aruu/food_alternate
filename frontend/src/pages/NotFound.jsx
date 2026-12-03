import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/ui/Header';
import Icon from '../components/AppIcon';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-ground bg-page-top bg-no-repeat [background-size:100%_360px] text-ink">
      <Header />
      <main className="max-w-xl mx-auto px-4 sm:px-6 pt-10 md:pt-16 pb-16">
        <div className="rounded-card bg-surface border border-line shadow-card px-6 py-10 sm:px-10 text-center">
          <p className="text-sm font-medium text-ink-3">Error 404</p>
          <h1 className="mt-2 text-[28px] sm:text-3xl tracking-[-0.02em]">This page isn&apos;t here</h1>
          <p className="mt-3 text-ink-2">The link may be old, or the address may have a typo.</p>
          <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/food-search-results" className="h-11 px-5 gap-2 rounded-full bg-accent text-on-accent text-sm font-medium hover:opacity-90">
              <Icon name="Compass" size={16} aria-hidden="true" />
              Explore dishes
            </Link>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="h-11 px-5 gap-2 rounded-full border border-line text-sm font-medium hover:border-line-2"
            >
              <Icon name="ArrowLeft" size={16} aria-hidden="true" />
              Go back
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default NotFound;
