export interface PinoutSettings {
	mode: number;
	showGpio: boolean;
	hideUnused: boolean;
	showTestPoints: boolean;
	expanded: boolean;
	fullPage: boolean;
	rotation: number;
	mirrored: boolean;
}

export const defaultPinoutSettings: PinoutSettings = {
	mode: 0,
	showGpio: false,
	hideUnused: false,
	showTestPoints: false,
	expanded: false,
	fullPage: false,
	rotation: 0,
	mirrored: false,
};
