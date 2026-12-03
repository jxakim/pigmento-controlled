import type { CalendarItem } from "../logic/items";
import type { Range } from "../logic/period";

export type CalendarLayer = {
	id: string;
	label: string; // shown in the legend, e.g. "Avtaler"
	getItems(range: Range): CalendarItem[];
};
