import type { LandPattern } from "@/components/Pinout/PackageLands";

// PCB drawings establish these positions, but not the schematic pin numbers.
const amplifier = lands(6, 6);
const frontEnd: LandPattern = {
	width: 8,
	height: 6,
	positions: [
		[1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0],
		[0, 1], [0, 2], [0, 4], [7, 1], [7, 2], [7, 4],
		[1, 5], [2, 5], [3, 5], [4, 5], [5, 5], [6, 5],
	],
};

export const landPatterns: Partial<Record<string, LandPattern>> = {
	"pf08140b": amplifier,
	"pf08143b": amplifier,
	"ic-fem-hitachi": frontEnd,
	"ic-fem-tdk-gsm900-1800-1900": frontEnd,
	"em-6681-t3": { width: 3, height: 4, positions: [[0, 0], [0, 3], [2, 1.5]] },
	"h1d2605b0005": { width: 4, height: 3, positions: [[0, 0], [1, 0], [2, 0], [3, 0], [0, 2], [1, 2], [2, 2], [3, 2]] },
	"j2fz00000007": {
		width: 7,
		height: 5,
		positions: [
			[1, 0], [2, 0], [3, 0], [4, 0], [5, 0],
			[0, 1], [0, 2], [0, 3], [6, 1], [6, 2], [6, 3],
			[2, 1.5], [4, 1.5], [2, 2.5], [4, 2.5],
			[1, 4], [2, 4], [3, 4], [4, 4], [5, 4],
		],
	},
	"pf09026b": lands(7, 7, 5, 6),
	"qcpm8861": lands(7, 7, 6, 5),
	// RFMD DS070615 p. 12. The LG schematic also assigns pins 9 and 21.
	"rf3158": {
		width: 7,
		height: 7,
		positions: [
			[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6],
			[1, 6], [4, 6], [5, 6],
			[6, 6], [6, 5], [6, 4], [6, 3], [6, 2], [6, 1], [6, 0],
			[5, 0], [4, 0], [1, 0], [1.5, 1.5, 4, 4],
		],
		note: "The schematic lists pins 9 and 21, absent from the RFMD drawing.",
	},
	"ncp348mtr2g": {
		note: "The schematic and the WDFN drawing disagree on pins 8–12.",
		width: 4,
		height: 5,
		positions: [
			[0, 0], [0, 1], [0, 2], [0, 3], [0, 4],
			[3, 0], [3, 1], [3, 2], [3, 3], [3, 4],
			[1.25, 0.25, 1.5, 2], [1.25, 3, 1.5, 1.5],
		],
	},
	"lp1986-2-2-85v": { ...lands(3, 3, 0, 0), round: true },
};

function lands(width: number, height: number, innerWidth = width - 2, innerHeight = height - 2): LandPattern {
	const positions: [number, number][] = [];
	for (let x = 0; x < width; x++)
		positions.push([x, 0], [x, height - 1]);
	for (let y = 1; y < height - 1; y++)
		positions.push([0, y], [width - 1, y]);
	for (let y = 1; y <= innerHeight; y++) {
		for (let x = 1; x <= innerWidth; x++)
			positions.push([x * (width - 1) / (innerWidth + 1), y * (height - 1) / (innerHeight + 1)]);
	}
	return { width, height, positions };
}
