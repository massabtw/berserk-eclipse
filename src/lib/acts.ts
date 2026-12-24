export type FramingMode =
  | "widescreen"
  | "vertical-pan"
  | "monolith"
  | "polarity-white";

export type AtmosphereMode =
  | "embers-gold"
  | "snow-dark"
  | "crimson-ash"
  | "rage-sparks"
  | "snow-light"
  | "moon-dust";

export interface ActDefinition {
  index: number;
  roman: string;
  label: string;
  title: string;
  trackSrc: string;
  trackTitle: string;
  composer: string;
  startOffset: number;
  volume: number;
  scrollStart: number;
  scrollEnd: number;
}

export interface SceneDefinition {
  id: string;
  number: string;
  actIndex: number;
  src: string;
  alt: string;
  mode: FramingMode;
  panDirection?: "up" | "down";
  align?: "left" | "right" | "center";
  objectPosition?: string;
  kicker?: string;
  title?: string;
  epigraph?: string;
  epigraphTone?: "ink" | "sacrifice" | "dark";
  scrollStart: number;
  scrollEnd: number;
  atmosphere: AtmosphereMode;
  atmosphereIntensity: number;
  grainOpacity: number;
  isLightPolarity?: boolean;
}

/**
 * 4 orchestral movements mapped to scroll ranges.
 * startOffset values come from ffmpeg silencedetect + volumedetect analysis
 * so every act enters with immediate sonic presence.
 */
export const ACTS: ActDefinition[] = [
  {
    index: 0,
    roman: "I",
    label: "ATO I // O SONHO",
    title: "O SONHO",
    trackSrc: "/audio/01-lamour-impitoyable.mp3",
    trackTitle: "L'Amour Impitoyable",
    composer: "Shiro Sagisu",
    startOffset: 0.6,
    volume: 0.78,
    scrollStart: 0.0,
    scrollEnd: 0.275,
  },
  {
    index: 1,
    roman: "II",
    label: "ATO II // O ECLIPSE",
    title: "O ECLIPSE",
    trackSrc: "/audio/02-blood-and-guts.mp3",
    trackTitle: "Blood and Guts",
    composer: "Shiro Sagisu",
    startOffset: 0.5,
    volume: 0.9,
    scrollStart: 0.275,
    scrollEnd: 0.545,
  },
  {
    index: 2,
    roman: "III",
    label: "ATO III // A FÚRIA",
    title: "A FÚRIA",
    trackSrc: "/audio/03-my-brother.mp3",
    trackTitle: "My Brother (Definitive)",
    composer: "Shiro Sagisu",
    startOffset: 0.0,
    volume: 0.44,
    scrollStart: 0.545,
    scrollEnd: 0.815,
  },
  {
    index: 3,
    roman: "IV",
    label: "ATO IV // O LUTADOR",
    title: "O LUTADOR",
    trackSrc: "/audio/04-guts-theme.mp3",
    trackTitle: "Guts' Theme",
    composer: "Susumu Hirasawa",
    startOffset: 0.8,
    volume: 0.88,
    scrollStart: 0.815,
    scrollEnd: 1.0,
  },
];

