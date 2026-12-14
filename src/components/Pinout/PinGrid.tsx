import { createMemo, createSelector, createSignal, createUniqueId, For, JSX, onCleanup, onMount, Show } from "solid-js";
import { Overlay, Popover } from "solid-bootstrap";
import type { PinLayout } from "./footprint";
import type { PinoutSettings } from "@/store/pinoutSettings";
import { PinLabel } from "./PinLabel";
import { pinStyle } from "./pinColors";

export interface PinDisplay {
	group?: string;
	label?: string;
	description: string;
	unused?: boolean;
	outline?: boolean;
	alias?: boolean;
	testPoint?: boolean;
	number?: number;
}

interface PinGridProps<T> {
	pins: Map<string, T>;
	layout: PinLayout;
	settings: PinoutSettings;
	display: (pin: T) => PinDisplay;
	details: (pin: T, onClear?: () => void) => JSX.Element;
}

export const PinGrid = <T extends { ball: string }>(props: PinGridProps<T>) => {
	const detailsId = createUniqueId();
	const [cursor, setCursor] = createSignal<{ name: string; row: number; column: number }>();
	const [focused, setFocused] = createSignal("");
	const [selected, setSelected] = createSignal<{ pin: T; target: HTMLButtonElement }>();
	const isSelected = createSelector(() => selected()?.pin.ball);
	const preview = () => cursor()?.name ?? focused();
	const isPreviewed = createSelector(preview);
	const active = () => selected()?.pin.ball ?? (props.settings.expanded ? "" : preview());
	const isActive = createSelector(active);
	const grid = () => "balls" in props.layout ? props.layout : undefined;
	const pads = () => "areas" in props.layout ? props.layout : undefined;
	const corner = () => {
		const right = (props.settings.rotation === 90 || props.settings.rotation === 180) !== props.settings.mirrored;
		const bottom = props.settings.rotation >= 180;
		return {
			"--corner": (right ? "right" : "left") + (bottom ? " bottom" : " top"),
			"--angle": ((right ? -1 : 1) * (bottom ? 45 : 135)) + "deg",
		};
	};

	onMount(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key !== "Escape" || event.defaultPrevented || !selected())
				return;
			if (!props.settings.fullPage || props.settings.expanded) {
				event.preventDefault();
				setSelected();
			}
		};
		document.addEventListener("keydown", handleKeyDown);
		onCleanup(() => document.removeEventListener("keydown", handleKeyDown));
	});

	const togglePin = (pin: T, target: HTMLButtonElement) => {
		setSelected(isSelected(pin.ball) ? undefined : { pin, target });
	};

	const clearSelection = () => setSelected();
	const details = createMemo(() => {
		const pin = props.pins.get(active());
		return pin && props.details(pin, selected() ? clearSelection : undefined);
	});

	return (
		<>
			<div class="pinout__area" style={{ "--columns": props.layout.width, "--rows": props.layout.height }}>
				<div
					class="pinout__grid"
					classList={{
						"pinout__grid--package": !!pads(),
						"pinout__grid--round": pads()?.round,
					}}
				>
					<Show
						when={grid()}
						fallback={
							<div
								class="pinout__package"
								classList={{ "pinout__package--board": !props.settings.mirrored }}
							/>
						}
					>{bga =>
						<>
							<div class="pinout__field" style={corner()} />
							<Show when={cursor()}>{position =>
								<>
									<span class="pinout__coordinate">{position().name}</span>
									<span class="pinout__guide" style={{ "grid-row": position().row + 1, "grid-column": "1 / -1" }} />
									<span class="pinout__guide" style={{ "grid-column": position().column + 1, "grid-row": "1 / -1" }} />
								</>
							}</Show>
							<For each={bga().columns}>{(column, index) =>
								<span class="pinout__axis" style={{ "grid-column": index() + 2, "grid-row": 1 }}>{column}</span>
							}</For>
							<For each={bga().rows}>{(row, index) =>
								<span class="pinout__axis" style={{ "grid-row": index() + 2, "grid-column": 1 }}>{row}</span>
							}</For>
						</>
					}</Show>
					<For each={props.layout.cells}>{(name, index) => {
						const row = () => Math.floor(index() / props.layout.width) + 1;
						const column = () => index() % props.layout.width + 1;
						const hasBall = () => grid()?.balls.has(name) ?? true;
						const ground = () => {
							const start = pads()?.groundFrom;
							return start !== undefined && Number(name) >= start;
						};
						const style = () => {
							const layout = pads();
							if (!layout)
								return { "grid-column": column() + 1, "grid-row": row() + 1 };
							return { "grid-area": layout.areas.get(name) };
						};
						return (
							<div
								class="pinout__cell"
								style={style()}
								onMouseEnter={() => setCursor({ name, row: row(), column: column() })}
								onMouseLeave={() => setCursor()}
							>
								<Show when={ground()}>
									<span class="pinout__ball pinout__ball--ground" style={pinStyle("GROUND")}>GND</span>
								</Show>
								<Show
									when={hasBall() && props.pins.get(name)}
									fallback={!ground() && hasBall() && <span class="pinout__ball pinout__ball--unmapped" />}
									keyed
								>{pin => {
									const display = createMemo(() => props.display(pin));
									const outline = () => display().outline;
									const dimmed = () => display().unused && !isSelected(pin.ball) && !isPreviewed(pin.ball);
									return (
										<button
											style={outline() ? undefined : pinStyle(display().group, dimmed())}
											class="pinout__ball"
											classList={{
												"pinout__ball--outline": outline(),
												"pinout__ball--alias": !outline() && display().alias,
												"pinout__ball--unmapped": !display().group,
												"pinout__ball--unused": !outline() && display().unused,
												"pinout__ball--tp": display().testPoint,
											}}
											aria-label={display().description}
											aria-describedby={isActive(pin.ball) ? detailsId : undefined}
											aria-pressed={isSelected(pin.ball)}
											onFocus={e => {
												if (e.currentTarget.matches(":focus-visible"))
													setCursor();
												setFocused(pin.ball);
											}}
											onBlur={() => setFocused("")}
											onClick={e => togglePin(pin, e.currentTarget)}
										>
											<Show when={pads()}>
												<span class="pinout__number" classList={{ "pinout__number--first": name === "1" }}>{name}</span>
											</Show>
											<Show when={!outline()}>
												<Show
													when={display().number !== undefined}
													fallback={
														<Show when={display().label}>{name =>
															<PinLabel name={name()} />
														}</Show>
													}
												>
													{display().number}
												</Show>
											</Show>
										</button>
									);
								}}</Show>
							</div>
						);
					}}</For>
				</div>
			</div>
			<Show when={!props.settings.expanded}>
				<div class="small mt-2" id={detailsId} role="status">
					<Show
						when={details()}
						fallback={
							<div class="border-top pt-2 text-body-secondary">
								Hover over a pin or click to select it.
							</div>
						}
					>
						{details()}
					</Show>
				</div>
			</Show>
			<Show when={props.settings.expanded}>
				<Show when={selected()} keyed>{current =>
					<Overlay
						show
						flip
						rootClose
						placement="auto"
						transition={false}
						offset={[0, 8]}
						target={() => current.target}
						onHide={e => {
							if (e.type !== "click" || !e.composedPath().includes(current.target))
								setSelected();
						}}
					>
						<Popover id={detailsId}>
							{details()}
						</Popover>
					</Overlay>
				}</Show>
			</Show>
		</>
	);
};
