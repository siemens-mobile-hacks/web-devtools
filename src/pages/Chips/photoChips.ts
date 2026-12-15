import type { Chip } from "@/api/pmb887x";
import { ballGrid, Footprint } from "@/components/Pinout/footprint";
import { ChipPhoto, cpuPhotos, PhotoMatch } from "@/components/Pinout/chipPhotoData";
import { chipFootprint } from "./chipPins";

type Sample = ChipPhoto & { name: string } & (
	{ package: string; grid?: Footprint } | { package?: undefined; grid: Footprint }
);

// Component side with the index corner at the upper left.
const d1094db = [
	"##############",
	"#.####.#.#.#.#",
	"########.###.#",
	"#.#.#.##.#.###",
	"######..####.#",
	"#.#.##..##.#.#",
	"####..##..####",
	"#.##..##..##.#",
	"###.##..##.###",
	"#.####..####.#",
	"#.#.#.##.#.###",
	"############.#",
	"#.#.#.#.#.#.##",
	"##############",
];
const bga48 = ballGrid(6, 8, () => true);
const bga64 = ballGrid(8, 8, () => true);
const sram = { top: [706], bottom: [707], angle: 90 as const, grid: bga48 };
const epsonB02: ChipPhoto = {
	brand: "EPSON", marking: "D137162B1", top: [646, 647], bottom: [648], angle: 0,
	note: "S1D13716B02B100 sample. The L/LF variant is unconfirmed.",
};
const samples: Record<string, Sample> = {
	twigo2: {
		name: "TWIGO2 V22", brand: "ST", marking: "TWIGO2", top: [625], bottom: [626, 627], angle: 90, grid: bga64,
		reference: "Power management · 8 × 8 BGA", note: "C45 D361 has the same grid. The exact model is unconfirmed.",
	},
	d1094db: {
		name: "Dialog D1094DB", brand: "Dialog", marking: "D1094DB", top: [663], bottom: [664, 665], angle: 0,
		package: "14 × 14 BGA", note: "D11, E13 and K13 differ from the D1094DA pin list.",
		grid: ballGrid(14, 14, (x, y) => d1094db[y][x] === "#"),
	},
	"28f640j3a120": {
		name: "Intel 28F640J3A120", brand: "Intel", marking: "28F640J3A", top: [666], bottom: [667], angle: 0,
		reference: "StrataFlash · 64 Mbit NOR flash",
		ratio: 0.77, grid: bga64, package: "Easy BGA64",
	},
	"s99-50085": {
		name: "Spansion S99-50085", brand: "Spansion", marking: "S99-50085", top: [668], bottom: [669], angle: 90,
		ratio: 1.5, package: "QUAD+ 88",
	},
	m39p0r9070e0: {
		name: "ST M39P0R9070E0", brand: "ST", marking: "M39P0R907", top: [678], bottom: [679, 680, 681], angle: 90,
		ratio: 11 / 9, package: "TFBGA105",
	},
	d0950eb: {
		name: "Dialog D0950EB", brand: "Dialog", marking: "D0950EB", top: [688], bottom: [689], angle: 0,
		reference: "Salzburg D0950 family · A60 / C60 / MC60 / C61 D361",
		grid: ballGrid(9, 9, () => true),
	},
	pmb7850: {
		name: "PMB7850 E", brand: "Infineon", marking: "PMB 7850 E", top: [690], bottom: [691], angle: 90,
		reference: "E-GOLD+ V3 · A60 / C60 / MC60 / C61 D171", note: "V3.1H M42 on the sides, D12 in the middle.",
		package: "P-LFBGA-208", grid: ballGrid(17, 17, (x, y) => Math.max(Math.abs(x - 8), Math.abs(y - 8)) >= 5),
	},
	"71pl032j": {
		name: "Spansion S71PL032JA0", brand: "Spansion", marking: "71PL032JA0", top: [694], bottom: [695], angle: 90,
		reference: "Flash + pSRAM · S71PL-J",
		ratio: 9 / 7, package: "FBGA56", note: "Likely S71PL032JA0BFW0F. The suffix is faint.",
		grid: ballGrid(8, 8, (x, y) => {
			const dx = Math.abs(x - 3.5);
			const dy = Math.abs(y - 3.5);
			return Math.max(dx, dy) > 0.5 && Math.min(dx, dy) < 3.5;
		}),
	},
	m59dr008e: {
		name: "ST M59DR008E120ZB6", brand: "ST", marking: "M59DR008E", top: [697], bottom: [698], angle: 90, grid: bga48,
		reference: "8 Mbit NOR flash · 120 ns", package: "FBGA48",
	},
	m28w160bt: {
		name: "ST M28W160BT100ZB6", brand: "ST", marking: "M28W160BT", top: [702], bottom: [703], angle: 90, grid: bga48,
		reference: "16 Mbit NOR flash · 100 ns", package: "FBGA48",
	},
	f320c3td: {
		name: "Intel F320C3TD", brand: "Intel", marking: "F320C3TD", top: [704], bottom: [705], angle: 90, grid: bga48,
		reference: "Intel C3 · 32 Mbit NOR flash",
	},
	k6f2016u4e: {
		...sram, name: "Samsung K6F2016U4E", brand: "SEC", marking: "K6F2016U4E", ratio: 1.2, note: "Top left in the group photo.",
		reference: "2 Mbit SRAM · 128K × 16", package: "TBGA48",
	},
	k6f1616u6: {
		...sram, name: "Samsung K6F1616U6", brand: "SEC", marking: "K6F1616U6", ratio: 1.2, note: "Lower left in the group photo. Likely K6F1616U6C, final letter unclear.",
		reference: "16 Mbit SRAM · A38 U201 uses K6F1616U6A", package: "FBGA48",
	},
	hyuf621al: {
		...sram, name: "Hyundai HY62UF16201A", brand: "HY", marking: "HYUF621AL", ratio: 1.35, note: "Right in the group photo. Identification based on the HYUF621AL marking.",
		reference: "2 Mbit SRAM · 128K × 16",
	},
	pmb6850: {
		name: "PMB6850 E", brand: "Infineon", marking: "PMB 6850 E", top: [708], bottom: [709], angle: 90,
		reference: "E-GOLD · C45 D100", note: "V2.1D M34",
		grid: ballGrid(15, 15, (x, y) => Math.max(Math.abs(x - 7), Math.abs(y - 7)) >= 3),
	},
	"6408w30t": {
		name: "Intel RD28F6408W30T", brand: "Intel", marking: "6408W30T", top: [712], bottom: [713], angle: -90,
		reference: "64 Mbit flash + 8 Mbit SRAM", package: "Stacked CSP",
		note: "80 central positions and 16 corner contacts marked DU (do not use).",
		ratio: 1.75, grid: ballGrid(8, 14, (x, y) => x < 2 || x >= 6 || (y >= 2 && y < 12)),
	},
	hy5s2b6dl: {
		name: "Hynix HY5S2B6DL", brand: "hynix", marking: "HY5S2B6DL", top: [714], bottom: [715], angle: 90,
		package: "FBGA54",
	},
	pmb7860: {
		name: "PMB7860", brand: "7860", marking: "11E AK", top: [718, 723], bottom: [719], angle: 90, die: true,
		reference: "E-GOLDlite · A70 / A75 D171",
		package: "LF2BGA-201", note: "D1 is part of the layout. Its ball appears missing on this sample.",
		grid: ballGrid(15, 15, (x, y) => Math.max(Math.abs(x - 7), Math.abs(y - 7)) !== 3),
	},
	pmb7880: {
		name: "PMB7880", brand: "7880", marking: "1.3G 5N", top: [721, 723], bottom: [720], angle: 90, die: true,
		reference: "E-GOLDvoice · KT618 U201",
		package: "SG-LF2BGA-189-1",
		grid: ballGrid(15, 15, (x, y) => {
			const dx = Math.abs(x - 7);
			const dy = Math.abs(y - 7);
			const radius = Math.max(dx, dy);
			return radius !== 3 && !(radius === 5 && Math.min(dx, dy) >= 4);
		}),
	},
	d137100c1: {
		name: "Epson S1D13710B00C100", brand: "EPSON", marking: "D137100C1", top: [725], bottom: [726], angle: 90, die: true,
		grid: ballGrid(14, 14, (x, y) => Math.max(Math.abs(x - 6.5), Math.abs(y - 6.5)) > 2.5 || (x === 4 && y === 4)),
	},
};

