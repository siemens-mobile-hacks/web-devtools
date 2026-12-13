import { Component, For, Match, Show, Switch } from "solid-js";
import Pmb8875 from "@/assets/pmb8875.svg";
import Pmb8876 from "@/assets/pmb8876.svg";
import Pmb8876G0618 from "@/assets/pmb8876-g0618.svg";
import type { orientFootprint } from "./footprints";

interface CpuPackageProps {
	cpu: string;
	layout: ReturnType<typeof orientFootprint>;
	mirrored: boolean;
	rotation: number;
}

export const CpuPackage: Component<CpuPackageProps> = (props) => {
	const size = () => props.layout.columns.length;
	return (
		<figure class="cpu-package float-end ms-2 mb-1 text-center">
			<Show
				when={props.mirrored}
				fallback={
					<div
						class="cpu-package__top d-flex justify-content-center gap-1"
						style={{ "--rotation": `${props.rotation}deg` }}
						aria-label={props.cpu.toUpperCase()}
						role="img"
					>
						<Switch fallback={<strong class="float-start text-warning">A1</strong>}>
							<Match when={props.cpu === "pmb8875"}>
								<Pmb8875 />
							</Match>
							<Match when={props.cpu === "pmb8876"}>
								<Pmb8876 />
								<Pmb8876G0618 />
							</Match>
						</Switch>
					</div>
				}
			>
				<svg
					class="cpu-package__bottom mx-auto"
					viewBox={`0 0 ${size()} ${size()}`}
					aria-label="BGA ball layout"
					role="img"
				>
					<For each={props.layout.cells}>{(ball, index) =>
						<Show when={props.layout.balls.has(ball)}>
							<circle
								cx={index() % size() + 0.5}
								cy={Math.floor(index() / size()) + 0.5}
								r={ball === "A1" ? 0.49 : 0.32}
								fill={ball === "A1" ? "#ffcf55" : "#e4ece9"}
							/>
						</Show>
					}</For>
				</svg>
			</Show>
			<figcaption class="text-body-secondary" aria-live="polite">
				<strong classList={{ "text-success-emphasis": !props.mirrored }}>
					{props.mirrored ? "Chip bottom" : "Chip top"}
				</strong>
				{props.mirrored ? " · Balls" : " · PCB pads"}
				<i class="bi bi-circle-fill text-warning ms-2 me-1" aria-hidden="true"></i>
				A1
			</figcaption>
		</figure>
	);
};
