import { Component, Show } from "solid-js";
import { getPackages } from "@/components/Pinout/cpuFootprints";
import { PinoutLoader } from "@/components/Pinout/PinoutLoader";
import { CpuPinout } from "./CpuPinout";

const CpuPinoutPage: Component = () => {
	return (
		<PinoutLoader>{data =>
			<Show
				when={Object.keys(data.metadata.cpus).find(name => getPackages(data.metadata.cpus[name]).length)}
				fallback="No pinout data available."
				keyed
			>{initialCpu =>
				<CpuPinout data={data} initialCpu={initialCpu} />
			}</Show>
		}</PinoutLoader>
	);
};

export default CpuPinoutPage;
