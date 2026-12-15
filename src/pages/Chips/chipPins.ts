import { ballGrid, Footprint, rowNames } from "@/components/Pinout/footprint";

// D5400 on the C81 PCB, viewed from the component side.
const w2182 = [
	".#################.",
	"###################",
	"#................##",
	"#..#############.##",
	"##.##.##########.##",
	...Array(8).fill("##.##.#######.##..#"),
	"##.##.........##..#",
	"##.#############..#",
	"#..#############..#",
	"#.................#",
	"###################",
	".#################.",
];

const grid105 = ballGrid(9, 12, (x, y) => !(x === 3 && y === 4) && !(x === 4 && (y === 5 || y === 6)));

const chipPackages: Partial<Record<string, Footprint>> = {
	"quad+ 88": ballGrid(8, 12, (x, y) => (y > 0 && y < 11) || x < 2 || x > 5),
	scsp103: ballGrid(9, 12, (x, y) => !(x === 3 && y === 4) && !(x === 4 && y >= 4 && y <= 7)),
	scsp105: grid105,
	tfbga105: grid105,
	fbga54: ballGrid(9, 9, x => x < 3 || x > 5),
	pfbga112: ballGrid(11, 11, (x, y) => Math.max(Math.abs(x - 5), Math.abs(y - 5)) > 1),
	bga100: ballGrid(10, 10, () => true),
	bga196: ballGrid(14, 14, () => true),
	bga259: ballGrid(19, 19, (x, y) => w2182[y][x] === "#"),
};

export function chipGroup(name: string) {
	if (/^(?:GND|VSS)(?:-?\d+|_.*)?$/i.test(name) || /^(?:[ABDP]|RF_?|SW)GND\d*$/i.test(name))
		return "GROUND";
	if (/^(?:VCC|VDD)(?:\d+|_.*)?$/i.test(name))
		return "POWER";
	if (/^NC\d*$/i.test(name))
		return "NC";
	return "Signal";
}

export function chipFootprint(pkg: string, pins?: Record<string, string>): Footprint | undefined {
	const template = chipPackages[pkg];
	if (template && Object.entries(pins ?? {}).every(([ball, name]) => name === "?" || template.balls.has(ball)))
		return template;

	const balls = new Set(Object.keys(pins ?? {}));
	let height = 0;
	let width = 0;
	for (const ball of balls) {
		const match = /^([A-Z]+)([1-9]\d*)$/.exec(ball);
		if (!match)
			return;
		const row = rowNames.indexOf(match[1]);
		if (row < 0)
			return;
		height = Math.max(height, row + 1);
		width = Math.max(width, Number(match[2]));
	}
	if (!height)
		return;
	return {
		rows: rowNames.slice(0, height),
		columns: Array.from({ length: width }, (_, index) => index + 1),
		balls,
	};
}
