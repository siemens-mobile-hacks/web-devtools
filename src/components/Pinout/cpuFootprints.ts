import type { Cpu } from "@/api/pmb887x";
import { ballGrid, Footprint } from "./footprint";

export const footprints: Record<string, Footprint> = {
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
	return ballGrid(size, size, (x, y) => hasBall(Math.abs(x - center), Math.abs(y - center)));
}

export function getPackages(cpu: Cpu) {
	return Object.keys(cpu.pinouts).filter(key => footprints[key]);
}