const memoryPrefixes = ["flash", "ram", "sdram", "sram", "k4m", "pf38f", "rd48f", "rz38f", "jz48f"];
const modelPhotos: Record<string, ChipPhoto> = {
	...samples,
	"s1d13716b02-l": epsonB02,
	"s1d13716b02-lf": epsonB02,
	w2182: { brand: "ATI", marking: "215W2182AKA22G", top: [650], bottom: [651], angle: 90 },
	...cpuPhotos,
	pf38f4460lvytb0: { brand: "Intel", marking: "4460LVYTB", top: [685], bottom: [686], angle: -90, ratio: 1.4 },
};

export const photoChips: Record<string, Chip & { grid?: Footprint }> = Object.fromEntries(
	Object.entries(samples).map(([id, sample]) => [id, {
		name: sample.name,
		package: sample.package ?? `BGA${sample.grid.balls.size}`,
		grid: sample.grid,
	}])
);

function packageExample(id: string, chip: Chip) {
	const pkg = chip.package?.toLowerCase();
	if (/^(mozart|dialog|twigo)/.test(id)) {
		switch (pkg) {
			case "bga196":
				return samples.d1094db;
			case "bga81":
				return samples.d0950eb;
			case "bga64":
				return samples.twigo2;
		}
	}
	if (id.startsWith("s1d13716") && pkg === "pfbga112")
		return epsonB02;
	if (id.startsWith("s1d13732") && pkg === "fcbga160")
		return samples.d137100c1;

	if (!memoryPrefixes.some(prefix => id.startsWith(prefix)) && !/^(?:\d+x)?\d+(?:mb|f)-/.test(id))
		return;

	switch (pkg) {
		case "quad+ 88":
			return samples["s99-50085"];
		case "fbga54":
			return samples.hy5s2b6dl;
		case "scsp103":
		case "bga103":
			return modelPhotos.pf38f4460lvytb0;
		case "scsp105":
		case "tfbga105":
			return samples.m39p0r9070e0;
		case "bga": {
			const grid = chipFootprint("tfbga105");
			const balls = Object.keys(chip.pins ?? {});
			if (grid && balls.length === grid.balls.size && balls.every(ball => grid.balls.has(ball)))
				return samples.m39p0r9070e0;
		}
	}
}

export function matchPhoto(id: string, chip: Chip): PhotoMatch | undefined {
	const model = modelPhotos[id];
	if (model)
		return { type: "strict", photo: model };
	const example = packageExample(id, chip);
	if (example)
		return { type: "weak", photo: example };
}
