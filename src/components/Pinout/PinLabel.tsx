import { Component, createMemo, For } from "solid-js";

interface PinLabelProps {
	name: string;
}

export const PinLabel: Component<PinLabelProps> = (props) => {
	const lines = createMemo(() => {
		if (props.name.length <= 4)
			return [props.name];
		const bands = props.name.split("/");
		if (bands.length > 2)
			return bands;
		return props.name
			.replace(/^(DSP|CLK|TRACE|PIPE)(IN|OUT|PKT|STAT)/, "$1_$2")
			.split(/:|_(?!N$)/);
	});
	return (
		<span class="pin-label" style={{ "--lines": lines().length }}>
			<For each={lines()}>{line =>
				<span class="pin-label__line" style={{ "--length": line.length }}>{line}</span>
			}</For>
		</span>
	);
};
