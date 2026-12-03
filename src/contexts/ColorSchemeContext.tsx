import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";
import { useLocation } from "react-router-dom";

export type Theme = "dark" | "light";

const THEME_KEY = "lv:theme";

function loadTheme(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export type Palette = {
  glow: string;
  accent: string;
  title: string;
  /** Versões escuras, com contraste sobre o fundo claro */
  lightAccent: string;
  lightTitle: string;
  /** Brilho no claro; sem valor, usa accent */
  lightGlow?: string;
};

const PALETTES: Palette[] = [
  {
    glow: "#145F88",
    accent: "#7EC4E1",
    title: "#6F9EB1",
    lightAccent: "#081C64",
    lightTitle: "#2746C0",
    lightGlow: "#3D5BD9",
  },
  {
    glow: "#0D5C5C",
    accent: "#2DBDBD",
    title: "#4A9B9B",
    lightAccent: "#0B7272",
    lightTitle: "#0D5C5C",
  },
  {
    glow: "#2A4A5E",
    accent: "#6B9BB2",
    title: "#5A7A8A",
    lightAccent: "#3F6C82",
    lightTitle: "#2A4A5E",
  },
  // Violet — deep plum / soft lavender
  {
    glow: "#2E2442",
    accent: "#9B8BB5",
    title: "#7B6B9A",
    lightAccent: "#6B5594",
    lightTitle: "#4B3A6E",
  },
  // Orange — warm terracotta / amber
  {
    glow: "#4A3528",
    accent: "#C4A574",
    title: "#A88B6B",
    lightAccent: "#855F22",
    lightTitle: "#6B4A28",
  },
];

type ContextValue = {
  paletteIndex: number;
  currentPalette: Palette;
  cyclePalette: () => void;
  theme: Theme;
  toggleTheme: () => void;
};

const ColorSchemeContext = createContext<ContextValue | null>(null);

export function ColorSchemeProvider({ children }: { children: ReactNode }) {
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [savedTheme, setSavedTheme] = useState<Theme>(loadTheme);
  const { pathname } = useLocation();
  // O Workspace é sempre escuro
  const theme: Theme = pathname.startsWith("/workspace") ? "dark" : savedTheme;
  const currentPalette = PALETTES[paletteIndex];

  const cyclePalette = useCallback(() => {
    setPaletteIndex((i) => (i + 1) % PALETTES.length);
  }, []);

  const toggleTheme = useCallback(() => {
    const next: Theme = savedTheme === "light" ? "dark" : "light";
    setSavedTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // sem armazenamento: vale só nesta visita
    }
  }, [savedTheme]);

  useEffect(() => {
    const root = document.documentElement;
    const light = theme === "light";
    if (light) root.dataset.theme = "light";
    else delete root.dataset.theme;
    root.style.setProperty("--color-accent", light ? currentPalette.lightAccent : currentPalette.accent);
    root.style.setProperty("--color-hero-title", light ? currentPalette.lightTitle : currentPalette.title);
    root.style.setProperty("--color-glow", currentPalette.glow);
  }, [currentPalette, theme]);

  return (
    <ColorSchemeContext.Provider
      value={{ paletteIndex, currentPalette, cyclePalette, theme, toggleTheme }}
    >
      {children}
    </ColorSchemeContext.Provider>
  );
}

export function useColorScheme(): ContextValue {
  const ctx = useContext(ColorSchemeContext);
  if (!ctx) throw new Error("useColorScheme must be used within ColorSchemeProvider");
  return ctx;
}

/** Parse hex "#145F88" to "r, g, b" for rgba() in canvas */
export function hexToRgb(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 0xff;
  const g = (n >> 8) & 0xff;
  const b = n & 0xff;
  return `${r}, ${g}, ${b}`;
}
