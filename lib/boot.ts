/**
 * Runs before first paint. Skips the compile screen for anyone who prefers
 * reduced motion or followed a link straight to one window. A refresh always
 * plays it, whichever window is open.
 */
export const BOOT_SCRIPT = `try{var n=performance.getEntriesByType("navigation")[0];if((location.hash&&(!n||n.type!=="reload"))||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.built=""}catch{}`;
