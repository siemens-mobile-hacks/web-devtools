import "./PackagePreview.scss";
import { Component, createMemo, Match, Show, Switch } from "solid-js";
import Pmb8875 from "@/assets/pmb8875.svg";
import Pmb8876 from "@/assets/pmb8876.svg";
import Pmb8876G0618 from "@/assets/pmb8876-g0618.svg";
import type { PinLayout } from "./footprint";
import { PackageContacts } from "./PackageContacts";
import { LandPattern, PackageLands } from "./PackageLands";
import { PackagePads } from "./PackagePads";

interface PackagePreviewProps {
	name: string;
	packageName?: string;
	layout?: PinLayout;
	lands?: LandPattern;
	mirrored: boolean;
	rotation: number;
}

export const PackagePreview: Component<PackagePreviewProps> = (props) => {
	const dimensions = createMemo(() => {
		if (props.layout)
			return props.layout;
		if (props.lands)
			return props.lands;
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
								<Pmb8875 />
							</Match>
							<Match when={props.name === "PMB8876"}>
								<Pmb8876 />
								<Pmb8876G0618 />
							</Match>
						</Switch>
					</div>
				</Show>
				<Show when={props.lands}>{pattern =>
					<PackageLands pattern={pattern()} />
				}</Show>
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
							{props.lands ? "PCB pads · Mapping unknown" : "Pin positions unknown"}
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
			</figcaption>
		</figure>
	);
};
