import { Component, createEffect, createMemo, createSignal, createUniqueId, For, Show } from "solid-js";
import type { Chip } from "@/api/pmb887x";
import type { PhotoMatch } from "@/components/Pinout/chipPhotoData";

interface ChipPickerProps {
	chips: Record<string, Chip>;
	photos: Record<string, PhotoMatch | undefined>;
	selected: string;
	onSelect: (id: string) => void;
}

export const ChipPicker: Component<ChipPickerProps> = (props) => {
	let input!: HTMLInputElement;
	const listId = createUniqueId();
	const [query, setQuery] = createSignal<string>();
	const [index, setIndex] = createSignal(0);
	const open = () => query() !== undefined;
	const labels = createMemo(() => {
		const labels: Record<string, string> = {};
		const seen = new Map<string, string>();
		for (const [id, chip] of Object.entries(props.chips)) {
			const label = chip.package ? `${chip.name} · ${chip.package}` : chip.name;
			const previous = seen.get(label);
			if (previous) {
				labels[previous] = `${label} · ${previous}`;
				labels[id] = `${label} · ${id}`;
			} else {
				seen.set(label, id);
				labels[id] = label;
			}
		}
		return labels;
	});
	const matches = createMemo(() => {
		const filter = query()?.trim().toLowerCase();
		const ids = Object.keys(labels());
		if (!filter)
			return ids;
		return ids.filter(id => {
			if (id.toLowerCase().includes(filter) || labels()[id].toLowerCase().includes(filter))
				return true;
			const match = props.photos[id];
			if (match?.type !== "strict")
				return false;
			const photo = match.photo;
			return photo.marking.toLowerCase().includes(filter) || photo.reference?.toLowerCase().includes(filter);
		});
	});
	const active = () => matches()[index()];
	const showList = () => {
		if (open())
			return;
		setIndex(matches().indexOf(props.selected));
		setQuery("");
	};
	const close = () => {
		setQuery(undefined);
		input.select();
	};
	const select = (id: string) => {
		props.onSelect(id);
		close();
	};
	const handleKeyDown = (event: KeyboardEvent) => {
		if (event.isComposing)
			return;
		if (event.key === "ArrowDown" || event.key === "ArrowUp") {
			event.preventDefault();
			showList();
			const step = event.key === "ArrowDown" ? 1 : -1;
			setIndex(i => Math.max(0, Math.min(matches().length - 1, i + step)));
		} else if (open() && event.key === "Enter") {
			event.preventDefault();
			if (active())
				select(active());
		} else if (open() && event.key === "Escape") {
			event.preventDefault();
			close();
		}
	};

	createEffect(() => {
		if (open() && active())
			document.getElementById(`${listId}-${active()}`)?.scrollIntoView({ block: "nearest" });
	});

	return (
		<div class="chip-picker">
			<input
				ref={input}
				type="text"
				class="form-select form-select-sm"
				role="combobox"
				aria-label="Chip"
				aria-autocomplete="list"
				aria-expanded={open()}
				aria-controls={open() ? listId : undefined}
				aria-activedescendant={open() && active() ? `${listId}-${active()}` : undefined}
				autocomplete="off"
				placeholder="Search by name or package"
				value={query() ?? labels()[props.selected]}
				onFocus={showList}
				onClick={showList}
				onBlur={() => setQuery(undefined)}
				onInput={e => {
					setQuery(e.currentTarget.value);
					setIndex(0);
				}}
				on:keydown={handleKeyDown}
			/>
			<Show when={open()}>
				<div
					id={listId}
					role="listbox"
					aria-label="Chips"
					class="chip-picker__menu dropdown-menu show shadow-sm"
					onMouseDown={e => e.preventDefault()}
				>
					<For
						each={matches()}
						fallback={
							<div class="dropdown-item-text text-body-secondary" role="status">
								No matches
							</div>
						}
					>{id =>
						<div
							id={`${listId}-${id}`}
							role="option"
							aria-selected={id === props.selected}
							class="dropdown-item text-wrap text-break"
							classList={{ active: active() === id }}
							onClick={() => select(id)}
						>
							<Show when={props.photos[id]}>{match =>
								<i
									class="bi me-1"
									classList={{
										"bi-camera-fill": match().type === "strict",
										"bi-camera": match().type === "weak",
									}}
									title={match().type === "strict" ? "Model photos" : "Package example"}
								></i>
							}</Show>
							{labels()[id]}
						</div>
					}</For>
				</div>
			</Show>
		</div>
	);
};