export const SCENES: SceneDefinition[] = [
  {
    id: "scene-01",
    number: "01",
    actIndex: 0,
    src: "/media/01-bonfire.jpg",
    alt: "Guts sentado sob a árvore sob o céu estrelado na Fogueira dos Sonhos",
    mode: "widescreen",
    kicker: "ATO I // O SONHO",
    title: "O SONHO",
    epigraph: "Cada faísca carrega uma promessa que a noite vai cobrar.",
    epigraphTone: "ink",
    scrollStart: 0.0,
    scrollEnd: 0.095,
    atmosphere: "embers-gold",
    atmosphereIntensity: 1.0,
    grainOpacity: 0.075,
  },
  {
    id: "scene-02",
    number: "02",
    actIndex: 0,
    src: "/media/02-castle.jpg",
    alt: "Griffith jovem sobre uma pilha de corpos olhando para o castelo no abismo negro",
    mode: "vertical-pan",
    panDirection: "up",
    epigraph: "Quantos degraus de ossos sustentam um reino?",
    epigraphTone: "ink",
    scrollStart: 0.085,
    scrollEnd: 0.185,
    atmosphere: "embers-gold",
    atmosphereIntensity: 0.55,
    grainOpacity: 0.075,
  },
  {
    id: "scene-03",
    number: "03",
    actIndex: 0,
    src: "/media/03-snow-duel.jpg",
    alt: "Duelo final na neve entre Griffith e Guts com o clarão da lâmina",
    mode: "widescreen",
    objectPosition: "50% 72%",
    epigraph: "Ninguém pertence ao sonho de outro homem.",
    epigraphTone: "ink",
    scrollStart: 0.175,
    scrollEnd: 0.275,
    atmosphere: "snow-dark",
    atmosphereIntensity: 1.0,
    grainOpacity: 0.07,
  },
  {
    id: "scene-04",
    number: "04",
    actIndex: 1,
    src: "/media/04-eclipse-color.jpg",
    alt: "O Eclipse colorido com o Sol Negro sobre os Apóstolos em círculo",
    mode: "widescreen",
    kicker: "ATO II // O ECLIPSE",
    title: "O ECLIPSE",
    scrollStart: 0.27,
    scrollEnd: 0.365,
    atmosphere: "crimson-ash",
    atmosphereIntensity: 1.25,
    grainOpacity: 0.17,
  },
  {
    id: "scene-05",
    number: "05",
    actIndex: 1,
    src: "/media/05-femto.jpg",
    alt: "Femto emergindo sob os dedos gigantes da Mão de Deus e o Sol Negro",
    mode: "vertical-pan",
    panDirection: "down",
    epigraph: "Eu sacrifico.",
    epigraphTone: "sacrifice",
    scrollStart: 0.355,
    scrollEnd: 0.455,
    atmosphere: "crimson-ash",
    atmosphereIntensity: 1.15,
    grainOpacity: 0.11,
  },
  {
    id: "scene-06",
    number: "06",
    actIndex: 1,
    src: "/media/06-guts-eclipse.jpg",
    alt: "Guts mutilado cercado pelos Apóstolos sob a sombra da Mão de Deus",
    mode: "vertical-pan",
    panDirection: "down",
    scrollStart: 0.445,
    scrollEnd: 0.545,
    atmosphere: "crimson-ash",
    atmosphereIntensity: 1.35,
    grainOpacity: 0.12,
  },
  {
    id: "scene-07",
    number: "07",
    actIndex: 2,
    src: "/media/07-black-swordsman.jpg",
    alt: "O Espadachim Negro apoiado na Dragonslayer em gravura de nanquim",
    mode: "monolith",
    align: "left",
    kicker: "ATO III // A FÚRIA",
    title: "O ESPADACHIM NEGRO",
    epigraph:
      "Ódio é o lugar onde vão os homens que não conseguem encarar a própria tristeza.",
    epigraphTone: "ink",
    scrollStart: 0.54,
    scrollEnd: 0.635,
    atmosphere: "rage-sparks",
    atmosphereIntensity: 0.75,
    grainOpacity: 0.08,
  },
  {
    id: "scene-08",
    number: "08",
    actIndex: 2,
    src: "/media/08-giant-brand.jpg",
    alt: "Guts de costas sobre as ruínas encarando a Marca do Sacrifício gigante em chamas",
    mode: "vertical-pan",
    panDirection: "down",
    scrollStart: 0.625,
    scrollEnd: 0.725,
    atmosphere: "crimson-ash",
    atmosphereIntensity: 1.2,
    grainOpacity: 0.09,
  },
  {
    id: "scene-09",
    number: "09",
    actIndex: 2,
    src: "/media/09-berserker-armor.jpg",
    alt: "Guts agachado trajando a Armadura Berserker em nanquim denso",
    mode: "monolith",
    align: "right",
    epigraph: "Para vencer monstros, ele vestiu a própria condenação.",
    epigraphTone: "ink",
    scrollStart: 0.715,
    scrollEnd: 0.815,
    atmosphere: "rage-sparks",
    atmosphereIntensity: 1.8,
    grainOpacity: 0.1,
  },
  {
    id: "scene-10",
    number: "10",
    actIndex: 3,
    src: "/media/10-hill-of-swords.jpg",
    alt: "Guts caminhando sozinho pela Colina das Espadas coberta de neve",
    mode: "polarity-white",
    kicker: "ATO IV // O LUTADOR",
    title: "A COLINA DAS ESPADAS",
    epigraphTone: "dark",
    scrollStart: 0.81,
    scrollEnd: 0.91,
    atmosphere: "snow-light",
    atmosphereIntensity: 1.0,
    grainOpacity: 0.045,
    isLightPolarity: true,
  },
  {
    id: "scene-11",
    number: "11",
    actIndex: 3,
    src: "/media/11-moon-epilogue.jpg",
    alt: "Guts deitado sobre o tronco olhando para a lua crescente no céu noturno",
    mode: "monolith",
    align: "left",
    kicker: "EPÍLOGO",
    title: "O LUTADOR",
    epigraph: "Ele sangra. Ele cai. E continua lutando.",
    epigraphTone: "ink",
    scrollStart: 0.9,
    scrollEnd: 1.0,
    atmosphere: "moon-dust",
    atmosphereIntensity: 0.85,
    grainOpacity: 0.065,
  },
];

export function getActForProgress(progress: number): number {
  const p = Math.max(0, Math.min(1, progress));
  for (let i = ACTS.length - 1; i >= 0; i--) {
    if (p >= ACTS[i].scrollStart) return i;
  }
  return 0;
}

export function getSceneForProgress(progress: number): SceneDefinition {
  const p = Math.max(0, Math.min(1, progress));
  // Prefer the scene whose center is closest, or last scene at the end
  let best = SCENES[0];
  let bestDist = Infinity;
  for (const s of SCENES) {
    if (p >= s.scrollStart && p <= s.scrollEnd) {
      const center = (s.scrollStart + s.scrollEnd) / 2;
      const dist = Math.abs(p - center);
      if (dist < bestDist) {
        bestDist = dist;
        best = s;
      }
    }
  }
  if (bestDist === Infinity) {
    return p >= 0.5 ? SCENES[SCENES.length - 1] : SCENES[0];
  }
  return best;
}
