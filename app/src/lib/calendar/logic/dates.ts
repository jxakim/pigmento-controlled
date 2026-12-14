export const weekdayNames = ["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"] as const;

export function getWeekdayIndexFromMonday(date: Date): number {
	return (date.getDay() + 6) % 7;
}

export function getWeekdayName(date: Date): string {
	return weekdayNames[getWeekdayIndexFromMonday(date)];
}

export function parseIsoDate(isoDate: string): Date {
	const [year, month, day] = isoDate.split("-").map(Number);

	return new Date(year, month - 1, day);
}

export function formatIsoDate(date: Date): string {
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");

	return `${date.getFullYear()}-${month}-${day}`;
}

export function isSameDay(first: Date | undefined, second: Date): boolean {
	return first?.toDateString() === second.toDateString();
}

export function getDaysInRange(start: Date, end: Date): Date[] {
	const days: Date[] = [];
	const current = new Date(start.getFullYear(), start.getMonth(), start.getDate());

	while (current < end) {
		days.push(new Date(current));
		current.setDate(current.getDate() + 1);
	}

	return days;
}

// The full weeks the month touches (4–6), from the Monday on or before the 1st. Day numbers outside
// the month roll over into the months around it, so new Date(2026, 10, 0) is 31 October
export function getMonthGridDays(year: number, monthIndex: number): Date[] {
	const daysBefore = getWeekdayIndexFromMonday(new Date(year, monthIndex, 1));
	const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
	const weeks = Math.ceil((daysBefore + daysInMonth) / 7);

	return Array.from({ length: weeks * 7 }, (_, cell) => new Date(year, monthIndex, cell - daysBefore + 1));
}

export function getIsoWeekNumber(date: Date): number {
	// A week belongs to the year its Thursday falls in, so jump to this week's Thursday
	const thursday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
	thursday.setDate(thursday.getDate() + 3 - getWeekdayIndexFromMonday(thursday));

	const startOfYear = new Date(thursday.getFullYear(), 0, 1);
	const dayOfYear = Math.round((thursday.getTime() - startOfYear.getTime()) / 86_400_000) + 1;

	return Math.ceil(dayOfYear / 7);
}

export function today(): Date {
	const now = new Date();
	return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}
