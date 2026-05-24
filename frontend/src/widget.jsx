import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

function mountWidget() {
  const container = document.getElementById("shipping-widget");

  if (!container) {
    console.error("shipping-widget div not found");
    return;
  }

  ReactDOM.createRoot(container).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

mountWidget();