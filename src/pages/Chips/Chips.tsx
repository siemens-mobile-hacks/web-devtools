import { Component, createMemo, For, Show } from "solid-js";
import { Form } from "solid-bootstrap";
import { PinoutData } from "@/api/pmb887x";
import { footprints } from "@/components/Pinout/cpuFootprints";
import { orientFootprint } from "@/components/Pinout/footprint";
import { Pin } from "@/components/Pinout/PinDetails";
import { pinStyle } from "@/components/Pinout/pinColors";
import { SignalMap } from "@/components/Pinout/SignalMap";
import { useChipsStore } from "@/store/chipsStore";
import { ChipPicker } from "./ChipPicker";
import { chipFootprint, chipGroup } from "./chipPins";
import { orientPads, padFootprint } from "./padFootprints";
import { matchPhoto, photoChips } from "./photoChips";

interface ChipsProps {
	data: PinoutData;
}

export const Chips: Component<ChipsProps> = (props) => {
	const [settings, setSettings] = useChipsStore();
	const board = () => props.data.boards[settings.board];
	const reference = () => board()?.chips[settings.reference] ? settings.reference : board()?.cpu;
	const device = () => board()?.chips[reference()];
	const catalog = createMemo(() => ({ ...photoChips, ...props.data.chips }));
	const initialChip = createMemo(() => Object.keys(props.data.chips)[0] ?? Object.keys(photoChips)[0]);
	const catalogId = () => catalog()[settings.chip] ? settings.chip : initialChip();
	const chipId = () => device()?.type ?? catalogId();
	const chip = createMemo(() => catalog()[chipId()]);
	const photos = createMemo(() => Object.fromEntries(
		Object.entries(catalog()).map(([id, part]) => [id, matchPhoto(id, part)])
	));
	const photoMatch = () => photos()[chipId()];
	const modelPhoto = createMemo(() => {
		const match = photoMatch();
		return match?.type === "strict" ? match.photo : undefined;
	});
	const sample = () => props.data.chips[chipId()] ? undefined : photoChips[chipId()];
	const bsp = () => board() && reference() === board().cpu ? props.data.metadata.boards[settings.board] : undefined;
	const processor = createMemo(() => {
		if (board() && reference() !== board().cpu)
			return;
		return props.data.metadata.cpus[bsp()?.cpu ?? chip()?.name.toLowerCase()];
	});
	const pkg = () => chip()?.package?.toLowerCase() ?? "";
	const footprint = createMemo(() => {
		const part = chip();
		if (!part)
			return;
		if (pkg() in footprints)
			return footprints[pkg()];
		const local = sample();
		if (local)
			return local.grid ?? chipFootprint(pkg());
		return chipFootprint(pkg(), part.pins) ?? padFootprint(chipId(), part);
	});
	const layout = createMemo(() => {
		const shape = footprint();
		if (!shape)
			return;
		if ("numbers" in shape)
			return orientPads(shape, settings.rotation, settings.mirrored);
		return orientFootprint(shape, settings.rotation, settings.mirrored);
	});
	const pads = () => {
		const shape = footprint();
		return shape && "numbers" in shape ? shape : undefined;
	};
	const pins = createMemo(() => {
		const result = new Map<string, Pin>();
		const pinout = processor()?.pinouts[pkg()];
		const shape = footprint();
		const pattern = pads();
		if (sample() && shape && "balls" in shape) {
			for (const ball of shape.balls)
				result.set(ball, { ball, name: "Signal unknown", group: "Contact" });
			return result;
		}
		for (const [ball, name] of Object.entries(pattern?.pins ?? chip()?.pins ?? {})) {
			if (name === "?" && shape && "balls" in shape && !shape.balls.has(ball))
				continue;
			if (pattern?.unplaced?.includes(ball) || (pattern?.groundFrom && Number(ball) >= pattern.groundFrom))
				continue;
			const group = pinout?.[name]?.group;
			if (group === "RESERVED")
				continue;
			const signal = pattern?.datasheet?.[ball] ?? name;
			result.set(ball, {
				ball,
				name: signal,
				schematicName: signal !== name ? name : undefined,
				group: group ?? chipGroup(signal),
				gpio: processor()?.gpios[name],
			});
		}
		const groups = chip()?.grouped;
		if (pattern && groups?.length === 1 && groups[0] === `GND(1:${pattern.numbers.length - result.size})`) {
			for (const ball of pattern.numbers) {
				if (!result.has(ball) && !(pattern.groundFrom && Number(ball) >= pattern.groundFrom))
					result.set(ball, { ball, group: "GROUND", name: "GND" });
			}
		}
		return result;
	});
	const picker = (
		<div class="chips__controls">
			<Form.Select
				size="sm"
				aria-label="Phone"
				onChange={e => setSettings({ board: e.currentTarget.value, reference: "", mode: 0 })}
			>
				<option value="" selected={!board()}>All chips</option>
				<For each={Object.keys(props.data.boards)}>{model =>
					<option value={model} selected={model === settings.board}>{model}</option>
				}</For>
			</Form.Select>
			<Show
				when={board()}
				fallback={
					<ChipPicker
						chips={catalog()}
						photos={photos()}
						selected={catalogId()}
						onSelect={value => setSettings({ chip: value, mode: 0 })}
					/>
				}
			>{model =>
				<Form.Select
					size="sm"
					aria-label="Board chip"
					onChange={e => setSettings({ reference: e.currentTarget.value, mode: 0 })}
				>
					<For each={Object.keys(model().chips)}>{ref =>
						<option value={ref} selected={ref === reference()}>
							{ref} · {props.data.chips[model().chips[ref].type]?.name ?? model().chips[ref].type}
							{ref === model().cpu ? " (CPU)" : ""}
						</option>
					}</For>
				</Form.Select>
			}</Show>
		</div>
	);
	const info = (
		<div class="chips__info small">
			<Show when={chip()} fallback={<span role="alert">Chip definition unavailable for {device()?.type}.</span>}>{part =>
				<>
					<Show when={modelPhoto()?.reference}>{reference =>
						<div>
							{reference()}
						</div>
					}</Show>
					<Show when={sample()}>
						<div class="text-body-secondary">
							{pins().size} contacts · Signal names unavailable.
						</div>
					</Show>
					<Show when={modelPhoto()?.note}>{note =>
						<div class="text-body-secondary">
							{note()}
						</div>
					}</Show>
					<Show when={device() && !device().pins}>
						<div class="text-body-secondary">
							No board pin data available.
						</div>
					</Show>
					<Show when={pads()?.inferred}>
						<span class="badge text-bg-warning mb-1">Inferred layout</span>
					</Show>
					<Show when={pads()?.note}>{note =>
						<div class="text-body-secondary">
							{note()}
						</div>
					}</Show>
					<Show when={pads()?.note && part().pins}>{source =>
						<details>
							<summary>
								Original pin list
							</summary>
							<For each={Object.entries(source())}>{([number, name]) =>
								<div class="font-monospace text-break">
									{number} · {name}
									<Show when={pads()?.unplaced?.includes(number)}>
										<span class="badge text-bg-secondary ms-1">Not mapped</span>
									</Show>
								</div>
							}</For>
						</details>
					}</Show>
					<Show when={part().grouped}>{items =>
						<div class="text-body-secondary">
							Grouped pins · {items().join(", ")}
						</div>
					}</Show>
					<Show when={!pads()?.unnumbered && part().unnumbered}>{items =>
						<div class="text-body-secondary">
							Unnumbered pins · {items().join(", ")}
						</div>
					}</Show>
				</>
			}</Show>
		</div>
	);

	return (
		<div class="chips">
			<SignalMap
				pins={pins()}
				layout={layout()}
				settings={settings}
				onChange={patch => setSettings(patch)}
				name={chip()?.name ?? device()?.type}
				packageName={chip()?.package}
				photoMatch={photoMatch()}
				selectors={picker}
				info={info}
				device={device()}
				bsp={bsp()}
			>
				<dl class="chips__pins">
					<For each={Array.from(pins().values()).sort((a, b) => Number(a.ball) - Number(b.ball))}>{pin => {
						const connection = () => device()?.pins?.[pin.name];
						return (
							<div class="d-flex align-items-center gap-2 border-bottom py-1">
								<dt class="chips__number" style={pinStyle(pin.group)}>
									{pin.ball}
								</dt>
								<dd class="font-monospace text-break mb-0">
									{pin.name}
									<Show when={connection()?.unused}>
										<span class="badge text-bg-secondary ms-1">Unused</span>
									</Show>
									<Show when={connection()?.test_points}>{points =>
										<span class="text-primary ms-1">{points().join(", ")}</span>
									}</Show>
								</dd>
							</div>
						);
					}}</For>
				</dl>
			</SignalMap>
		</div>
	);
};
