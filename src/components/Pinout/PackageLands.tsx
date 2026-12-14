import { Component, For } from "solid-js";
import type { PadPosition } from "./footprint";

export interface LandPattern {
	width: number;
	height: number;
	positions: PadPosition[];
	round?: boolean;
	note?: string;
}

interface PackageLandsProps {
	pattern: LandPattern;
}

export const PackageLands: Component<PackageLandsProps> = (props) => {
	return (
		<div class="package-contacts" role="img" aria-label="PCB pads with unknown pin numbering">
			<svg viewBox={`0 0 ${props.pattern.width} ${props.pattern.height}`} fill="currentColor">
				<For each={props.pattern.positions}>{([x, y, width = 1, height = 1]) =>
					<rect
						x={x + 0.18}
						y={y + 0.18}
						width={width - 0.36}
						height={height - 0.36}
						rx={props.pattern.round ? 0.32 : 0.04}
					/>
				}</For>
			</svg>
		</div>
	);
};
