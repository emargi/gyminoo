import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/base.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <div className="room" aria-hidden="true">
      <div className="room__fill" />
    </div>
    <div className="grain" aria-hidden="true" />
    <App />
  </StrictMode>,
);
