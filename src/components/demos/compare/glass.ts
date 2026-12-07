// Só o Chrome aplica filtro SVG no backdrop-filter; nos outros fica o vidro sem refração
const canRefract = typeof navigator !== "undefined" && "userAgentData" in navigator;

/** Classes do liquid glass dos rodapés (a lente #cmpGlass fica no CompareScreen) */
export const glass = `cmpGlass${canRefract ? " isRefract" : ""}`;
