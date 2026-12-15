import { Component, createMemo, For } from "solid-js";
import { Form } from "solid-bootstrap";
import { PinoutData } from "@/api/pmb887x";
import { cpuPhotos, PhotoMatch } from "@/components/Pinout/chipPhotoData";
import { footprints, getPackages } from "@/components/Pinout/cpuFootprints";
import { orientFootprint } from "@/components/Pinout/footprint";
import { Pin } from "@/components/Pinout/PinDetails";
import { SignalMap } from "@/components/Pinout/SignalMap";
import { useCpuPinoutStore } from "@/store/cpuPinoutStore";

interface CpuPinoutProps {
	data: PinoutData;
	initialCpu: string;
}

export const CpuPinout: Component<CpuPinoutProps> = (props) => {
	const [settings, setSettings] = useCpuPinoutStore();
	const cpu = createMemo(() => {
		const saved = props.data.metadata.cpus[settings.cpu];
		return saved && getPackages(saved).length ? settings.cpu : props.initialCpu;
	});
	const packages = createMemo(() => getPackages(props.data.metadata.cpus[cpu()]));
	const boards = createMemo(() => Object.keys(props.data.metadata.boards).filter(name => props.data.metadata.boards[name].cpu === cpu()));
	const board = createMemo(() => boards().includes(settings.board) ? settings.board : "");
	const device = createMemo(() => {
		const physical = props.data.boards[board()];
		return physical?.chips[physical.cpu];
	});
	const bga = createMemo(() => {
		const part = device();
		const name = part && props.data.chips[part.type]?.package?.toLowerCase();
		if (name && packages().includes(name))
			return name;
		return packages().includes(settings.bga) ? settings.bga : packages()[0];
	});
	const pins = createMemo(() => {
		const processor = props.data.metadata.cpus[cpu()];
		const result = new Map<string, Pin>();
		for (const [name, { balls, group }] of Object.entries(processor.pinouts[bga()])) {
			if (group === "RESERVED")
				continue;
			for (const ball of balls)
				result.set(ball, { ball, name, group, gpio: processor.gpios[name] });
		}
		return result;
	});
	const layout = createMemo(() => orientFootprint(footprints[bga()], settings.rotation, settings.mirrored));
	const legendSize = createMemo(() => Math.max(...Object.values(props.data.metadata.cpus).flatMap(processor =>
		getPackages(processor).map(name => {
			const groups = new Set(Object.values(processor.pinouts[name]).map(pin => pin.group));
			groups.delete("RESERVED");
			return groups.size;
		})
	)));

	const photoMatch = createMemo<PhotoMatch | undefined>(() => {
		const photo = cpuPhotos[`${cpu()}-${bga()}`];
		if (photo)
			return { type: "strict", photo };
	});

	const changePackage = (processor: string, name = getPackages(props.data.metadata.cpus[processor])[0]) => {
		setSettings({
			cpu: processor,
			bga: name,
			board: processor === cpu() && !device() ? board() : "",
		});
	};

	return (
		<SignalMap
			pins={pins()}
			layout={layout()}
			bsp={props.data.metadata.boards[board()]}
			device={device()}
			legendSize={legendSize()}
			settings={settings}
			onChange={patch => setSettings(patch)}
			name={cpu().toUpperCase()}
			packageName={bga().toUpperCase()}
			photoMatch={photoMatch()}
			selectors={
				<>
					<Form.Select
						size="sm"
						aria-label="CPU"
						onChange={e => changePackage(e.currentTarget.value)}
					>
						<For each={Object.keys(props.data.metadata.cpus)}>{name =>
							<option value={name} selected={cpu() === name} disabled={!getPackages(props.data.metadata.cpus[name]).length}>
								{name.toUpperCase()}
							</option>
						}</For>
					</Form.Select>
					<Form.Select
						size="sm"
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
						class="pinout__board"
						aria-label="CPU or board"
						onChange={e => setSettings({ board: e.currentTarget.value, bga: bga() })}
					>
						<option value="" selected={!board()}>CPU only</option>
						<For each={boards()}>{name =>
							<option value={name} selected={board() === name}>{name}</option>
						}</For>
					</Form.Select>
				</>
			}
		/>
	);
};
