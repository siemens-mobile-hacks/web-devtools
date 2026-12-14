const groupColors: Record<string, string> = {
	POWER: "#cc2533",
	GROUND: "#414141",
	NC: "#fffdf3",

	SYSTEM: "#576c80",
	CLOCK: "#cdff31",
	CAPCOM: "#e1ff99",
	T_OUT: "#9fd06a",

	ANALOG: "#c584ff",
	RF: "#ec41d3",

	EBU: "#a4b2fe",
	FCDP: "#6f7ff5",

	MMCI: "#fbd000",
	SIM: "#fab408",

	USART: "#2be1c5",
	IRDA: "#3afbc9",
	USIF: "#47b391",

	I2C: "#4139d8",
	SSC: "#8c2464",
	USB: "#074a8f",

	CIF: "#00c0e9",
	DIF: "#a5e5fe",

	DSP: "#ec8abc",
	I2S: "#ffc8ec",

	GPIO: "#33ee62",
	EXTI: "#01c152",
	KEYPAD: "#0f6f42",

	DEBUG: "#fd7f21",
	JTAG: "#c77b40",
	TRACE: "#efba9d",
};

const darkGroups = new Set(["POWER", "GROUND", "SYSTEM", "I2C", "SSC", "USB", "KEYPAD"]);

export const groupOrder = Object.keys(groupColors);

export function groupColor(group?: string) {
	return group ? groupColors[group] ?? "#d9e8ff" : undefined;
}

export function pinStyle(group?: string, dimmed = false) {
	if (dimmed) {
		return {
			background: group && `color-mix(in srgb, ${groupColor(group)} 20%, var(--bs-body-bg))`,
			color: "var(--bs-secondary-color)",
		};
	}
	return {
		background: groupColor(group),
		border: group === "NC" || group === "GROUND" ? "1px solid rgba(var(--bs-emphasis-color-rgb), 0.4)" : undefined,
		color: group && darkGroups.has(group) ? "#fff" : undefined,
	};
}
