import type { PadPosition } from "@/components/Pinout/footprint";

export interface PadTemplate {
	width: number;
	height: number;
	positions: PadPosition[];
	unassigned?: PadPosition[];
	unplaced?: string[];
	extraPins?: Record<string, string>;
	datasheet?: Record<string, string>;
	unnumbered?: string[];
	exposed?: boolean;
	round?: boolean;
	groundFrom?: number;
	inferred?: boolean;
	note?: string;
}

// Siemens C65 and S65 level 2.5e service manuals, p. 12, N3901 top view.
const n3901: PadTemplate = {
	width: 8,
	height: 6,
	positions: [
		[1, 5],
		[0, 4], [0, 3], [0, 1],
		[1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0],
		[7, 1], [7, 3], [7, 4],
		[6, 5], [5, 5], [4, 5], [3, 5], [2, 5],
	],
};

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

// LG KE770 fig. 4-9, KE600 p. 104 and KE970 p. 94. Only active terminals are shown.
const vctcxo: PadTemplate = {
	width: 4,
	height: 3,
	positions: [[0, 2], [3, 2], [3, 0], [0, 0]],
	note: "Four active corners shown.",
};

// N3981 pin 1 is marked at bottom left. The first 12 pads in the CX70
// and C72 PCB drawings and the last 12 in reverse on C65 match this order.
const pf0814: PadTemplate = {
	width: 6,
	height: 6,
	positions: [
		[0, 5], [1, 5], [2, 5], [3, 5], [4, 5], [5, 5],
		[5, 0], [4, 0], [3, 0], [2, 0], [1, 0], [0, 0],
		...Array.from({ length: 24 }, (_, i): PadPosition => [i % 6, 1 + Math.floor(i / 6)]),
	],
	groundFrom: 13,
	inferred: true,
	note: "Pin 1 marked on N3981. Order inferred from C65, C72 and CX70 PCB drawings. Interior grounds are unnumbered.",
};

const perimeter49: PadPosition[] = [
	[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6],
	[1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 6],
	[6, 5], [6, 4], [6, 3], [6, 2], [6, 1], [6, 0],
	[5, 0], [4, 0], [3, 0], [2, 0], [1, 0],
];

// C81 p. 31 and EL71 p. 27, normalized to pin 1 at the upper left.
// LGA54 has the same perimeter as LGA49, but a 4:5 inner-to-outer row pitch.
const perimeter54 = perimeter49.map(([x, y]): PadPosition => [2.5 * x, 2.5 * y, 2.5, 2.5]);
const inner54 = Array.from({ length: 30 }, (_, i): PadPosition => [2.5 * (1 + i % 5), 3 + 2 * Math.floor(i / 5), 2.5, 1.5]);

// KE600 FL601 (p. 128) and KE820 FL308 (p. 101). Only the routed
// signals and the two NC sites in the tri-band variant can be located.
const yghf: PadTemplate = {
	width: 6,
	height: 8,
	positions: [
		[0, 7], [0, 5], [0, 0], [2, 0],
		[5, 0], [5, 1], [5, 2], [5, 3], [5, 4], [5, 5], [5, 6], [5, 7],
		[4, 7], [3, 7], [2, 7],
	],
	unplaced: ["2", "4", "5", "7", "9", "10", "11", "23", "24", "25", "26"],
	inferred: true,
	note: "Based on KE600 and KE820 routing. Ground locations unknown.",
};

const dbf601: PadTemplate = {
	width: 5,
	height: 3,
	positions: [[0, 0.5], [0, 1.5], [4, 1.5], [4, 0.5], [1, 0, 3], [1, 2, 3]],
	groundFrom: 5,
	inferred: true,
	note: "Based on the DBF71B001 terminal pattern. Grounds 5 and 6 are unnumbered.",
};

