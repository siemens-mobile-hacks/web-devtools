import type { Chip } from "@/api/pmb887x";
import type { PadLayout, PadPosition } from "@/components/Pinout/footprint";
import { type PadTemplate, padTemplates } from "./padTemplates";

interface PadPattern {
	left: number;
	bottom: number;
	right: number;
	exposed: boolean;
}

// Top view, starting at pin 1 on the left and proceeding counterclockwise.
const byPackage: Record<string, PadPattern> = {
	"SOT-23": dual(3),
	"SOT23-5": dual(5),
	"SOT-23-5": dual(5),
	"SON-4": dual(4),
	"SON-5": dual(5),
	"SON5-P-0.50": dual(5),
	"SON-6": dual(6),
	"DFN-6": dual(6),
	"MicroPak-6": dual(6),
	"WDFN-16": dual(16, true),
	"WSON-10": dual(10, true),
	"QFN-8": quad(8),
	"WQFN-24": quad(24),
	"QFN-48": quad(48),
	"VQFN-48": quad(48),
	"SC70-5": dual(5),
	"SC70-6": dual(6),
	"SOT891": dual(6),
	"SOT666": dual(6),
	"SOT-563": dual(6),
	"SON1612-6": dual(6),
	"SOT833": dual(8),
	"8-LEAD US8": dual(8),
	"MSOP": dual(8),
	"2x2 mm MLPD": dual(3),
	"HVSOF5": dual(5, true),
	"HVSOF6": dual(6, true),
	"USP-6B": dual(6, true),
	"TDFN44-16": dual(16, true),
	"PG-VQFN-48": quad(48),
	"P-VQFN-48": quad(48),
};

const byChip: Record<string, PadPattern> = {
	"c0dbzld00001": dual(6, true),
	"c1bb00001078": perimeter(8, 8),
	"cy8c21434": quad(32),
	"cop8tac5xlq8-rom": perimeter(8, 8),
	"bp-filter-2450mhz": dual(6),
	"icve10054e250r201fr": perimeter(4, 1),
	"icve10184e070r100fr": perimeter(4, 1),
	"icve10184e070r101fr": perimeter(4, 1),
	"icve10184e150r101fr": perimeter(4, 1),
	"icve10184e150r500fr": perimeter(4, 1),
	"icve21184e070r100": perimeter(4, 1),
	"icve21184e150r101fr": perimeter(4, 1),
	"hhm1541e1-2450mhz": dual(6),
	"hhm1518a1-1710-1910mhz": dual(6),
	"hhm1524b2-880-915mhz": dual(6),
	"j2ge00000012": dual(6),
	"j2zz00000060": dual(6),
	"max9075exk-t": dual(5),
	"mc74vhc1gt50dft2": dual(5),
	"ncs2200sq2t2g": dual(5),
	"nc7wv16p6x": dual(6),
	"isl6294": dual(8, true),
	"isl6299": dual(10, true),
	"isl9011ircjz-t": dual(10, true),
	"isl9011irjbz-t": dual(10, true),
	"isl9014irjnz": dual(10, true),
	"mic2211-gkbml": dual(10, true),
	"aat2806ixn-4-5-t1": dual(16, true),
	"aat2807aixn-4-5": dual(16, true),
	"rf5222": quad(8),
	"upg2150t5l-e2-a": quad(12),
	"dg2018dn": quad(16),
	"dg2018dn-t1-e4": quad(16),
	"dg2799dn-t1-e4": quad(16),
	"isl8499irz-t": quad(16),
	"si4700": quad(24),
	"si4701": quad(24),
	"max8645y": quad(28),
	"pmb6812-thrml-pad": quad(48),
	"eusy0102802": perimeter(3, 1),
	"pmb6272": quad(40),
	"fsa4157l6x": dual(6),
	"tc7sh08fs": dual(5),
	"nc7wz08l8x": perimeter(3, 1),
	"fsa2257l10x": perimeter(4, 1),
	"fsa2267al10x": perimeter(4, 1),
	"fsa2267l10x": perimeter(4, 1),
	"nlas5223bmnr2g-standard": perimeter(2, 3),
	"nlas5223bmnr2g-reversed": perimeter(2, 3),
};

