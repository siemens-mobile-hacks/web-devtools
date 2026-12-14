import { PMB887X_DEV_API } from "@/utils/env";

export interface Cpu {
	pinouts: Record<string, Record<string, { balls: string[]; group: string }>>;
	gpios: Record<string, {
		id: number;
		group: string;
		alt: { id: number; name: string; group: string; flags: "I" | "O" | "IO" }[];
	}>;
}

export interface BoardPin {
	unused?: boolean;
	test_points?: string[];
}

export interface BoardChip {
	type: string;
	pins?: Record<string, BoardPin>;
}

export interface PhysicalBoard {
	cpu: string;
	chips: Record<string, BoardChip>;
}

export interface Board {
	cpu: string;
	gpios: { id: number; orig_name: string; alias: string | null; addr: number }[];
}

export interface Metadata {
	cpus: Record<string, Cpu>;
	boards: Record<string, Board>;
}

export interface Chip {
	name: string;
	package?: string;
	pins?: Record<string, string>;
	grouped?: string[];
	unnumbered?: string[];
}

export interface PinoutData {
	metadata: Metadata;
	boards: Record<string, PhysicalBoard>;
	chips: Record<string, Chip>;
}

export async function getPinoutData(): Promise<PinoutData> {
	const [metadata, { boards }, { chips }] = await Promise.all([
		fetchMetadata<Metadata>("metadata.json"),
		fetchMetadata<{ boards: Record<string, PhysicalBoard> }>("boards.json"),
		fetchMetadata<{ chips: Record<string, Chip> }>("chips.json"),
	]);
	return { metadata, boards, chips };
}

async function fetchMetadata<T>(file: string): Promise<T> {
	const response = await fetch(`${PMB887X_DEV_API}/${file}`, { cache: "no-store" });
	if (!response.ok)
		throw new Error(response.statusText);
	return response.json();
}
