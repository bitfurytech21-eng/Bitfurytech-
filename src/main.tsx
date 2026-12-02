import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { DashboardThemeProvider } from "./context/DashboardThemeContext";
import { AuthProvider } from "./hooks/useAuth";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <DashboardThemeProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </DashboardThemeProvider>
      </AuthProvider>
    </ErrorBoundary>
  </StrictMode>
);
