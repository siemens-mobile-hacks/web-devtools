import "./ChipsPage.scss";
import { Component, Show } from "solid-js";
import { PinoutLoader } from "@/components/Pinout/PinoutLoader";
import { Chips } from "./Chips";

const ChipsPage: Component = () => {
	return (
		<PinoutLoader>{data =>
			<Show when={Object.keys(data.chips)[0]} fallback="No chips available." keyed>{first =>
				<Chips data={data} initialChip={first} />
			}</Show>
		}</PinoutLoader>
	);
};

export default ChipsPage;
