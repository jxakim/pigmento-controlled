import { MediaQuery } from "svelte/reactivity";

// The same breakpoint as the media queries in the CSS, which can't read it from here
export const desktop = new MediaQuery("width >= 57.5rem");
