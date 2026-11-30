export type WorkShift = {
	id: string;
	start: string;
	end: string;
	kind: "planned" | "worked";
};
