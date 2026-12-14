import { Component, For, Show } from "solid-js";
import { PackagePads } from "./PackagePads";
import type { PinLayout } from "./footprint";

interface PackageContactsProps {
	layout: PinLayout;
	mirrored: boolean;
}

export const PackageContacts: Component<PackageContactsProps> = (props) => {
	const grid = () => "balls" in props.layout ? props.layout : undefined;
	const pads = () => "areas" in props.layout ? props.layout : undefined;

	return (
		<div
			class="package-contacts"
			classList={{ "package-contacts--bottom": props.mirrored }}
			role="img"
			aria-label={props.mirrored ? "Chip underside" : "PCB pads with chip removed"}
		>
			<Show when={grid()}>{bga =>
				<svg viewBox={`0 0 ${bga().width} ${bga().height}`}>
					<For each={bga().cells}>{(ball, index) =>
						<Show when={bga().balls.has(ball)}>
							<circle
								cx={index() % bga().width + 0.5}
								cy={Math.floor(index() / bga().width) + 0.5}
								r={ball === "A1" ? 0.49 : 0.32}
								fill={ball === "A1" ? "#ffcf55" : "currentColor"}
							/>
						</Show>
					}</For>
				</svg>
			}</Show>
			<Show when={pads()}>{layout =>
				<PackagePads layout={layout()} />
			}</Show>
		</div>
	);
};
