import React from "react";
import { createRoot } from "react-dom/client";
import App from "./Phantom.jsx";
import "@fontsource-variable/manrope";
import "@fontsource-variable/sora";
import "./phantom.css";
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
