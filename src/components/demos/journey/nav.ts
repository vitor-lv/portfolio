import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Pilha de telas da Jornada PJ. Cada tela entra por cima da anterior de um jeito:
 * - slide: vem da direita, a de baixo recua
 * - sheet: sobe de baixo
 * - fade: troca suave
 * - reveal: o elemento tocado cresce até virar a tela (e encolhe de volta no voltar)
 * - own e morph: a própria tela anima a entrada e a saída (morph é a curta)
 * As telas e o caminho até cada uma são de cada protótipo (aqui, os da Jornada PJ).
 */
export type ScreenId = "welcome" | "cpf" | "password" | "start" | "security" | "products" | "home" | "intro" | "missions" | "machine" | "success";
export type Kind = "slide" | "sheet" | "fade" | "reveal" | "own" | "morph";
/** Onde o elemento tocado está na tela, em px do desenho (320 × 710) */
export type Origin = { top: number; right: number; bottom: number; left: number; radius: number };
export type Layer<Id extends string = ScreenId> = { key: number; id: Id; kind: Kind; origin?: Origin; state: "enter" | "idle" | "leave" };

export type Nav<Id extends string = ScreenId> = {
  /** `clear` esquece as telas anteriores: não há para onde voltar */
  go: (id: Id, options: { kind: Kind; from?: HTMLElement; radius?: number; clear?: boolean; replace?: boolean }) => void;
  back: () => void;
  /** Volta para uma tela que não estava embaixo: a de cima sai como numa volta comum e `id` passa a ser a única */
  backTo: (id: Id) => void;
};

const MS: Record<Kind, number> = { slide: 540, sheet: 640, fade: 480, reveal: 700, own: 1500, morph: 760 };

/** Telas que ficam embaixo quando se pula direto para uma */
export const PATH: Record<ScreenId, ScreenId[]> = {
  welcome: ["welcome"],
  cpf: ["welcome", "cpf"],
  password: ["welcome", "cpf", "password"],
  start: ["start"],
  security: ["security"],
  products: ["products"],
  home: ["home"],
  intro: ["home", "intro"],
  missions: ["home", "missions"],
  machine: ["home", "missions", "machine"],
  success: ["home", "missions", "success"],
};

export function useScreens<Id extends string>(start: Id, path: Record<Id, Id[]>, screen: React.RefObject<HTMLElement>) {
  const nextKey = useRef(100);
  const moving = useRef(false);
  const timer = useRef(0);
  const stack = (id: Id): Layer<Id>[] => path[id].map((s) => ({ key: nextKey.current++, id: s, kind: "slide", state: "idle" }));
  const [layers, setLayers] = useState<Layer<Id>[]>(() => path[start].map((id, i) => ({ key: i, id, kind: "slide", state: "idle" })));

  useEffect(() => () => clearTimeout(timer.current), []);

  const settle = useCallback((ms: number, fn: (list: Layer<Id>[]) => Layer<Id>[]) => {
    moving.current = true;
    timer.current = window.setTimeout(() => {
      moving.current = false;
      setLayers(fn);
    }, ms);
  }, []);

  const originOf = (el: HTMLElement, radius: number): Origin | undefined => {
    const box = screen.current?.getBoundingClientRect();
    if (!box) return;
    const r = el.getBoundingClientRect();
    const k = box.width / 320 || 1;
    return {
      top: Math.max(0, (r.top - box.top) / k),
      right: Math.max(0, (box.right - r.right) / k),
      bottom: Math.max(0, (box.bottom - r.bottom) / k),
      left: Math.max(0, (r.left - box.left) / k),
      radius,
    };
  };

  const go: Nav<Id>["go"] = (id, { kind, from, radius = 18, clear, replace }) => {
    if (moving.current) return;
    const key = nextKey.current++;
    const origin = from ? originOf(from, radius) : undefined;
    setLayers((list) => [...list, { key, id, kind, origin, state: "enter" }]);
    settle(MS[kind], (list) => {
      const top = { ...list[list.length - 1], state: "idle" as const };
      return clear ? [top] : replace ? [...list.slice(0, -2), top] : [...list.slice(0, -1), top];
    });
  };

  const back = () => {
    if (moving.current || layers.length < 2) return;
    const top = layers[layers.length - 1];
    setLayers((list) => list.map((l) => (l.key === top.key ? { ...l, state: "leave" as const } : l)));
    settle(MS[top.kind], (list) => list.filter((l) => l.key !== top.key));
  };

  const backTo = (id: Id) => {
    if (moving.current) return;
    const top = layers[layers.length - 1];
    const key = nextKey.current++;
    setLayers([
      { key, id, kind: "slide", state: "idle" },
      { ...top, state: "leave" },
    ]);
    settle(MS[top.kind], (list) => list.filter((l) => l.key === key));
  };

  const jump = (id: Id) => {
    clearTimeout(timer.current);
    moving.current = false;
    setLayers(stack(id));
  };

  return { layers, nav: { go, back, backTo } as Nav<Id>, jump };
}

/** setTimeout que morre junto com a tela */
export function useLater() {
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const list = timers;
    return () => list.current.forEach(clearTimeout);
  }, []);
  return useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
}
