import { createRoot } from "solid-js";
import { createStore } from "solid-js/store";
import { defaultPinoutSettings, PinoutSettings } from "./pinoutSettings";
import { makePersistedStore } from "@/utils/makePersistedStore";

interface ChipsSettings extends PinoutSettings {
	chip: string;
	board: string;
	reference: string;
}

const chipsStore = createRoot(() =>
	makePersistedStore(createStore<ChipsSettings>({
		chip: "",
		board: "",
		reference: "",
		...defaultPinoutSettings,
	}), { name: "chips" })
);

export function useChipsStore() {
	return chipsStore;
}
