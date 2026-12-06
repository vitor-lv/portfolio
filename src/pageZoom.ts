/**
 * Zoom aplicado no <html> em monitores grandes (--z, em App.css).
 * Posições que vêm do mouse ou de getBoundingClientRect já estão em pixels da tela;
 * ao virar estilo dentro da página precisam ser divididas por ele.
 */
export function pageZoom() {
  return parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
}
