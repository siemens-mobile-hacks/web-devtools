import { Component, Show } from "solid-js";
import type { ChipPhoto } from "./chipPhotoData";

interface PackageMarkingProps {
	photo: ChipPhoto;
}

export const PackageMarking: Component<PackageMarkingProps> = (props) => {
	const ratio = () => props.photo.ratio ?? 1;
	const width = () => 100 * Math.min(1, ratio());
	const height = () => 100 / Math.max(1, ratio());
	const inset = () => props.photo.die ? 13 : 0;
	const labelWidth = () => width() - 2 * inset() - 6;
	const ink = () => props.photo.die ? "#21252b" : "#f4f6fa";

	return (
		<svg viewBox="-50 -50 100 100" aria-hidden="true">
			<g
				transform={`rotate(${props.photo.angle})`}
				fill={ink()}
				font-family="Arial, sans-serif"
				text-anchor="middle"
			>
				<rect
					x={-width() / 2}
					y={-height() / 2}
					width={width()}
					height={height()}
					rx="2"
					fill={props.photo.die ? "#294638" : "#252931"}
				/>
				<Show when={props.photo.die}>
					<rect x="-37" y="-37" width="74" height="74" rx="4" fill="#cbd1d7" stroke="#181d21" stroke-width="4" />
				</Show>
				<text
					y="-4"
					font-size={String(Math.min(24, labelWidth() * 1.65 / props.photo.brand.length))}
					font-weight="bold"
				>
					{props.photo.brand}
				</text>
				<text
					y="14"
					font-size={String(Math.min(18, labelWidth() * 1.6 / props.photo.marking.length))}
					font-family="monospace"
					font-weight="bold"
				>
					{props.photo.marking}
				</text>
				<circle
					cx={(props.photo.angle < 0 ? 1 : -1) * (width() / 2 - inset() - 8)}
					cy={(props.photo.angle === 90 ? 1 : -1) * (height() / 2 - inset() - 8)}
					r="4"
					fill="#ffcf55"
				/>
			</g>
		</svg>
	);
};
