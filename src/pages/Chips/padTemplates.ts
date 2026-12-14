import type { PadPosition } from "@/components/Pinout/footprint";

export interface PadTemplate {
	width: number;
	height: number;
	positions: PadPosition[];
	exposed?: boolean;
	round?: boolean;
	groundFrom?: number;
	note?: string;
}

// C75 / CF75 D902, rotated so pin 1 is at the top left.
const d902: PadTemplate = {
	width: 6,
	height: 8,
	positions: [
		[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7],
		[1, 7], [2, 7], [3, 7], [4, 7],
		[5, 7], [5, 6], [5, 5], [5, 4], [5, 3], [5, 2], [5, 1], [5, 0],
		[4, 0], [3, 0], [2, 0], [1, 0],
		[4, 5.5], [3, 5.5], [2, 5.5], [1, 5.5],
		[4, 3.5], [3, 3.5], [2, 3.5], [1, 3.5],
		[4, 1.5], [3, 1.5], [2, 1.5], [1, 1.5],
	],
};

// Skyworks 200147A, figure 5. The 20 ground openings have no individual numbers.
const sky77340: PadTemplate = {
	width: 6,
	height: 8,
	positions: [
		[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7],
		[5, 7], [5, 6], [5, 5], [5, 4], [5, 3], [5, 2], [5, 1], [5, 0],
		[1, 0], [2, 0], [3, 0], [4, 0],
		[1, 1], [2, 1], [3, 1], [4, 1],
		[1, 2, 2, 2], [3, 2, 2, 2], [1, 4, 2, 2], [3, 4, 2, 2],
		[1, 6], [2, 6], [3, 6], [4, 6],
		[1, 7], [2, 7], [3, 7], [4, 7],
	],
	groundFrom: 17,
	note: "17–36 · Common ground, individual positions unspecified",
};

const lp3985: PadTemplate = {
	width: 3,
	height: 3,
	round: true,
	positions: [[0, 0], [1, 1], [0, 2], [2, 2], [2, 0]],
};

export const padTemplates: Partial<Record<string, PadTemplate>> = {
	"lp3985itlx-2-5v": lp3985,
	"lp3985itlx-2-9": lp3985,
	"hwxq521": d902,
	"lmsp55ha-308": d902,
	"sky77340": sky77340,
	"sky7734013": sky77340,
	// Panasonic VS3 U102, including the center ground pad.
	"c1cb00001987": {
		width: 6,
		height: 6,
		exposed: true,
		positions: [
			[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5],
			[1, 5], [2, 5], [3, 5], [4, 5],
			[5, 5], [5, 4], [5, 3], [5, 2], [5, 1], [5, 0],
			[4, 0], [3, 0], [2, 0], [1, 0],
		],
	},
	// E71 D5933. Only the outer 24 sites have published numbers.
	"pf09036b": {
		width: 7,
		height: 7,
		positions: [
			[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6],
			[1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 6],
			[6, 5], [6, 4], [6, 3], [6, 2], [6, 1], [6, 0],
			[5, 0], [4, 0], [3, 0], [2, 0], [1, 0],
			...Array.from({ length: 25 }, (_, i): PadPosition => [1 + i % 5, 1 + Math.floor(i / 5)]),
		],
	},
	// C72 D4031, rotated clockwise.
	"fem-epcos-mo27c": {
		width: 5,
		height: 6,
		positions: [
			[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5],
			[1, 5], [2, 5], [3, 5],
			[4, 5], [4, 4], [4, 3], [4, 2], [4, 1], [4, 0],
			[3, 0], [2, 0], [1, 0],
		],
	},
	"lfb212g45sg8a166": {
		width: 5,
		height: 3,
		positions: [[1, 0, 3], [4, 1], [1, 2, 3], [0, 1]],
	},
	"dbf71b001": {
		width: 5,
		height: 4,
		positions: [[0, 1], [0, 2], [4, 2], [4, 1], [1, 0, 3], [1, 3, 3]],
		groundFrom: 5,
		note: "5, 6 · Common ground, individual positions unspecified",
	},
	// CX75 Z4202.
	"2450mhz": {
		width: 3,
		height: 3,
		positions: [[0, 1, 3, 2], [0, 0], [2, 0]],
	},
};
