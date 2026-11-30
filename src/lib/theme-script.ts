/**
 * Theme constants shared by the server layout and the client toggle. Kept free of "use client"
 * so the layout can inline the boot script as a plain string.
 */
export const THEME_KEY = "sb-theme";

/** Browser UI colour (address bar on mobile) for each theme: the page background. */
export const THEME_COLORS = { dark: "#080B12", light: "#F4F6FB" } as const;

/**
 * Runs before first paint: applies a saved light theme so the page never flashes dark first.
 * Dark is the default and needs no attribute. A build-time constant: no user input reaches it.
 */
export const themeBootScript = `try{if(localStorage.getItem("${THEME_KEY}")==="light"){document.documentElement.dataset.theme="light"}}catch(e){}`;
