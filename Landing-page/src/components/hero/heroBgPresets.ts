export type HeroBgPresetId = 1;

export interface HeroBgPresetMeta {
  id: HeroBgPresetId;
  name: string;
  dark: boolean;
  cssClass?: string;
}

export const HERO_BG_PRESETS: HeroBgPresetMeta[] = [
  { id: 1, name: 'Gravity Lens', dark: true },
];
