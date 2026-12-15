export type PhotoId = number | string;

export interface ChipPhoto {
	brand: string;
	marking: string;
	top: PhotoId[];
	bottom: PhotoId[];
	angle: -90 | 0 | 90;
	ratio?: number;
	die?: boolean;
	reference?: string;
	note?: string;
}

export interface PhotoMatch {
	type: "strict" | "weak";
	photo: ChipPhoto;
}

export const cpuPhotos: Record<string, ChipPhoto> = {
	"pmb8875-bga297": {
		brand: "Infineon", marking: "PMB 8875", top: ["pmb8875-0446"], bottom: [], angle: 90,
		note: "PMB8875 top only. The package cannot be verified from this photo.",
	},
	"pmb8875-bga345": {
		brand: "Infineon", marking: "PMB 8875", top: [652], bottom: [653], angle: 90,
	},
	"pmb8876-bga293": {
		brand: "Infineon", marking: "PMB 8876", top: ["pmb8876-g0610", "pmb8876-g0618"], bottom: [], angle: 90,
	},
};
