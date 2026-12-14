import { Component, For } from "solid-js";
import type { PadLayout } from "./footprint";

interface PackagePadsProps {
	layout: PadLayout;
}

export const PackagePads: Component<PackagePadsProps> = (props) => {
	return (
		<div class="package-pads" classList={{ "package-pads--round": props.layout.round }}>
			<For each={props.layout.cells}>{name =>
				<span class="package-pads__pad" style={{ "grid-area": props.layout.areas.get(name) }} />
			}</For>
		</div>
	);
};
