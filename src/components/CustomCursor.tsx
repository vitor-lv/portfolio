import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { pageZoom } from "../pageZoom";
import "./CustomCursor.css";

export default function CustomCursor() {
  const [hasPointer, setHasPointer] = useState(false);
  const [grown, setGrown] = useState(false);
  const { pathname } = useLocation();
  const elRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isFine = window.matchMedia("(pointer: fine)").matches;
    if (!isFine) return;
    setHasPointer(true);
  }, []);

  useEffect(() => {
    if (!hasPointer) return;

    document.body.classList.add("customCursorActive");

    let last = { x: -1, y: -1 };

    // Sobre elementos com data-cursor="grow" o cursor cresce um pouco
    const updateGrown = (target: Element | null) => {
      setGrown(!!target?.closest?.('[data-cursor="grow"]'));
    };

    const onScroll = () => {
      if (last.x >= 0) updateGrown(document.elementFromPoint(last.x, last.y));
    };

    const onMove = (e: MouseEvent) => {
      const el = elRef.current;
      if (el) {
        const z = pageZoom();
        el.style.transform = `translate(${e.clientX / z}px, ${e.clientY / z}px)`;
        el.style.opacity = "1";
      }
      last = { x: e.clientX, y: e.clientY };
      updateGrown(e.target as Element | null);
    };

    const onLeave = () => {
      const el = elRef.current;
      if (el) el.style.opacity = "0";
    };

    const onEnter = () => {
      const el = elRef.current;
      if (el) el.style.opacity = "1";
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    document.documentElement.addEventListener("mouseenter", onEnter);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.documentElement.removeEventListener("mouseenter", onEnter);
      document.body.classList.remove("customCursorActive");
    };
  }, [hasPointer]);

  // Ao trocar de página sem mover o mouse, o cursor volta ao normal
  useEffect(() => setGrown(false), [pathname]);

  if (!hasPointer) return null;

  return (
    <div
      ref={elRef}
      className={`customCursor ${grown ? "customCursor--grow" : ""}`}
      aria-hidden
      style={{ opacity: 0 }}
    >
      <div className="customCursorShape" />
    </div>
  );
}
