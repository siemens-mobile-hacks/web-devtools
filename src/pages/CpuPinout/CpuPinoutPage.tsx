import "./CpuPinoutPage.scss";
import { Component, createResource, Match, Show, Switch } from "solid-js";
import { Spinner } from "solid-bootstrap";
import { getCpuMetadata } from "@/api/pmb887x";
import { CpuPinout } from "./CpuPinout";
import { getPackages } from "./footprints";

const CpuPinoutPage: Component = () => {
	const [metadata] = createResource(getCpuMetadata);

	return (
		<Switch>
			<Match when={metadata.loading}>
				<Spinner animation="border" role="status" aria-label="Loading" />
			</Match>
			<Match when={metadata.error}>
				<div class="alert alert-danger" role="alert">
					Can't load CPU metadata. Please reload the page.
				</div>
			</Match>
			<Match when={metadata()} keyed>{data =>
				<Show
					when={Object.keys(data.cpus).find(name => getPackages(data.cpus[name]).length)}
					fallback="No pinout data available."
					keyed
				>{initialCpu =>
					<CpuPinout metadata={data} initialCpu={initialCpu} />
				}</Show>
			}</Match>
		</Switch>
	);
};

export default CpuPinoutPage;
