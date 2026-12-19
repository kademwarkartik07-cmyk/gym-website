import React from "react";
import { createRoot } from "react-dom/client";
import Home from "./Home.jsx";
import Admin from "./Admin.jsx";
import "./index.css";

const isAdmin = window.location.pathname.startsWith("/admin");
createRoot(document.getElementById("root")).render(isAdmin ? <Admin /> : <Home />);
