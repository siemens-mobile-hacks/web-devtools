import { Component, createMemo, createSelector, createSignal, createUniqueId, For, onCleanup, onMount, Show } from "solid-js";
import { Button, ButtonGroup, Form, Overlay, Popover } from "solid-bootstrap";
import { Metadata } from "@/api/pmb887x";
import { useCpuPinoutStore } from "@/store/cpuPinoutStore";
import { CpuPackage } from "./CpuPackage";
import { getPackages, orientFootprint } from "./footprints";
import { groupOrder, pinStyle } from "./pinColors";
import { Pin, PinDetails } from "./PinDetails";
import { PinLabel } from "./PinLabel";

interface CpuPinoutProps {
	metadata: Metadata;
	initialCpu: string;
}

export const CpuPinout: Component<CpuPinoutProps> = (props) => {
	const [settings, setSettings] = useCpuPinoutStore();
	const pageLabel = () => settings.fullPage ? "Exit full page" : "Full page";
	const cpu = createMemo(() => {
		const saved = props.metadata.cpus[settings.cpu];
		return saved && getPackages(saved).length ? settings.cpu : props.initialCpu;
	});
	const packages = createMemo(() => getPackages(props.metadata.cpus[cpu()]));
	const bga = createMemo(() => packages().includes(settings.bga) ? settings.bga : packages()[0]);
	const boards = createMemo(() => Object.keys(props.metadata.boards).filter(name => props.metadata.boards[name].cpu === cpu()));
	const board = createMemo(() => boards().includes(settings.board) ? settings.board : "");
	const gpioId = createUniqueId();
	const unusedId = createUniqueId();
	const testPointsId = createUniqueId();
	const detailsId = createUniqueId();
	const [cursor, setCursor] = createSignal<{ name: string; row: number; column: number }>();
	const [focused, setFocused] = createSignal("");
	const [selected, setSelected] = createSignal<{ pin: Pin; target: HTMLButtonElement }>();
	const isSelected = createSelector(() => selected()?.pin.ball);
	const preview = () => cursor()?.name ?? focused();
	const isPreviewed = createSelector(preview);
	const active = () => selected()?.pin.ball ?? (settings.expanded ? "" : preview());
	const isActive = createSelector(active);
	const boardPins = () => props.metadata.boards[board()]?.pins;
	const boardPinList = createMemo(() => Object.values(boardPins() ?? {}));
	const hasUnused = createMemo(() => boardPinList().some(pin => pin.unused));
	const hasTestPoints = createMemo(() => boardPinList().some(pin => pin.test_points?.length));
	const showTestPoints = () => hasTestPoints() && settings.showTestPoints;
	const aliases = createMemo(() => new Map(
		props.metadata.boards[board()]?.gpios.map(pin => [pin.orig_name, pin.alias ?? undefined])
	));
	const pins = createMemo(() => {
		const processor = props.metadata.cpus[cpu()];
		const result = new Map<string, Pin>();
		for (const [name, { balls, group }] of Object.entries(processor.pinouts[bga()])) {
			if (group === "RESERVED")
				continue;
			for (const ball of balls)
				result.set(ball, { ball, name, group, gpio: processor.gpios[name] });
		}
		return result;
	});
	const layout = createMemo(() => orientFootprint(bga(), settings.rotation, settings.mirrored));
	const size = createMemo(() => layout().columns.length);
	const modes = createMemo(() => {
		const ids = new Set<number>();
		for (const pin of pins().values()) {
			for (const alt of pin.gpio?.alt ?? []) {
				if (alt.id > 0)
					ids.add(alt.id);
			}
		}
		return [...ids].sort((a, b) => a - b);
	});
	const mode = createMemo(() => modes().includes(settings.mode) ? settings.mode : 0);
	const signals = createMemo(() => {
		if (!mode())
			return pins();

		const result = new Map<string, { name: string; group: string }>();
		for (const pin of pins().values()) {
			const alt = pin.gpio?.alt.find(alt => alt.id === mode());
			if (alt)
				result.set(pin.ball, alt);
		}
		return result;
	});
	const legendSize = createMemo(() => Math.max(...Object.values(props.metadata.cpus).flatMap(processor =>
		getPackages(processor).map(name => {
			const groups = new Set(Object.values(processor.pinouts[name]).map(pin => pin.group));
			groups.delete("RESERVED");
			return groups.size;
		})
	)));
	const legend = createMemo(() => {
		const used = new Set(Array.from(signals().values(), signal => signal.group));
		return [...used].sort((a, b) => groupOrder.indexOf(a) - groupOrder.indexOf(b));
	});

	const emptySlots = createMemo(() => Array.from({ length: legendSize() - legend().length }));

	onMount(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key !== "Escape" || event.defaultPrevented)
				return;
			if (!settings.fullPage || (settings.expanded && selected())) {
				setSelected();
			} else {
				setSettings("fullPage", false);
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		onCleanup(() => window.removeEventListener("keydown", handleKeyDown));
	});

	const changePackage = (processor: string, name = getPackages(props.metadata.cpus[processor])[0]) => {
		setCursor();
		setFocused("");
		setSelected();
		setSettings({
			cpu: processor,
			bga: name,
			board: processor === cpu() ? board() : "",
		});
		if (mode() !== settings.mode)
			setSettings("mode", 0);
	};

	const rotate = (degrees: number) => {
		const delta = settings.mirrored ? -degrees : degrees;
		setSettings("rotation", angle => (angle + delta + 360) % 360);
	};

	const togglePin = (pin: Pin, target: HTMLButtonElement) => {
		setSelected(isSelected(pin.ball) ? undefined : { pin, target });
	};

	const renderDetails = (pin: Pin) => (
		<PinDetails
			pin={pin}
			mode={mode()}
			group={signals().get(pin.ball)?.group}
			alias={aliases().get(pin.name)}
			boardPin={boardPins()?.[pin.name]}
			expanded={settings.expanded}
			onClear={selected() ? () => setSelected() : undefined}
		/>
	);

	return (
		<div
			class="cpu-pinout"
			classList={{ "cpu-pinout--fitted": !settings.expanded, "cpu-pinout--full-page": settings.fullPage }}
		>
			<Button
				class="cpu-pinout__full-page"
				size="sm"
				variant="outline-secondary"
				title={pageLabel()}
				aria-label={pageLabel()}
				onClick={() => setSettings("fullPage", !settings.fullPage)}
			>
				<i class={settings.fullPage ? "bi bi-fullscreen-exit" : "bi bi-fullscreen"}></i>
			</Button>
			<div class="cpu-pinout__controls clearfix">
				<CpuPackage
					cpu={cpu()}
					layout={layout()}
					mirrored={settings.mirrored}
					rotation={settings.rotation}
				/>
				<div class="cpu-pinout__toolbar mb-1">
					<Form.Select
						size="sm"
						class="d-inline-block w-auto"
						aria-label="CPU"
						onChange={e => changePackage(e.currentTarget.value)}
					>
						<For each={Object.keys(props.metadata.cpus)}>{name =>
							<option value={name} selected={cpu() === name} disabled={!getPackages(props.metadata.cpus[name]).length}>
								{name.toUpperCase()}
							</option>
						}</For>
					</Form.Select>
					<Form.Select
						size="sm"
						class="d-inline-block w-auto"
						aria-label="Package"
						disabled={packages().length === 1}
						onChange={e => changePackage(cpu(), e.currentTarget.value)}
					>
						<For each={packages()}>{name =>
							<option value={name} selected={bga() === name}>{name.toUpperCase()}</option>
						}</For>
					</Form.Select>
					<Form.Select
						size="sm"
						class="cpu-pinout__board d-inline-block"
						aria-label="CPU or board"
						onChange={e => setSettings("board", e.currentTarget.value)}
					>
						<option value="" selected={!board()}>CPU only</option>
						<For each={boards()}>{name =>
							<option value={name} selected={board() === name}>{name}</option>
						}</For>
					</Form.Select>
					<Form.Select
						size="sm"
						class="d-inline-block w-auto"
						aria-label="Pin function"
						onChange={e => setSettings("mode", Number(e.currentTarget.value))}
					>
						<option value="0" selected={mode() === 0}>Pin names</option>
						<For each={modes()}>{id =>
							<option value={id} selected={mode() === id}>ALT{id - 1}</option>
						}</For>
					</Form.Select>
					<ButtonGroup size="sm" aria-label="Orientation">
						<Button
							variant="outline-secondary"
							aria-label="Rotate left"
							title="Rotate left"
							onClick={() => rotate(-90)}
						>
							<i class="bi bi-arrow-counterclockwise"></i>
						</Button>
						<Button
							variant="outline-secondary"
							aria-label="Rotate right"
							title="Rotate right"
							onClick={() => rotate(90)}
						>
							<i class="bi bi-arrow-clockwise"></i>
						</Button>
						<Button
							variant="outline-secondary"
							title={settings.mirrored ? "Show PCB pads from above" : "Show balls on the underside of the chip"}
							active={settings.mirrored}
							aria-pressed={settings.mirrored}
							onClick={() => setSettings("mirrored", !settings.mirrored)}
						>
							<i class="bi bi-symmetry-vertical me-1"></i>
							Mirror
						</Button>
					</ButtonGroup>
					<Button
						size="sm"
						variant="outline-secondary"
						onClick={() => setSettings("expanded", !settings.expanded)}
					>
						{settings.expanded ? "Fit to screen" : "Full width"}
					</Button>
				</div>
				<div
					class="cpu-pinout__switches mb-1 border-top border-bottom"
					role="group"
					aria-label="Pin display"
				>
					<Form.Check
						id={gpioId}
						type="switch"
						label="GPIO numbers"
						class="cpu-pinout__switch mb-0"
						checked={settings.showGpio}
						onChange={e => setSettings("showGpio", e.currentTarget.checked)}
					/>
					<Form.Check
						id={unusedId}
						type="switch"
						label="Hide unused pins"
						class="cpu-pinout__switch mb-0"
						disabled={!hasUnused()}
						checked={hasUnused() && settings.hideUnused}
						onChange={e => setSettings("hideUnused", e.currentTarget.checked)}
					/>
					<Form.Check
						id={testPointsId}
						type="switch"
						label="Show testpoints"
						class="cpu-pinout__switch mb-0"
						disabled={!hasTestPoints()}
						checked={showTestPoints()}
						onChange={e => setSettings("showTestPoints", e.currentTarget.checked)}
					/>
				</div>
				<div class="cpu-pinout__legend small mb-1">
					<span>
						<i class="bi bi-circle-fill me-1 text-secondary"></i>
						{mode() ? `No ALT${mode() - 1}` : "Unmapped"}
					</span>
					<span classList={{ "invisible order-last": !board() }}>
						<i class="bi bi-circle me-1"></i>
						Board alias
					</span>
					<span classList={{ "invisible order-last": !hasUnused() }}>
						<i class="cpu-pinout__unused-icon me-1"></i>
						Unused
					</span>
					<span classList={{ "invisible order-last": !showTestPoints() }}>
						<i class="bi bi-circle-fill text-primary me-1"></i>
						Test point
					</span>
					<For each={legend()}>{group =>
						<span>
							<i class="cpu-pinout__swatch me-1" style={pinStyle(group)}></i>
							{group}
						</span>
					}</For>
					<For each={emptySlots()}>{() =>
						<span aria-hidden="true" />
					}</For>
				</div>
			</div>
			<div class="cpu-pinout__area">
				<div class="cpu-pinout__grid" style={{ "--size": size() }}>
					<div
						class="cpu-pinout__field"
						style={{ transform: `scaleX(${settings.mirrored ? -1 : 1}) rotate(${settings.rotation}deg)` }}
					/>
					<Show when={cursor()}>{position => <>
						<span class="cpu-pinout__coordinate">{position().name}</span>
						<span class="cpu-pinout__guide" style={{ "grid-row": position().row + 1, "grid-column": "1 / -1" }} />
						<span class="cpu-pinout__guide" style={{ "grid-column": position().column + 1, "grid-row": "1 / -1" }} />
					</>}</Show>
					<For each={layout().columns}>{(column, index) =>
						<span class="cpu-pinout__axis" style={{ "grid-column": index() + 2, "grid-row": 1 }}>{column}</span>
					}</For>
					<For each={layout().rows}>{(row, index) =>
						<span class="cpu-pinout__axis" style={{ "grid-row": index() + 2, "grid-column": 1 }}>{row}</span>
					}</For>
					<For each={layout().cells}>{(name, index) => {
						const row = () => Math.floor(index() / size()) + 1;
						const column = () => index() % size() + 1;
						const hasBall = () => layout().balls.has(name);
						return (
							<div
								class="cpu-pinout__cell"
								style={{ "grid-column": column() + 1, "grid-row": row() + 1 }}
								onMouseEnter={() => setCursor({ name, row: row(), column: column() })}
								onMouseLeave={() => setCursor()}
							>
								<Show
									when={hasBall() && pins().get(name)}
									fallback={hasBall() && <span class="cpu-pinout__ball cpu-pinout__ball--unmapped" />}
									keyed
								>{pin => {
									const signal = () => signals().get(pin.ball);
									const boardPin = () => boardPins()?.[pin.name];
									const unused = () => boardPin()?.unused;
									const outline = () => settings.hideUnused && unused();
									const dimmed = () => unused() && !isSelected(pin.ball) && !isPreviewed(pin.ball);
									const alias = () => aliases().get(pin.name);
									const label = () => {
										if (!mode())
											return alias() || pin.name;
										if (!signal() && unused())
											return pin.name;
										return signal()?.name;
									};
									const description = () => [
										pin.ball,
										pin.name,
										alias(),
										unused() && "Unused",
										boardPin()?.test_points?.join(", "),
										pin.gpio && `GPIO ${pin.gpio.id}`,
										mode() ? signal()?.name ?? `No ALT${mode() - 1}` : undefined,
									].filter(Boolean).join(" · ");
									return (
										<button
											style={outline() ? undefined : pinStyle(signal()?.group, dimmed())}
											class="cpu-pinout__ball"
											classList={{
												"cpu-pinout__ball--outline": outline(),
												"cpu-pinout__ball--alias": !outline() && !!alias(),
												"cpu-pinout__ball--unmapped": !signal(),
												"cpu-pinout__ball--unused": !outline() && unused(),
												"cpu-pinout__ball--tp": showTestPoints() && !!boardPin()?.test_points?.length,
											}}
											aria-label={description()}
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
											<Show when={!outline()}>
												<Show
													when={settings.showGpio && pin.gpio}
													fallback={
														<Show when={label()}>{name =>
															<PinLabel name={name()} />
														}</Show>
													}
												>{gpio => gpio().id}</Show>
											</Show>
										</button>
									);
								}}</Show>
							</div>
						);
					}}</For>
				</div>
			</div>
			<Show when={!settings.expanded}>
				<div class="small mt-2" id={detailsId} role="status">
					<Show
						when={pins().get(active())}
						keyed
						fallback={
							<div class="border-top pt-2 text-body-secondary">
								Hover over a pin or click to select it.
							</div>
						}
					>{pin => renderDetails(pin)}</Show>
				</div>
			</Show>
			<Show when={settings.expanded}>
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
							{renderDetails(current.pin)}
						</Popover>
					</Overlay>
				}</Show>
			</Show>
		</div>
	);
};
