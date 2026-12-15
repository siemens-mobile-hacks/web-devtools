import { Component, createMemo, createUniqueId, For, JSX, Show } from "solid-js";
import { Form } from "solid-bootstrap";
import { Board, BoardChip } from "@/api/pmb887x";
import type { PinoutSettings } from "@/store/pinoutSettings";
import type { PinLayout } from "./footprint";
import type { PhotoMatch } from "./chipPhotoData";
import { PackagePreview } from "./PackagePreview";
import { Pin, PinDetails } from "./PinDetails";
import { PinDisplay, PinGrid } from "./PinGrid";
import { Pinout } from "./Pinout";
import { groupOrder, pinStyle } from "./pinColors";

interface SignalMapProps {
	pins: Map<string, Pin>;
	layout?: PinLayout;
	children?: JSX.Element;
	settings: PinoutSettings;
	onChange: (patch: Partial<PinoutSettings>) => void;
	device?: BoardChip;
	bsp?: Board;
	legendSize?: number;
	name: string;
	packageName?: string;
	photoMatch?: PhotoMatch;
	selectors: JSX.Element;
	info?: JSX.Element;
}

export const SignalMap: Component<SignalMapProps> = (props) => {
	const gpioId = createUniqueId();
	const unusedId = createUniqueId();
	const testPointsId = createUniqueId();
	const connection = (pin: Pin) => props.device?.pins?.[pin.schematicName ?? pin.name];
	const boardPinList = createMemo(() => props.device?.pins ? Array.from(props.pins.values(), connection) : []);
	const hasUnused = createMemo(() => boardPinList().some(pin => pin?.unused));
	const hasTestPoints = createMemo(() => boardPinList().some(pin => pin?.test_points?.length));
	const showTestPoints = () => hasTestPoints() && props.settings.showTestPoints;
	const gpios = createMemo(() => new Map(props.bsp?.gpios.map(pin => [pin.orig_name, pin])));
	const modes = createMemo(() => {
		const ids = new Set<number>();
		for (const pin of props.pins.values()) {
			for (const alt of pin.gpio?.alt ?? []) {
				if (alt.id > 0)
					ids.add(alt.id);
			}
		}
		return [...ids].sort((a, b) => a - b);
	});
	const hasGpio = createMemo(() => Array.from(props.pins.values()).some(pin => pin.gpio || gpios().has(pin.name)));
	const mode = createMemo(() => modes().includes(props.settings.mode) ? props.settings.mode : 0);
	const signals = createMemo(() => {
		if (!mode())
			return props.pins;

		const result = new Map<string, { name: string; group: string }>();
		for (const pin of props.pins.values()) {
			const alt = pin.gpio?.alt.find(alt => alt.id === mode());
			if (alt)
				result.set(pin.ball, alt);
		}
		return result;
	});
	const legend = createMemo(() => {
		const used = new Set(Array.from(signals().values(), signal => signal.group));
		return [...used].sort((a, b) => groupOrder.indexOf(a) - groupOrder.indexOf(b));
	});

	const emptySlots = createMemo(() => Array.from({ length: (props.legendSize ?? 0) - legend().length }));

	const display = (pin: Pin): PinDisplay => {
		const signal = signals().get(pin.ball);
		const boardPin = connection(pin);
		const gpio = gpios().get(pin.name);
		const alias = gpio?.alias;
		const number = gpio?.id ?? pin.gpio?.id;
		let label = signal?.name;
		if (!mode()) {
			label = pin.group === "Contact" ? pin.ball : alias || pin.name;
		} else if (!signal && boardPin?.unused) {
			label = pin.name;
		}
		return {
			label,
			group: signal?.group,
			number: props.settings.showGpio ? number : undefined,
			alias: !!alias,
			unused: boardPin?.unused,
			outline: props.settings.hideUnused && boardPin?.unused,
			testPoint: showTestPoints() && !!boardPin?.test_points?.length,
			description: [
				pin.ball,
				pin.name,
				pin.schematicName && `Schematic ${pin.schematicName}`,
				alias,
				boardPin?.unused && "Unused",
				boardPin?.test_points?.join(", "),
				number !== undefined && `GPIO ${number}`,
				mode() ? signal?.name ?? `No ALT${mode() - 1}` : undefined,
			].filter(Boolean).join(" · "),
		};
	};

	const renderDetails = (pin: Pin, onClear?: () => void) => (
		<PinDetails
			pin={pin}
			mode={mode()}
			group={signals().get(pin.ball)?.group}
			gpio={gpios().get(pin.name)}
			boardPin={connection(pin)}
			expanded={props.settings.expanded}
			onClear={onClear}
		/>
	);

	return (
		<Pinout
			settings={props.settings}
			onChange={props.onChange}
			selectors={props.selectors}
			disableOrientation={!props.layout}
			toolbar={
				<Form.Select
					size="sm"
					class="d-inline-block w-auto"
					aria-label="Pin function"
					disabled={!modes().length}
					onChange={e => props.onChange({ mode: Number(e.currentTarget.value) })}
				>
					<option value="0" selected={mode() === 0}>Pin names</option>
					<For each={modes()}>{id =>
						<option value={id} selected={mode() === id}>ALT{id - 1}</option>
					}</For>
				</Form.Select>
			}
			options={
				<>
					<div
						class="pinout__switches mb-2 border-top border-bottom"
						role="group"
						aria-label="Pin display"
					>
						<Form.Check
							id={gpioId}
							type="switch"
							label="GPIO numbers"
							class="pinout__switch mb-0"
							disabled={!hasGpio()}
							checked={hasGpio() && props.settings.showGpio}
							onChange={e => props.onChange({ showGpio: e.currentTarget.checked })}
						/>
						<Form.Check
							id={unusedId}
							type="switch"
							label="Hide unused pins"
							class="pinout__switch mb-0"
							disabled={!props.layout || !hasUnused()}
							checked={!!props.layout && hasUnused() && props.settings.hideUnused}
							onChange={e => props.onChange({ hideUnused: e.currentTarget.checked })}
						/>
						<Form.Check
							id={testPointsId}
							type="switch"
							label="Show testpoints"
							class="pinout__switch mb-0"
							disabled={!props.layout || !hasTestPoints()}
							checked={props.layout ? showTestPoints() : hasTestPoints()}
							onChange={e => props.onChange({ showTestPoints: e.currentTarget.checked })}
						/>
					</div>
					<PackagePreview
						name={props.name}
						packageName={props.packageName}
						photoMatch={props.photoMatch}
						layout={props.layout}
						mirrored={!!props.layout && props.settings.mirrored}
						rotation={props.layout ? props.settings.rotation : 0}
					/>
					{props.info}
					<Show when={props.layout}>
						<div class="pinout__legend small mb-1">
							<Show when={modes().length}>
								<span>
									<i class="bi bi-circle-fill me-1 text-secondary"></i>
									{mode() ? `No ALT${mode() - 1}` : "Unmapped"}
								</span>
								<span classList={{ "invisible order-last": !props.bsp }}>
									<i class="bi bi-circle me-1"></i>
									Board alias
								</span>
							</Show>
							<Show when={modes().length || hasUnused() || hasTestPoints()}>
								<span classList={{ "invisible order-last": !hasUnused() }}>
									<i class="pinout__unused-icon me-1"></i>
									Unused
								</span>
								<span classList={{ "invisible order-last": !showTestPoints() }}>
									<i class="bi bi-circle-fill text-primary me-1"></i>
									Test point
								</span>
							</Show>
							<For each={legend()}>{group =>
								<span>
									<i class="pinout__swatch me-1" style={pinStyle(group)}></i>
									{group}
								</span>
							}</For>
							<For each={emptySlots()}>{() =>
								<span aria-hidden="true" />
							}</For>
						</div>
					</Show>
				</>
			}
		>
			<Show when={props.layout} fallback={<div class="pinout__list">{props.children}</div>}>{layout =>
				<Show when={props.pins} keyed>{current =>
					<PinGrid
						pins={current}
						layout={layout()}
						settings={props.settings}
						display={display}
						details={renderDetails}
					/>
				}</Show>
			}</Show>
		</Pinout>
	);
};
