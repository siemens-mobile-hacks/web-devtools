import { createRoot } from "solid-js";
import { createStore } from "solid-js/store";
import { makePersistedStore } from "@/utils/makePersistedStore";

interface CpuPinoutSettings {
	cpu: string;
	bga: string;
	board: string;
	mode: number;
	showGpio: boolean;
	hideUnused: boolean;
	showTestPoints: boolean;
	expanded: boolean;
	fullPage: boolean;
	rotation: number;
	mirrored: boolean;
}

const cpuPinoutStore = createRoot(() =>
	makePersistedStore(createStore<CpuPinoutSettings>({
		cpu: "",
		bga: "",
		board: "",
		mode: 0,
		showGpio: false,
		hideUnused: false,
		showTestPoints: false,
		expanded: false,
		fullPage: false,
		rotation: 0,
		mirrored: false,
	}), { name: "cpuPinout" })
);

export function useCpuPinoutStore() {
	return cpuPinoutStore;
}
