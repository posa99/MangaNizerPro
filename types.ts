
export enum MangaStyle {
  SHONEN = 'shonen',
  SEINEN = 'seinen',
  SHOJO = 'shojo',
  HORROR = 'horror',
  JOSEI = 'josei',
  CLASSIC = 'classic',
  ISEKAI = 'isekai',
  GEKIGA = 'gekiga'
}

export interface StyleOption {
  id: MangaStyle;
  name: string;
  description: string;
  addOn: string;
  color: string;
}

export interface TransformationResult {
  imageUrl: string;
  originalUrl: string;
  style: MangaStyle;
  timestamp: number;
}
