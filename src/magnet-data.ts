export const MAGNET_ART=['duck','butterfly','jellyfish','crown','ship','elephant'] as const;
export type ArtName=typeof MAGNET_ART[number];
export const MAGNET_SIZE=.18;
export const MAGNET_DIMENSIONS:Record<ArtName,[number,number]>={duck:[27,25],butterfly:[24,24],jellyfish:[19,23],crown:[32,24],ship:[39,27],elephant:[43,37]};
