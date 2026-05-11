import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { ClerkProvider } from "@clerk/clerk-react";
import { Provider } from "react-redux";
import { store } from "./reduxToolkit/store";
import { HashRouter } from "react-router-dom";
import SessionLoader from "./router/SessionLoader";
import { esES } from "@clerk/localizations";

// Import your Publishable Key
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!PUBLISHABLE_KEY) {
  throw new Error("Missing Publishable Key");
}

createRoot(document.getElementById("root")).render(
  <ClerkProvider publishableKey={PUBLISHABLE_KEY} localization={esES}>
    <Provider store={store}>
      <HashRouter>
        <SessionLoader>
          <App />
        </SessionLoader>
      </HashRouter>
    </Provider>
  </ClerkProvider>
);