function dual(count: number, exposed = false): PadPattern {
	return { left: Math.ceil(count / 2), bottom: 0, right: Math.floor(count / 2), exposed };
}

function quad(count: number): PadPattern {
	return perimeter(count / 4, count / 4, true);
}

function perimeter(left: number, bottom: number, exposed = false): PadPattern {
	return { left, bottom, right: left, exposed };
}

function perimeterPads(pattern: PadPattern, pkg?: string): PadTemplate {
	const height = Math.max(pattern.left, pattern.right) + 2;
	let width = height;
	if (pattern.bottom) {
		width = pattern.bottom + 2;
	} else if (!pattern.exposed && pkg !== "2x2 mm MLPD") {
		width = 3;
	}
	const sides = [
		{ count: pattern.left, length: height, startX: 0, startY: 0, dx: 0, dy: 1 },
		{ count: pattern.bottom, length: width, startX: 0, startY: height - 1, dx: 1, dy: 0 },
		{ count: pattern.right, length: height, startX: width - 1, startY: height - 1, dx: 0, dy: -1 },
		{ count: pattern.bottom, length: width, startX: width - 1, startY: 0, dx: -1, dy: 0 },
	];
	const positions: PadPosition[] = [];
	for (const { count, length, startX, startY, dx, dy } of sides) {
		for (let i = 0; i < count; i++) {
			const offset = count === 1 ? (length - 1) / 2 : 1 + i * (length - 3) / (count - 1);
			positions.push([startX + dx * offset, startY + dy * offset]);
		}
	}
	return { width, height, positions, exposed: pattern.exposed };
}

export function padFootprint(id: string, chip: Chip) {
	const pattern = byChip[id] ?? byPackage[chip.package ?? ""];
	const template = padTemplates[id] ?? (pattern && perimeterPads(pattern, chip.package));
	if (!template)
		return;
	let pins = chip.pins;
	if (!pins && template.unnumbered && chip.unnumbered?.length === template.unnumbered.length &&
		template.unnumbered.every(name => chip.unnumbered?.includes(name))) {
		pins = Object.fromEntries(template.unnumbered.map((name, i) => [i + 1, name]));
	}
	if (!pins)
		return;
	const extra = Object.keys(template.extraPins ?? {});
	const count = template.positions.length + (template.exposed ? 1 : 0) - extra.length;
	const unplaced = template.unplaced ?? [];
	const numbers = Array.from({ length: count + unplaced.length }, (_, i) => String(i + 1))
		.filter(number => !unplaced.includes(number));
	const assigned = Object.keys(pins).filter(number => !unplaced.includes(number));
	if (assigned.length !== count && !chip.grouped?.length)
		return;
	for (const number of assigned) {
		if (!numbers.includes(number))
			return;
		if (template.groundFrom && Number(number) >= template.groundFrom && !/^G(?:ND)?-?[0-9]*$/.test(pins[number]))
			return;
	}
	numbers.push(...extra);
	return { ...template, numbers, pins: { ...pins, ...template.extraPins } };
}

export function orientPads(shape: NonNullable<ReturnType<typeof padFootprint>>, rotation: number, mirrored: boolean): PadLayout {
	const { width, height } = shape;
	const sideways = rotation % 180 !== 0;
	const areas = new Map<string, string>();
	const positions = shape.positions.concat(shape.unassigned ?? []);
	for (const [index, position] of positions.entries()) {
		let [x, y, w = 1, h = 1] = position;
		for (let angle = 0; angle < rotation; angle += 90) {
			const extent = angle % 180 ? width : height;
			[x, y, w, h] = [extent - y - h, x, h, w];
		}
		if (mirrored)
			x = (sideways ? height : width) - x - w;
		const row = Math.round(y * 2) + 1;
		const column = Math.round(x * 2) + 1;
		areas.set(shape.numbers[index] ?? `pad-${index}`, `${row} / ${column} / span ${h * 2} / span ${w * 2}`);
	}
	if (shape.exposed)
		areas.set(String(shape.numbers.length), "4 / 4 / -4 / -4");
	return {
		width: sideways ? height : width,
		height: sideways ? width : height,
		cells: Array.from(areas.keys()),
		round: shape.round,
		groundFrom: shape.groundFrom,
		areas,
	};
}
