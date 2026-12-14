import { Component, createMemo, createSignal, For, Show } from "solid-js";
import { Form } from "solid-bootstrap";
import { Chip } from "@/api/pmb887x";

interface ChipPickerProps {
	chips: Record<string, Chip>;
	selected: string;
	onSelect: (id: string) => void;
}

export const ChipPicker: Component<ChipPickerProps> = (props) => {
	const [query, setQuery] = createSignal("");
	const matches = createMemo(() => {
		const filter = query().trim().toLowerCase();
		return Object.keys(props.chips).filter(id => {
			const chip = props.chips[id];
			return [id, chip.name, chip.package].some(value => value?.toLowerCase().includes(filter));
		});
	});
	const select = (id: string) => {
		props.onSelect(id);
		setQuery("");
	};

	return (
		<div class="d-flex flex-wrap gap-1">
			<input
				type="search"
				class="chips__search form-control form-control-sm"
				aria-label="Search chips by name or package"
				placeholder="Name or package"
				value={query()}
				onInput={e => setQuery(e.currentTarget.value)}
				onKeyDown={e => {
					if (e.key === "Enter" && matches().length)
						select(matches()[0]);
				}}
			/>
			<Form.Select
				size="sm"
				class="chips__select"
				aria-label="Chip"
				disabled={!matches().length}
				onChange={e => select(e.currentTarget.value)}
			>
				<Show when={query()}>
					<option selected disabled value="">
						{matches().length ? `Select chip (${matches().length})` : "No matches"}
					</option>
				</Show>
				<For each={matches()}>{id =>
					<option value={id} selected={!query() && props.selected === id}>
						{props.chips[id].name}
						<Show when={props.chips[id].package}>{pkg => ` · ${pkg()}`}</Show>
					</option>
				}</For>
			</Form.Select>
		</div>
	);
};
