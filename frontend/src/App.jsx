import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';

// Import Pages
import LandingPage from './pages/landing-page';
import FoodSearchResults from './pages/food-search-results';
import FoodComparisonTool from './pages/food-comparison-tool';
import NutritionExplorerModal from './pages/nutrition-explorer-modal';
import NotFound from './pages/NotFound';

import SavedPage from './pages/user-dashboard';
import UserRegistration from './pages/user-registration';

// Import Components
import ErrorBoundary from './components/ErrorBoundary';
import ScrollToTop from './components/ScrollToTop';
import RouteTransition from './components/RouteTransition';
import BackendWakeUp from './components/BackendWakeUp';
import { AllergenProfileProvider } from './context/AllergenProfileContext';
import { DISH_ROUTE, dishPath } from './utils/routes';

// Only routes that need live data wait for the backend. Landing/marketing
// routes render immediately (CLAUDE.md: public landing pages must not block
// rendering on health checks).
const withBackend = (page) => <BackendWakeUp>{page}</BackendWakeUp>;

// The dish page's old address carried the dish only in navigation state.
// Send it to the dish's own address, or to Explore when there is no dish.
const LegacyDishRoute = () => {
  const { state } = useLocation();
  const id = state?.food?.id;
  const to = Number.isInteger(id) && id > 0 ? dishPath(id) : '/food-search-results';
  return <Navigate to={to} replace state={state} />;
};

const App = () => {
  return (
    <Router>
      <ErrorBoundary>
        {/* Allergen profile for this visit; in memory only, never persisted. */}
        <AllergenProfileProvider>
          <ScrollToTop />
          <RouteTransition>
            <Routes>
              {/* 1. Landing Page (Home) */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/landing-page" element={<Navigate to="/" replace />} />

              {/* 2. The Search Grid */}
              <Route path="/food-search-results" element={withBackend(<FoodSearchResults />)} />

              {/* 3. The Comparison Tool */}
              <Route path="/food-comparison-tool" element={withBackend(<FoodComparisonTool />)} />

              {/* 4. A dish and what can go in its place, at its own address */}
              <Route path={DISH_ROUTE} element={withBackend(<NutritionExplorerModal />)} />
              <Route path="/nutrition-explorer-modal" element={<LegacyDishRoute />} />

              {/* 5. Saved dishes and recently opened (this browser only) */}
              <Route path="/saved" element={<SavedPage />} />
              <Route path="/dashboard" element={<Navigate to="/saved" replace />} />

              {/* 6. Set up preferences (no account; nothing persisted) */}
              <Route path="/user-registration" element={<UserRegistration />} />

              {/* 7. 404 Fallback (Must be last) */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </RouteTransition>
        </AllergenProfileProvider>
      </ErrorBoundary>
    </Router>
  );
};

export default App;
