import { Component, createResource, JSX, Match, Switch } from "solid-js";
import { Button, Spinner } from "solid-bootstrap";
import { getPinoutData, PinoutData } from "@/api/pmb887x";

interface PinoutLoaderProps {
	children: (data: PinoutData) => JSX.Element;
}

export const PinoutLoader: Component<PinoutLoaderProps> = (props) => {
	const [pinout, { refetch }] = createResource(getPinoutData);

	return (
		<Switch>
			<Match when={pinout.loading}>
				<Spinner animation="border" role="status" aria-label="Loading pinouts" />
			</Match>
			<Match when={pinout.error}>
				<div class="alert alert-danger" role="alert">
					Couldn't load pinout data.
					<Button size="sm" variant="outline-danger" class="ms-2" onClick={() => refetch()}>
						Retry
					</Button>
				</div>
			</Match>
			<Match when={pinout()} keyed>{data => props.children(data)}</Match>
		</Switch>
	);
};
