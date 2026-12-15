import "./ChipsPage.scss";
import { Component } from "solid-js";
import { PinoutLoader } from "@/components/Pinout/PinoutLoader";
import { Chips } from "./Chips";

const ChipsPage: Component = () => {
	return (
		<PinoutLoader>{data =>
			<Chips data={data} />
		}</PinoutLoader>
	);
};

export default ChipsPage;
