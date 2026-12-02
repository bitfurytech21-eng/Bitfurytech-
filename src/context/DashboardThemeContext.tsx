import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type DashboardTheme = "light" | "navy";

const STORAGE_KEY = "bf_dashboard_theme";

interface DashboardThemeContextValue {
  theme: DashboardTheme;
  isNavyTheme: boolean;
  setTheme: (next: DashboardTheme) => void;
  toggleTheme: () => void;
}

const DashboardThemeContext = createContext<DashboardThemeContextValue>({
  theme: "light",
  isNavyTheme: false,
  setTheme: () => undefined,
  toggleTheme: () => undefined,
});

function readStoredTheme(): DashboardTheme {
  if (typeof window === "undefined") return "light";
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw === "navy" ? "navy" : "light";
  } catch {
    return "light";
  }
}

export function DashboardThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<DashboardTheme>(() => readStoredTheme());

  const persistTheme = useCallback((next: DashboardTheme) => {
    setThemeState(next);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage errors in restricted browsing contexts
      }
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: DashboardTheme = prev === "navy" ? "light" : "navy";
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(STORAGE_KEY, next);
        } catch {
          // Ignore storage errors in restricted browsing contexts
        }
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      setThemeState(event.newValue === "navy" ? "navy" : "light");
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const value = useMemo<DashboardThemeContextValue>(
    () => ({
      theme,
      isNavyTheme: theme === "navy",
      setTheme: persistTheme,
      toggleTheme,
    }),
    [theme, persistTheme, toggleTheme]
  );

  return (
    <DashboardThemeContext.Provider value={value}>
      {children}
    </DashboardThemeContext.Provider>
  );
}

export function useDashboardTheme(): DashboardThemeContextValue {
  return useContext(DashboardThemeContext);
}
