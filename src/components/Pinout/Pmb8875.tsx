import { Component } from "solid-js";

interface Pmb8875Props {
	bga345: boolean;
}

export const Pmb8875: Component<Pmb8875Props> = (props) => {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
			<g transform="rotate(90 50 50)" font-family="Arial, sans-serif" fill="#ffffff">
				<rect x=".5" y=".5" width="99" height="99" rx="3" fill="#222b34" stroke="#505964"/>
				<path d="M10 14C3 20 9 25 21 24L19 13C17 10 14 10 12 11" fill="none" stroke="#ffffff" stroke-width="1.8"/>
				<circle cx="14" cy="14" r="1.6"/>
				<path d="M13 17h3l1 5h-3z"/>
				<text x="24" y="23" font-size="15" font-weight="bold">Infineon</text>
				<text x="7" y="46" font-size="15" font-weight="bold">PMB 8875</text>
				<text x="7" y="62" font-size="13">V1.1B {props.bga345 ? "G12" : "612"}</text>
				<text x="23" y="92" font-size="13">{props.bga345 ? "G0550" : "0446"}</text>
				<text transform="translate(93 93) rotate(-90)" font-size="11.5">{props.bga345 ? "1YUSC200S19" : "1YUSA811S19"}</text>
				<circle cx="12" cy="88" r="5" fill="#ffcf55"/>
			</g>
		</svg>
	);
};
