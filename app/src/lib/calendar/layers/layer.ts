import type { CalendarItem, LayerId } from "../logic/items";
import type { Range } from "../logic/period";

export type CalendarLayer = {
	id: LayerId;
	label: string;
	getItems(range: Range): CalendarItem[];
};