export const padTemplates: Partial<Record<string, PadTemplate>> = {
	"dbf71b601": dbf601,
	"dbf81g601": dbf601,
	"yghf-s006a": yghf,
	"yghf-s006t": yghf,
	// KE770 p. 93 marks pins 1 and 17. Rotated to match the KE970 PCB.
	"lshs-m085fe": {
		width: 5,
		height: 8,
		positions: [
			[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7],
			[2, 7], [4, 7], [4, 5], [4, 4], [4, 2], [4, 0],
		],
		unplaced: ["9", "11", "16", "18", "19", "20"],
		inferred: true,
		note: "KE770 photo confirms 1 and 17. Other signals inferred from PCB routing. Ground locations unknown.",
	},
	// KE260 FL500, C507–C512 on the receiver side, C503–C506 by the control pins.
	"lmsp43qa-539-temp": {
		width: 6,
		height: 8,
		positions: [
			[5, 7], [5, 6], [5, 5], [5, 4], [5, 3], [5, 2], [5, 1], [5, 0],
			[3, 0], [2, 0], [0, 1], [1, 7], [3, 7], [0, 3],
		],
		unplaced: ["9", "13", "14", "16", "18", "19", "21", "22"],
		inferred: true,
		note: "Based on KE260 FL500 and nearby components. Ground locations unknown.",
	},
	// EM6681 p. 2, DSA-182287. The single lead is pin 2.
	"em-6681-t3": {
		width: 3,
		height: 3,
		positions: [[0, 2], [1, 0], [2, 2]],
		unnumbered: ["VDD", "GND", "OUT"],
		note: "EM6681 pin 2 is VSS (GND).",
	},
	"pf08140b": pf0814,
	"pf08143b": pf0814,
	"pf09026b": {
		width: 17.5,
		height: 17.5,
		positions: perimeter54,
		unassigned: inner54,
		inferred: true,
		note: "Perimeter inferred from C81, S75 and SL75 pad order. 37 grounds and one unidentified pad remain unassigned.",
	},
	"qcpm8861": {
		width: 17.5,
		height: 17.5,
		positions: [...perimeter54.slice(0, 7), ...perimeter54.slice(11, 20)],
		unassigned: [...perimeter54.slice(7, 11), ...perimeter54.slice(20), ...inner54],
		unplaced: ["17", "18"],
		inferred: true,
		note: "EL71 N3801. Pins 1–7 follow the PCB drawing order. Pins 8–16 estimated from PF09026B. Ground and NC positions unknown.",
	},
	"lp1986-2-2-85v": {
		width: 3,
		height: 3,
		round: true,
		positions: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0], [1, 0]],
		inferred: true,
		note: "CX70 and SL65 pad order matches LP3986. Siemens reverses channel names and grounds pin 4 (NC) on CX65.",
	},
	// KE970 p. 127. U601 and U602 both have the pin 1 mark at bottom right.
	"em-0611": {
		width: 2,
		height: 3,
		positions: [[1, 2], [1, 0], [0, 0], [0, 2]],
		inferred: true,
		note: "Pin 1 marked on the KE970 PCB. Pins 2–4 inferred from the U601/U602 schematic.",
	},
	"exsk0004103": vctcxo,
	"exsk0005603": vctcxo,
	"exsk0007301": vctcxo,
	// Panasonic VS3 PCB, U401 and U103, p. 86.
	"h1d2605b0005": {
		width: 5,
		height: 6.5,
		positions: [[0, 0, 2], [0, 5.5, 2], [3, 5.5, 2], [3, 0, 2]],
		unassigned: [[0, 2], [0, 3.5], [4, 2], [4, 3.5]],
		inferred: true,
		note: "Pin 1 marked by R401 and C409 on the VS3 PCB. Corner order inferred. Four smaller pads are unassigned.",
	},
	"j2fz00000007": {
		width: 11,
		height: 8,
		positions: [
			[1, 7], [3, 7], [5, 7], [7, 7], [9, 7],
			[10, 5.5], [10, 3.5], [10, 1.5],
			[9, 0], [7, 0], [5, 0], [3, 0], [1, 0],
			[0, 1.5], [0, 3.5], [0, 5.5],
			[2, 2.5, 3], [6, 2.5, 3], [2, 4.5, 3], [6, 4.5, 3],
		],
		groundFrom: 17,
		inferred: true,
		note: "Perimeter order inferred from the VS3 pin 1 mark. 17–20 share ground.",
	},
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
		unplaced: ["9", "21"],
		datasheet: { 10: "GND", 15: "GND", 20: "GND" },
		note: "RFMD omits 9 and 21. Pins 10, 15 and 20 connect to the center ground pad.",
	},
	// LG KE970 U304. ON Semiconductor WDFN10, top view.
	"ncp348mtr2g": {
		width: 5,
		height: 5,
		positions: [
			[0, 0], [0, 1], [0, 2], [0, 3], [0, 4],
			[4, 4], [4, 3], [4, 2], [4, 1], [4, 0],
			[1.5, 0, 2, 2.5], [1.5, 3, 2, 2],
		],
		extraPins: { PAD1: "Isolated", PAD2: "IN" },
		datasheet: { 8: "NC", 9: "NC" },
		unplaced: ["11", "12"],
		note: "WDFN10 has no pins 11 or 12. PAD1 is isolated internally. onsemi recommends grounding it. PAD2 connects to 4 and 5.",
	},
	"lp3985itlx-2-5v": lp3985,
	"lp3985itlx-2-9": lp3985,
	"ic-fem-hitachi": n3901,
	"ic-fem-tdk-gsm900-1800-1900": n3901,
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
			...perimeter49,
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
