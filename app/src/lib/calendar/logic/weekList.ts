// How many lines each day in the mobile week list gets for its appointments, when there are `budget`
// lines to share. Every day gets the same number until a day runs out of appointments; the lines left
// over go to the earliest days that still have more. A day that gets fewer lines than it has
// appointments uses its last line for "+N fler"
export function shareLines(counts: number[], budget: number): number[] {
	const used = (cap: number) => counts.reduce((sum, count) => sum + Math.min(count, cap), 0);
	const most = Math.max(0, ...counts);

	let cap = 0;
	while (cap < most && used(cap + 1) <= budget) cap++;

	let left = budget - used(cap);
	return counts.map((count) => {
		const lines = Math.min(count, cap);
		if (count > lines && left > 0) {
			left--;
			return lines + 1;
		}
		return lines;
	});
}
