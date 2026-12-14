import { Component, For, Show } from "solid-js";
import { Board, BoardPin, Cpu } from "@/api/pmb887x";
import { PinSummary } from "./PinSummary";

export interface Pin {
	ball: string;
	name: string;
	schematicName?: string;
	group: string;
	gpio?: Cpu["gpios"][string];
}

interface PinDetailsProps {
	pin: Pin;
	group?: string;
	mode: number;
	gpio?: Board["gpios"][number];
	boardPin?: BoardPin;
	expanded: boolean;
	onClear?: () => void;
}

const directions = {
	I: { label: "In", color: "info" },
	O: { label: "Out", color: "success" },
	IO: { label: "In/out", color: "secondary" },
};

export const PinDetails: Component<PinDetailsProps> = (props) => {
	const subtitle = () => {
		const label = props.group ?? `No ALT${props.mode - 1}`;
		const id = props.gpio?.id ?? props.pin.gpio?.id;
		if (id === undefined)
			return label;
		const address = props.gpio ? ` · 0x${props.gpio.addr.toString(16).toUpperCase()}` : "";
		return `${label} · GPIO ${id}${address}`;
	};

	return (
		<PinSummary
			ball={props.pin.ball}
			name={props.pin.name}
			group={props.group}
			unused={props.boardPin?.unused}
			subtitle={subtitle()}
			expanded={props.expanded}
			onClear={props.onClear}
		>
			<Show when={props.pin.schematicName}>{name =>
				<div class="d-flex flex-wrap justify-content-between gap-1 px-2 py-1 border-top">
					<span class="text-body-secondary">Schematic</span>
					<strong class="font-monospace text-break">{name()}</strong>
				</div>
			}</Show>
			<Show when={props.gpio?.alias}>{alias =>
				<div class="d-flex flex-wrap justify-content-between gap-1 px-2 py-1 border-top">
					<span class="text-body-secondary">Board alias</span>
					<strong class="font-monospace text-break">{alias()}</strong>
				</div>
			}</Show>
			<Show when={props.boardPin?.test_points?.join(", ")}>{points =>
				<div class="d-flex flex-wrap justify-content-between gap-1 px-2 py-1 border-top">
					<span class="text-body-secondary">
						<i class="bi bi-circle-fill text-primary me-1"></i>
						Test points
					</span>
					<strong class="font-monospace text-break">{points()}</strong>
				</div>
			}</Show>
			<Show when={props.pin.gpio?.alt.length}>
				<table class="table table-sm align-middle mb-0 border-top">
					<thead>
						<tr>
							<th scope="col" class="ps-2">
								Mode
							</th>
							<th scope="col">
								Function
							</th>
							<th scope="col" class="text-end pe-2">
								I/O
							</th>
						</tr>
					</thead>
					<tbody>
						<For each={props.pin.gpio?.alt}>{alt => {
							const direction = directions[alt.flags];
							return (
								<tr
									class="pin-details__row"
									classList={{ "table-primary": props.mode > 0 && props.mode === alt.id }}
								>
									<th scope="row" class="ps-2">
										{alt.id === 0 ? "GPIO" : `ALT${alt.id - 1}`}
									</th>
									<td class="font-monospace text-break">
										{alt.id === 0 ? "General purpose" : alt.name}
									</td>
									<td class="text-end pe-2">
										<span class={`badge bg-${direction.color}-subtle text-${direction.color}-emphasis`}>
											{direction.label}
										</span>
									</td>
								</tr>
							);
						}}</For>
					</tbody>
				</table>
			</Show>
		</PinSummary>
	);
};
