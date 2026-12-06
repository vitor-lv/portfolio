import {
  createContext,
  useContext,
  useState,
  useCallback,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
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

let lastChange = 0;

/** Claro: abre em círculo a partir do botão. Escuro: o claro se recolhe de volta para o botão. */
function changeTheme(next: Theme, apply: () => void, origin?: Element) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !document.startViewTransition) return apply();

  const box = origin?.getBoundingClientRect();
  const x = box ? box.left + box.width / 2 : innerWidth / 2;
  const y = box ? box.top + box.height / 2 : 0;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

  // A animação é toda em CSS (App.css), já valendo no primeiro quadro: em JS ela
  // começava um instante depois e o tema novo piscava na tela inteira
  const root = document.documentElement;
  // Em porcentagem da tela: assim o círculo sai do botão mesmo com o zoom de monitores grandes
  root.style.setProperty("--theme-x", `${(x / innerWidth) * 100}%`);
  root.style.setProperty("--theme-y", `${(y / innerHeight) * 100}%`);
  root.style.setProperty("--theme-r", `${(radius / (Math.hypot(innerWidth, innerHeight) / Math.SQRT2)) * 100}%`);
  root.classList.toggle("themeOpening", next === "light");
  root.classList.toggle("themeClosing", next === "dark");

  const transition = document.startViewTransition(() => flushSync(apply));
  // Transição interrompida (ex.: aba oculta): o tema já foi trocado
  transition.ready.catch(() => {});
  const id = ++lastChange;
  transition.finished.finally(() => {
    if (id === lastChange) root.classList.remove("themeOpening", "themeClosing");
  });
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
  /** A animação abre a partir de "origin" (o botão clicado) e recolhe de volta para ele */
  toggleTheme: (origin?: Element) => void;
};

const ColorSchemeContext = createContext<ContextValue | null>(null);

export function ColorSchemeProvider({ children }: { children: ReactNode }) {
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [savedTheme, setSavedTheme] = useState<Theme>(loadTheme);
  // Cliques rápidos: conta o último tema pedido, mesmo antes de ele ser aplicado
  const wanted = useRef(savedTheme);
  const { pathname } = useLocation();
  // O Workspace é sempre escuro
  const theme: Theme = pathname.startsWith("/workspace") ? "dark" : savedTheme;
  const currentPalette = PALETTES[paletteIndex];

  const cyclePalette = useCallback(() => {
    setPaletteIndex((i) => (i + 1) % PALETTES.length);
  }, []);

  const toggleTheme = useCallback((origin?: Element) => {
    const next: Theme = wanted.current === "light" ? "dark" : "light";
    wanted.current = next;
    changeTheme(next, () => setSavedTheme(next), origin);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // sem armazenamento: vale só nesta visita
    }
  }, []);

  // Layout effect: o tema muda dentro da captura da animação
  useLayoutEffect(() => {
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
