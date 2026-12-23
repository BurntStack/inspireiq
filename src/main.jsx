import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import StartupBoundary from "./components/StartupBoundary.jsx";
import "../style.css";
import "./react.css";
import "./admin-theme.css";
import "./theme.css";
import "./responsive.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <StartupBoundary>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StartupBoundary>
  </React.StrictMode>,
);
