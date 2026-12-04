import React, { useEffect } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { clearLegacyStorage } from "./utils/legacyStorage";
import { dismissSplash } from "./utils/splash";

import "./styles/index.css";

// Delete data the removed mock login/registration flow left in browsers
// (including a plaintext password). Accessing localStorage can throw when
// storage is blocked, so guard the access itself.
let browserStorage = null;
try {
  browserStorage = window.localStorage;
} catch {
  browserStorage = null;
}
clearLegacyStorage(browserStorage);

// Once the first page has drawn, the opening screen (index.html) can go.
const SplashGate = () => {
  useEffect(() => {
    dismissSplash();
  }, []);
  return null;
};

const container = document.getElementById("root");
const root = createRoot(container);

root.render(
  <React.StrictMode>
    <App />
    <SplashGate />
  </React.StrictMode>
);
