import "./Pinout.scss";
import { Component, JSX, onCleanup, onMount } from "solid-js";
import { Button, ButtonGroup } from "solid-bootstrap";
import type { PinoutSettings } from "@/store/pinoutSettings";

interface PinoutProps {
	settings: PinoutSettings;
	onChange: (patch: Partial<PinoutSettings>) => void;
	selectors: JSX.Element;
	toolbar: JSX.Element;
	disableOrientation: boolean;
	options?: JSX.Element;
	children: JSX.Element;
}

export const Pinout: Component<PinoutProps> = (props) => {
	const pageLabel = () => props.settings.fullPage ? "Exit full page" : "Full page";
	const rotate = (degrees: number) => {
		const delta = props.settings.mirrored ? -degrees : degrees;
		props.onChange({ rotation: (props.settings.rotation + delta + 360) % 360 });
	};

	onMount(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape" && !event.defaultPrevented && props.settings.fullPage)
				props.onChange({ fullPage: false });
		};
		window.addEventListener("keydown", handleKeyDown);
		onCleanup(() => window.removeEventListener("keydown", handleKeyDown));
	});

	return (
		<div
			class="pinout"
			classList={{ "pinout--fitted": !props.settings.expanded, "pinout--full-page": props.settings.fullPage }}
		>
			<Button
				class="pinout__full-page"
				size="sm"
				variant="outline-secondary"
				title={pageLabel()}
				aria-label={pageLabel()}
				onClick={() => props.onChange({ fullPage: !props.settings.fullPage })}
			>
				<i class={props.settings.fullPage ? "bi bi-fullscreen-exit" : "bi bi-fullscreen"}></i>
			</Button>
			<div class="pinout__controls">
				<div class="pinout__selectors">
					{props.selectors}
				</div>
				<div class="pinout__toolbar mb-1">
					{props.toolbar}
					<ButtonGroup size="sm" aria-label="Orientation">
						<Button
							variant="outline-secondary"
							disabled={props.disableOrientation}
							aria-label="Rotate left"
							title="Rotate left"
							onClick={() => rotate(-90)}
						>
							<i class="bi bi-arrow-counterclockwise"></i>
						</Button>
						<Button
							variant="outline-secondary"
							disabled={props.disableOrientation}
							aria-label="Rotate right"
							title="Rotate right"
							onClick={() => rotate(90)}
						>
							<i class="bi bi-arrow-clockwise"></i>
						</Button>
						<Button
							variant="outline-secondary"
							disabled={props.disableOrientation}
							aria-label="Mirror"
							title={props.settings.mirrored ? "Show PCB pads with chip removed" : "Show chip underside"}
							active={!props.disableOrientation && props.settings.mirrored}
							aria-pressed={!props.disableOrientation && props.settings.mirrored}
							onClick={() => props.onChange({ mirrored: !props.settings.mirrored })}
						>
							<i class="bi bi-symmetry-vertical me-1"></i>
							Mirror
						</Button>
					</ButtonGroup>
					<Button
						size="sm"
						variant="outline-secondary"
						onClick={() => props.onChange({ expanded: !props.settings.expanded })}
					>
						{props.settings.expanded ? "Fit to screen" : "Full width"}
					</Button>
				</div>
				{props.options}
			</div>
			{props.children}
		</div>
	);
};
