import { createRoot } from "solid-js";
import { createStore } from "solid-js/store";
import { makePersistedStore } from "@/utils/makePersistedStore";
import { defaultPinoutSettings, PinoutSettings } from "./pinoutSettings";

interface CpuPinoutSettings extends PinoutSettings {
	cpu: string;
	bga: string;
	board: string;
}

const cpuPinoutStore = createRoot(() =>
	makePersistedStore(createStore<CpuPinoutSettings>({
		cpu: "",
		bga: "",
		board: "",
		...defaultPinoutSettings,
	}), { name: "cpuPinout" })
);

export function useCpuPinoutStore() {
	return cpuPinoutStore;
}
