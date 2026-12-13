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

export interface Board {
	pins: Record<string, BoardPin>;
	cpu: string;
	gpios: { orig_name: string; alias: string | null }[];
}

export interface Metadata {
	cpus: Record<string, Cpu>;
	boards: Record<string, Board>;
}

export async function getCpuMetadata(): Promise<Metadata> {
	const response = await fetch(`${PMB887X_DEV_API}/metadata.json`, { cache: "no-store" });
	if (!response.ok)
		throw new Error(response.statusText);
	return response.json();
}
