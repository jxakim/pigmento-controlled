import { createAppointmentsLayer } from "../layers/appointments";
import type { CalendarLayer } from "../layers/layer";
import { createNotificationDaysLayer } from "../layers/notificationDays";
import { createWorkHoursLayer } from "../layers/workHours";
import type { LayerId } from "../logic/items";
import { getAppointments } from "./appointments.svelte";
import { getNotificationDays } from "./notificationDays.svelte";
import { getWorkHours } from "./workHours.svelte";

export function createLayerRegistry(layers: CalendarLayer[]) {
	let hiddenIds = $state<LayerId[]>([]);

	return {
		getVisibleLayers(): CalendarLayer[] {
			return layers.filter((layer) => !hiddenIds.includes(layer.id));
		},

		isLayerVisible(id: LayerId): boolean {
			return !hiddenIds.includes(id);
		},

		toggleLayer(id: LayerId): void {
			hiddenIds = hiddenIds.includes(id) ? hiddenIds.filter((hidden) => hidden !== id) : [...hiddenIds, id];
		},
	};
}

// The only place where each layer is connected to its real state module
const registry = createLayerRegistry([
	createAppointmentsLayer(getAppointments),
	createWorkHoursLayer(getWorkHours),
	createNotificationDaysLayer(getNotificationDays),
]);

export const { getVisibleLayers, isLayerVisible, toggleLayer } = registry;
