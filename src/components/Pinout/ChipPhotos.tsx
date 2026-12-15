import { Component, createSignal, For, Show } from "solid-js";
import type { PhotoId, PhotoMatch } from "./chipPhotoData";

interface ChipPhotosProps {
	match: PhotoMatch;
	mirrored: boolean;
}

export const ChipPhotos: Component<ChipPhotosProps> = (props) => {
	let dialog!: HTMLDialogElement;
	const photo = () => props.match.photo;
	const example = () => props.match.type === "weak";
	const [selected, setSelected] = createSignal<PhotoId>();
	const [failed, setFailed] = createSignal(false);
	const selectPhoto = (id?: PhotoId) => {
		setFailed(false);
		setSelected(id);
	};
	const open = () => {
		selectPhoto(props.mirrored && photo().bottom.length ? photo().bottom[0] : photo().top[0]);
		dialog.showModal();
	};
	const source = () => `${import.meta.env.BASE_URL}chips/${selected()}.jpg`;
	const side = (id: PhotoId) => photo().top.includes(id) ? "Top" : "Underside";

	return (
		<>
			<button type="button" class="btn btn-link btn-sm p-0" onClick={open}>
				<i class="bi bi-camera me-1" aria-hidden="true"></i>
				{example() ? "Package example" : "Model photos"}
			</button>
			<dialog
				ref={dialog}
				class="chip-photos bg-body text-body border rounded p-2"
				aria-label={photo().marking}
				onKeyDown={event => {
					if (event.key === "Escape")
						event.stopPropagation();
				}}
				onClose={() => selectPhoto()}
			>
				<Show when={selected()}>{current =>
					<>
						<div class="d-flex align-items-center gap-2 mb-2">
							<strong class="text-break">{photo().brand} {photo().marking}</strong>
							<a class="small ms-auto" href={source()} target="_blank" rel="noopener">Open original</a>
							<button type="button" class="btn-close" aria-label="Close photos" onClick={() => dialog.close()} />
						</div>
						<Show when={example()}>
							<div class="small text-body-secondary mb-2">
								Package example only. The model and pinout may differ.
							</div>
						</Show>
						<Show when={!photo().bottom.length}>
							<div class="small text-body-secondary mb-2">
								{photo().note ?? "Top view only. No underside photo available."}
							</div>
						</Show>
						<Show when={photo().top.length + photo().bottom.length > 1}>
							<div class="d-flex flex-wrap gap-1 mb-2">
								<For each={[photo().top, photo().bottom]}>{(images, index) =>
									<For each={images}>{(id, i) =>
										<button
											type="button"
											class="btn btn-sm btn-outline-secondary"
											classList={{ active: selected() === id }}
											aria-pressed={selected() === id}
											onClick={() => selectPhoto(id)}
										>
											{index() ? "Underside" : "Top"}{images.length > 1 && ` ${i() + 1}`}
										</button>
									}</For>
								}</For>
							</div>
						</Show>
						<Show when={failed()}>
							<div class="alert alert-warning mb-0" role="alert">
								Couldn't load this photo. Try opening the original.
							</div>
						</Show>
						<img
							class="chip-photos__image"
							classList={{ "d-none": failed() }}
							src={source()}
							alt={`${photo().marking} · ${side(current())}`}
							onError={() => setFailed(true)}
						/>
					</>
				}</Show>
			</dialog>
		</>
	);
};
