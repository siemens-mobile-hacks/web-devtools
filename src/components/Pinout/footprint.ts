export type PadPosition = [x: number, y: number, width?: number, height?: number];

export interface Footprint {
	rows: string[];
	columns: number[];
	balls: Set<string>;
}

export interface PadLayout {
	width: number;
	height: number;
	round?: boolean;
	groundFrom?: number;
	areas: Map<string, string>;
	cells: string[];
}

export type PinLayout = ReturnType<typeof orientFootprint> | PadLayout;

export const rowNames = "A B C D E F G H J K L M N P R T U V W Y AA AB AC AD AE".split(" ");

export function ballGrid(width: number, height: number, populated: (x: number, y: number) => boolean): Footprint {
	const rows = rowNames.slice(0, height);
	const columns = Array.from({ length: width }, (_, i) => i + 1);
	const balls = new Set<string>();
	for (const [y, row] of rows.entries()) {
		for (const column of columns) {
			if (populated(column - 1, y))
				balls.add(row + column);
		}
	}
	return { rows, columns, balls };
}

export function orientFootprint(footprint: Footprint, rotation: number, mirrored: boolean) {
	let columns: (number | string)[] = footprint.columns;
	let rows: (number | string)[] = footprint.rows;
	for (let angle = 0; angle < rotation % 360; angle += 90)
		[columns, rows] = [rows.toReversed(), columns];
	if (mirrored)
		columns = columns.toReversed();

	const cells = rows.flatMap(y => columns.map(x => typeof x === "string" ? `${x}${y}` : `${y}${x}`));
	return { width: columns.length, height: rows.length, rows, columns, cells, balls: footprint.balls };
}
