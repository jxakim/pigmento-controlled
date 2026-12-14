import { describe, expect, it } from "vitest";
import type { CalendarLayer } from "../lib/calendar/layers/layer";
import type { CalendarItem, LayerId } from "../lib/calendar/logic/items";
import { createLayerRegistry } from "../lib/calendar/state/layerRegistry.svelte";

// A layer that always returns one item, so we can see which layers were asked
function fakeLayer(id: LayerId): CalendarLayer {
	const item: CalendarItem = {
		id: `${id}-1`,
		layer: id,
		start: "2026-12-01T10:00",
		end: "2026-12-01T11:00",
		label: id,
		kind: "test",
	};

	return { id, label: id, getItems: () => [item] };
}

const december1 = { start: new Date(2026, 11, 1), end: new Date(2026, 11, 2) };

// Each test gets its own registry, so a toggle in one test never leaks into another
function createRegistry() {
	return createLayerRegistry([fakeLayer("appointments"), fakeLayer("workHours"), fakeLayer("notificationDays")]);
}

function visibleIds(registry: ReturnType<typeof createRegistry>): string[] {
	return registry.getVisibleLayers().map((layer) => layer.id);
}

describe("layer registry", () => {
	it("shows every layer by default, in the order given", () => {
		expect(visibleIds(createRegistry())).toEqual(["appointments", "workHours", "notificationDays"]);
	});

	it("hides a layer when it is toggled", () => {
		const registry = createRegistry();
		registry.toggleLayer("workHours");

		expect(visibleIds(registry)).toEqual(["appointments", "notificationDays"]);
		expect(registry.isLayerVisible("workHours")).toBe(false);
		expect(registry.isLayerVisible("appointments")).toBe(true);
	});

	it("shows the layer again in its original place when toggled twice", () => {
		const registry = createRegistry();
		registry.toggleLayer("appointments");
		registry.toggleLayer("appointments");

		expect(visibleIds(registry)).toEqual(["appointments", "workHours", "notificationDays"]);
		expect(registry.isLayerVisible("appointments")).toBe(true);
	});

	it("leaves the items of a hidden layer out of what a view gets", () => {
		const registry = createRegistry();
		registry.toggleLayer("workHours");

		// This is how a view collects its items
		const items = registry.getVisibleLayers().flatMap((layer) => layer.getItems(december1));

		expect(items.map((item) => item.layer)).toEqual(["appointments", "notificationDays"]);
	});

	it("ignores an unknown layer id", () => {
		const registry = createRegistry();
		registry.toggleLayer("holidays" as LayerId);

		expect(visibleIds(registry)).toEqual(["appointments", "workHours", "notificationDays"]);
	});
});
