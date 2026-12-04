import type { CalendarItem } from "../logic/items";
import type { Range } from "../logic/period";

export type CalendarLayer = {
	id: string;
	label: string;
	getItems(range: Range): CalendarItem[];
};
