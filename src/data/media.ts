import type { ImageMetadata } from 'astro';

export type Track = { title: string; artist?: string; file: string; playOnly?: boolean };

export const frauenWieIhr: Track = { title: 'Frauen wie ihr', file: 'frauen-wie-ihr-refrain.mp3', playOnly: true };

export const audio: { genre: string; tracks: Track[] }[] = [
  { genre: "Eigenkompositionen von Didi Martin in Zusammenarbeit mit HitComet", tracks: [frauenWieIhr] },
  { genre: "Schlager", tracks: [{ title: "Schlager-Medley", file: 'Alpenexpress_Schlagermedley.mp3', playOnly: true }, { title: 'Warum hast du nicht nein gesagt', artist: 'Roland Kaiser & Maite Kelly', file: 'warum-hast-du-nicht-nein-gesagt.mp3' }] },
  { genre: "Volksmusik", tracks: [{ title: "Volksmusik-Medley", file: 'Alpenexpress_Volksmusikmedley.mp3', playOnly: true }] },
  { genre: "Austropop", tracks: [{ title: "Austropop-Medley", file: 'Alpenexpress_Austropop_Medley.mp3', playOnly: true }] },
  { genre: "Pop & Party", tracks: [{ title: "Pop & Party-Medley", file: 'Alpenexpress_Pop_Party_Medley.mp3', playOnly: true }] },
  { genre: "Balladen", tracks: [{ title: "Balladen-Medley", file: 'Alpenexpress_Balladenmedley.mp3', playOnly: true }] },
  { genre: "Duett", tracks: [{ title: "Duett-Medley", file: 'Alpenexpress_Duettmedley.mp3', playOnly: true }] },
  { genre: "Weihnachten", tracks: [{ title: "Weihnachten-Medley", file: 'Alpenexpress_Weihnachtsmedley.mp3', playOnly: true }] },
];

// Anlassseiten verwenden ausschliesslich veröffentlichte Hörproben der Mediathek.
export function hoerprobenFuer(...genres: string[]): Track[] {
  return genres.flatMap(genre => audio.find(gruppe => gruppe.genre === genre)?.tracks.slice(0, 1) ?? []);
}

const thumbs = import.meta.glob<{ default: ImageMetadata }>('../assets/videos/*.jpg', { eager: true });
const thumb = (id: string) => thumbs[`../assets/videos/${id}.jpg`].default;

export const videos = [
  { id: 'F94a59je3LI', title: 'Hulapalu – live in Sarmenstorf' },
  { id: 'sYjQiiSS4tQ', title: 'Saisonabschluss beim FC Alberschwende 2019' },
  { id: 'E99iDxwBtpg', title: 'ORF-2-Bericht: Faschingsball in Marul' },
  { id: 'YQJfq_TQ73A', title: "Rockin' All Over the World" },
  { id: 'xk2A2gi0Rm0', title: 'Pure Lust am Leben' },
  { id: 'cNX84YvBHPk', title: 'Die immer lacht' },
  { id: '2riXWLYOjRg', title: 'Vogulisi' },
  { id: 'TnsJxV0hoOQ', title: 'Über sieben Brücken' },
  { id: '3WN0CXKZunk', title: "I Don't Want to Talk About It" },
  { id: 'LOQyUITwBoQ', title: 'Schwarzer Sand' },
  { id: '5N-JKV_HunI', title: 'Live 2016' },
  { id: 'FiHQO6JSEMc', title: 'Stimmung pur' },
  { id: 'OAvr4hZYFSY', title: 'Party' },
  { id: '8F3sNiFDKtc', title: 'Fasching' },
  { id: 'NHR1kmSdOQs', title: 'Hulapalu' },
].map((v) => ({ ...v, thumb: thumb(v.id) }));
