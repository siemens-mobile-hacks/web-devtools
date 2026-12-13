const groupColors: Record<string, string> = {
	ANALOG: "#ceb3f6",
	CAPCOM: "#a6db62",
	CIF: "#bdf3c4",
	CLOCK: "#47d4cb",
	DEBUG: "#ffab33",
	DIF: "#fff19b",
	DSP: "#c5f8ff",
	EBU: "#afbfff",
	EXTI: "#e1ec78",
	FCDP: "#cab868",
	GPIO: "#b0e1fc",
	GROUND: "#414141",
	I2C: "#62b5f7",
	I2S: "#da94fa",
	IRDA: "#97e6ff",
	JTAG: "#e5d081",
	KEYPAD: "#68e886",
	MMCI: "#86d9ab",
	NC: "#fff9db",
	POWER: "#cc2533",
	RF: "#ac90f4",
	SIM: "#d0ed94",
	SSC: "#5ecaa1",
	SYSTEM: "#84ddd1",
	TRACE: "#fff34a",
	T_OUT: "#94caff",
	USART: "#ffc857",
	USB: "#58d4fa",
	USIF: "#b6a4ff",
};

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
		color: group === "POWER" || group === "GROUND" ? "#fff" : undefined,
	};
}
