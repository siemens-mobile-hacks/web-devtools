import "./PackagePreview.scss";
import { Component, createMemo, Match, Show, Switch } from "solid-js";
import Pmb8876 from "@/assets/pmb8876.svg";
import Pmb8876G0618 from "@/assets/pmb8876-g0618.svg";
import type { PinLayout } from "./footprint";
import type { PhotoMatch } from "./chipPhotoData";
import { ChipPhotos } from "./ChipPhotos";
import { PackageMarking } from "./PackageMarking";
import { PackageContacts } from "./PackageContacts";
import { PackagePads } from "./PackagePads";
import { Pmb8875 } from "./Pmb8875";

interface PackagePreviewProps {
	name: string;
	packageName?: string;
	photoMatch?: PhotoMatch;
	layout?: PinLayout;
	mirrored: boolean;
	rotation: number;
}

export const PackagePreview: Component<PackagePreviewProps> = (props) => {
	const modelPhoto = () => props.photoMatch?.type === "strict" ? props.photoMatch.photo : undefined;
	const dimensions = createMemo(() => {
		const photo = modelPhoto();
		if (photo) {
			const ratio = photo.ratio ?? 1;
			const sideways = (props.rotation + photo.angle) % 180 !== 0;
			return sideways ? { width: 1, height: ratio } : { width: ratio, height: 1 };
		}
		if (props.layout)
			return props.layout;
		const size = props.packageName?.match(/(\d+(?:\.\d+)?)x(\d+(?:\.\d+)?) mm/i);
		return size ? { width: Number(size[1]), height: Number(size[2]) } : { width: 1, height: 1 };
	});
	const pads = () => props.layout && "areas" in props.layout ? props.layout : undefined;
	const leads = () => pads()?.round ? undefined : pads();
	const labelAngle = () => {
		const sideways = props.rotation % 180 !== 0;
		const tall = sideways ? dimensions().width > dimensions().height : dimensions().height > dimensions().width;
		return props.rotation + (tall ? 90 : 0);
	};

	return (
		<figure class="package-preview d-flex align-items-center gap-2 mb-2">
			<div
				class="package-preview__views"
				classList={{ "package-preview__views--dual": props.name === "PMB8876" }}
				style={{
					"--columns": dimensions().width,
					"--rows": dimensions().height,
					"--rotation": `${props.rotation}deg`,
				}}
			>
				<Show when={!props.mirrored}>
					<div
						class="package-preview__top"
						role="img"
						aria-label={`${props.name} chip top`}
					>
						<Switch
							fallback={
								<div class="package-preview__face">
									<Show when={leads()}>{layout =>
										<PackagePads layout={layout()} />
									}</Show>
									<div
										class="package-preview__body"
										classList={{ "package-preview__body--pads": !!leads() }}
									>
										<Show when={props.layout && !leads()}>
											<span
												class="package-preview__key"
												style={{
													left: props.rotation === 90 || props.rotation === 180 ? "89%" : "11%",
													top: props.rotation >= 180 ? "89%" : "11%",
												}}
											/>
										</Show>
										<span
											class="package-preview__label"
											style={{ transform: `rotate(${labelAngle()}deg)` }}
										>
											{props.name}
										</span>
									</div>
								</div>
							}
						>
							<Match when={props.name === "PMB8875"}>
								<Pmb8875 bga345={props.packageName === "BGA345"} />
							</Match>
							<Match when={props.name === "PMB8876"}>
								<Pmb8876 />
								<Pmb8876G0618 />
							</Match>
							<Match when={modelPhoto()}>{photo =>
								<PackageMarking photo={photo()} />
							}</Match>
						</Switch>
					</div>
				</Show>
				<Show when={props.layout}>{layout =>
					<PackageContacts layout={layout()} mirrored={props.mirrored} />
				}</Show>
			</div>
			<figcaption class="package-preview__caption text-break" aria-live="polite">
				<strong class="package-preview__name">{props.name}</strong>
				<Show when={props.packageName}>{name =>
					<span class="package-preview__type">{name()}</span>
				}</Show>
				<Show
					when={props.layout}
					fallback={
						<div class="text-body-secondary">
							Pin positions unknown
						</div>
					}
				>
					<div classList={{ "text-success-emphasis": !props.mirrored }}>
						{props.mirrored ? "Chip underside" : "PCB · Chip removed"}
					</div>
					<div class="text-body-secondary">
						<i class="bi bi-circle-fill text-warning me-1" aria-hidden="true"></i>
						{pads() ? "Pin 1" : "A1"}
					</div>
				</Show>
				<Show when={props.photoMatch} keyed>{match =>
					<ChipPhotos match={match} mirrored={props.mirrored} />
				}</Show>
			</figcaption>
		</figure>
	);
};
