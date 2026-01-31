import React from "react";
import ReactDOM from "react-dom/client";
import PajakApp from "./App.jsx";
import "./index.css"; // ⬅️ WAJIB ADA

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <PajakApp />
  </React.StrictMode>
);
