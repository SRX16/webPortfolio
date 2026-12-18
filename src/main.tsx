import React from "react"
import ReactDOM from "react-dom/client"
import { BrowserRouter } from "react-router-dom"

import App from "./App"

import "./styles.css"
import "./home.css"

// Sidebar links change the address bar (e.g. /services). On a reload, always start from the top instead
// of jumping back to that section. Shared links typed into the address bar still open their section.
const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined
if (nav?.type === "reload" && /^\/(services|stack|about|portfolio|blog|contact)\/?$/.test(location.pathname)) {
  history.replaceState(null, "", "/")
}

ReactDOM.createRoot(
  document.getElementById("root")!
).render(

  <React.StrictMode>

    <BrowserRouter>

      <App />

    </BrowserRouter>

  </React.StrictMode>

)