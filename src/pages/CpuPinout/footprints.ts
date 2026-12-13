import type { Cpu } from "@/api/pmb887x";

const rowNames = "A B C D E F G H J K L M N P R T U V W Y AA AB AC AD AE".split(" ");

const footprints: Record<string, ReturnType<typeof footprint>> = {
	bga293: footprint(19, (x, y) => {
		const radius = Math.max(x, y);
		if (radius >= 5)
			return x !== y || radius >= 7;
		return radius <= 2 && x + y < 4;
	}),
	bga297: footprint(21, (x, y) => Math.max(x, y) >= 8 || Math.max(x, y) <= 4),
	bga345: footprint(25, (x, y) => Math.max(x, y) >= 10 || Math.max(x, y) <= 4),
};

function footprint(size: number, hasBall: (x: number, y: number) => boolean) {
	const center = Math.floor(size / 2);
	const rows = rowNames.slice(0, size);
	const columns = Array.from({ length: size }, (_, i) => i + 1);
	const balls = new Set<string>();
	for (const [i, row] of rows.entries()) {
		for (const column of columns) {
			if (hasBall(Math.abs(column - 1 - center), Math.abs(i - center)))
				balls.add(row + column);
		}
	}
	return { rows, columns, balls };
}

export function orientFootprint(bga: string, rotation: number, mirrored: boolean) {
	const footprint = footprints[bga];
	let columns: (number | string)[] = footprint.columns;
	let rows: (number | string)[] = footprint.rows;
	for (let angle = 0; angle < rotation % 360; angle += 90)
		[columns, rows] = [rows.toReversed(), columns];
	if (mirrored)
		columns = columns.toReversed();

	const cells = rows.flatMap(y => columns.map(x => typeof x === "string" ? `${x}${y}` : `${y}${x}`));
	return { rows, columns, cells, balls: footprint.balls };
}

export function getPackages(cpu: Cpu) {
	return Object.keys(cpu.pinouts).filter(key => footprints[key]);
}
