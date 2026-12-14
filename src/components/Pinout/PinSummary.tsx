import { Component, JSX, Show } from "solid-js";
import { pinStyle } from "./pinColors";

interface PinSummaryProps {
	ball: string;
	name: string;
	group?: string;
	unused?: boolean;
	subtitle: string;
	expanded: boolean;
	onClear?: () => void;
	children?: JSX.Element;
}

export const PinSummary: Component<PinSummaryProps> = (props) => {
	return (
		<div class="pin-details rounded overflow-hidden" classList={{ border: !props.expanded }}>
			<div class="d-flex align-items-center gap-2 p-2 bg-body-tertiary">
				<strong class="pin-details__ball" style={pinStyle(props.group)}>{props.ball}</strong>
				<div class="text-break">
					<strong class="font-monospace fs-6">{props.name}</strong>
					<Show when={props.unused}>
						<span class="badge text-bg-secondary ms-1">Unused</span>
					</Show>
					<div class="text-body-secondary">
						{props.subtitle}
					</div>
				</div>
				<Show when={props.onClear}>
					<button type="button" class="btn-close ms-auto" aria-label="Clear selection" onClick={props.onClear} />
				</Show>
			</div>
			{props.children}
		</div>
	);
};
