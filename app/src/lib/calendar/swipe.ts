import type { Attachment } from "svelte/attachments";

export type SwipeDirection = "previous" | "next";

// How far a finger must move sideways before it counts as a swipe, in CSS pixels
const minDistance = 60;

// A swipe is a mostly horizontal movement of at least minDistance.
// A mostly vertical movement is scrolling, so it is not a swipe.
export function getSwipeDirection(dx: number, dy: number): SwipeDirection | undefined {
	if (Math.abs(dx) < minDistance || Math.abs(dx) <= Math.abs(dy)) return undefined;

	// The finger moves left to bring in what comes next, like turning a page
	return dx < 0 ? "next" : "previous";
}

// Use with {@attach swipe(...)} on an element that has `touch-action: pan-y`,
// so the browser still scrolls vertically but leaves horizontal movement to us.
export function swipe(onswipe: (direction: SwipeDirection) => void): Attachment<HTMLElement> {
	return (node) => {
		let start: { x: number; y: number; pointerId: number } | undefined;

		function onpointerdown(event: PointerEvent) {
			// A mouse has the ‹ › buttons, and dragging with it usually means selecting text
			if (event.pointerType === "mouse") return;

			start = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
		}

		function onpointerup(event: PointerEvent) {
			if (!start || event.pointerId !== start.pointerId) return;

			const direction = getSwipeDirection(event.clientX - start.x, event.clientY - start.y);
			start = undefined;

			if (direction) onswipe(direction);
		}

		// The browser took over, for example to scroll vertically
		function onpointercancel() {
			start = undefined;
		}

		node.addEventListener("pointerdown", onpointerdown);
		node.addEventListener("pointerup", onpointerup);
		node.addEventListener("pointercancel", onpointercancel);

		return () => {
			node.removeEventListener("pointerdown", onpointerdown);
			node.removeEventListener("pointerup", onpointerup);
			node.removeEventListener("pointercancel", onpointercancel);
		};
	};
}
