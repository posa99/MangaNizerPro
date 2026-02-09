
import { MangaStyle, StyleOption } from './types';

export const MANGA_STYLES: StyleOption[] = [
  {
    id: MangaStyle.SHONEN,
    name: 'Shōnen',
    description: 'Energetic action, bold lines, and intense expressions.',
    addOn: 'Style inspired by classic shōnen manga, intense action focus, energetic lines, exaggerated expressions, bold motion lines.',
    color: 'bg-orange-500'
  },
  {
    id: MangaStyle.SEINEN,
    name: 'Seinen',
    description: 'Realistic proportions, heavy shadows, and mature tone.',
    addOn: 'Style inspired by seinen manga, realistic proportions, heavy shadows, mature tone, detailed hatching, high contrast.',
    color: 'bg-slate-800'
  },
  {
    id: MangaStyle.JOSEI,
    name: 'Stylish',
    description: 'High-fashion aesthetics, heavy blacks, and sharp features.',
    addOn: 'Style inspired by Ai Yazawa (Nana/Paradise Kiss), high-fashion aesthetics, sharp facial features, heavy solid black areas, detailed fashion accessories like piercings and sunglasses, sophisticated screentones, and elegant line art.',
    color: 'bg-indigo-900'
  },
  {
    id: MangaStyle.ISEKAI,
    name: 'Isekai',
    description: 'Fantasy magic, ornate armor, and vibrant detail.',
    addOn: 'Isekai fantasy style, intricate fantasy armor, glowing magical circles or effects, otherworldly environmental details (like floating islands or strange plants), high-contrast magical lighting, heroic proportions, magical creature motifs in background.',
    color: 'bg-blue-600'
  },
  {
    id: MangaStyle.GEKIGA,
    name: 'Gekiga',
    description: 'Dramatic realism, raw intensity, and heavy hatching.',
    addOn: 'Gekiga style, gritty realism, heavy use of cross-hatching and kage (shadow) techniques, raw textured ink lines, dramatic cinematic close-ups, intense realistic facial expressions, mature and dark atmosphere, thick brush strokes, high-density line work.',
    color: 'bg-stone-900'
  },
  {
    id: MangaStyle.SHOJO,
    name: 'Shōjo',
    description: 'Soft lines, sparkles, and emotional focus.',
    addOn: 'Style inspired by shōjo manga, soft lines, sparkles, floral patterns, emotional focus, large expressive eyes, delicate details.',
    color: 'bg-pink-400'
  },
  {
    id: MangaStyle.HORROR,
    name: 'Horror',
    description: 'Distorted shadows and unsettling contrast.',
    addOn: 'Style inspired by horror manga (Junji Ito style), distorted shadows, rough ink, unsettling contrast, grotesque details, heavy cross-hatching.',
    color: 'bg-purple-900'
  }
];

export const BASE_PROMPT = `Transform the provided image into a high-quality Japanese manga panel.
Render the scene in black and white, using clean ink line art, bold outlines, and detailed screentone shading.
Apply authentic manga aesthetics: expressive facial features, sharp eyes, dramatic lighting, and strong contrast.
Simplify colors into grayscale tones while preserving the original pose, composition, and emotion.
Add dynamic motion lines and cinematic panel framing where appropriate.
Background should be stylized with manga speed lines or minimal environmental details.
Final output should look like it belongs in a professional serialized manga, crisp, high-resolution, and print-ready.
Negative prompt: No color, no painterly style, no western comic style, no cartoon look, no blur, no low detail, no AI artifacts, no soft lighting.`;
