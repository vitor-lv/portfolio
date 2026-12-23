import type { MouseEvent } from "react";
import type { NavigateFunction } from "react-router-dom";

/** De qual card a pessoa saiu e onde a home estava, para a volta terminar no mesmo lugar */
let origin: { slug: string; scrollY: number } | null = null;
let returning: { slug: string; scrollY: number } | null = null;
/** Case aberto por clique no card: a página faz a entrada animada */
let entering = false;
let onArrive: (() => void) | null = null;

/** A página de destino avisa que já está na tela (chamar em useLayoutEffect) */
export async function arrived() {
  const done = onArrive;
  onArrive = null;
  if (!done) return;
  // Só fotografa a página nova com a capa já pronta, senão ela pisca vazia
  const images = document.querySelectorAll<HTMLImageElement>(".caseView .caseHeroMedia img, [data-morph] img");
  await Promise.all([...images].map((img) => img.decode().catch(() => {})));
  done();
}

/** Card para o qual a home deve voltar, se a pessoa está vindo de um case */
export function getReturning() {
  return returning;
}

export function isEntering() {
  return entering;
}

function plainClick(e: MouseEvent) {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}

function morph(go: () => void) {
  const root = document.documentElement;
  // Os nomes da transição só existem durante ela (CaseTransition.css),
  // senão a imagem sairia do círculo da troca de tema
  root.classList.add("caseNav");
  const transition = document.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        onArrive = resolve;
        setTimeout(resolve, 800);
        go();
      })
  );
  transition.ready.catch(() => {});
  transition.finished.finally(() => {
    returning = null;
    root.classList.remove("caseNav");
    document.querySelectorAll("[data-morph]").forEach((el) => el.removeAttribute("data-morph"));
  });
}

function supported() {
  return !!document.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function openCase(e: MouseEvent<HTMLAnchorElement>, slug: string, navigate: NavigateFunction) {
  if (!plainClick(e)) return;
  origin = { slug, scrollY: window.scrollY };
  if (!supported()) return;
  entering = true;
  setTimeout(() => (entering = false), 1000);
  e.preventDefault();
  e.currentTarget.setAttribute("data-morph", "");
  morph(() => navigate(`/case/${slug}`));
}

/** Cases que são uma apresentação: abrem direto em tela cheia, sem a página do case */
export const PRESENTATIONS = ["digital-scale", "beyond-banking"];

export function openPresentation(e: MouseEvent<HTMLAnchorElement>, slug: string, navigate: NavigateFunction) {
  if (!plainClick(e)) return;
  origin = { slug, scrollY: window.scrollY };
  e.preventDefault();
  // Precisa sair do clique: o navegador só libera a tela cheia com um gesto da pessoa
  document.documentElement.requestFullscreen?.().catch(() => {});
  navigate(`/case/${slug}`);
}

export function closeCase(e: MouseEvent<HTMLAnchorElement>, slug: string, navigate: NavigateFunction) {
  if (!plainClick(e)) return;
  returning = { slug, scrollY: origin?.slug === slug ? origin.scrollY : -1 };
  if (!supported()) {
    setTimeout(() => (returning = null), 1000);
    return;
  }
  e.preventDefault();
  morph(() => navigate("/#work"));
}
