export type AtmosphereMode =
  | "rain-fine"
  | "embers-edges"
  | "snow-fine"
  | "none";

export interface ActDefinition {
  index: number;
  title: string;
  trackSrc: string;
  trackTitle: string;
  composer: string;
  startOffset: number;
  volume: number;
  scrollStart: number;
  scrollEnd: number;
}

export interface VideoSceneDefinition {
  id: string;
  actIndex: number;
  src: string;
  label: string;
  playbackRate: number;
  scrollStart: number;
  scrollEnd: number;
  subtitle?: string;
  atmosphere: AtmosphereMode;
  grainOpacity: number;
  isLightPolarity?: boolean;
  entryStyle?: "slit" | "cut" | "slash" | "heavy";
}

/**
 * 4 orchestral movements calibrated from ffmpeg 5s loudness audits:
 * - Act 01 (-17..-15 dB): startOffset 0.6s, volume 0.78
 * - Act 02 (-14 dB heavy orchestral/choral entry at t=30s!): startOffset 30.0s, volume 0.58
 * - Act 03 (-9 dB hot master): startOffset 0.0s, volume 0.44
 * - Act 04 (-23 dB ethereal): startOffset 0.8s, volume 0.88
 */
export const ACTS: ActDefinition[] = [
  {
    index: 0,
    title: "O Sonho",
    trackSrc: "/audio/01-lamour-impitoyable.mp3",
    trackTitle: "L'Amour Impitoyable",
    composer: "Shiro Sagisu",
    startOffset: 0.6,
    volume: 0.78,
    scrollStart: 0.0,
    scrollEnd: 0.215,
  },
  {
    index: 1,
    title: "O Eclipse",
    trackSrc: "/audio/02-blood-and-guts.mp3",
    trackTitle: "Blood and Guts",
    composer: "Shiro Sagisu",
    startOffset: 30.0,
    volume: 0.58,
    scrollStart: 0.215,
    scrollEnd: 0.502,
  },
  {
    index: 2,
    title: "A Fúria",
    trackSrc: "/audio/03-my-brother.mp3",
    trackTitle: "My Brother",
    composer: "Shiro Sagisu",
    startOffset: 0.0,
    volume: 0.44,
    scrollStart: 0.502,
    scrollEnd: 0.802,
  },
  {
    index: 3,
    title: "O Lutador",
    trackSrc: "/audio/04-guts-theme.mp3",
    trackTitle: "Guts' Theme",
    composer: "Susumu Hirasawa",
    startOffset: 0.8,
    volume: 0.88,
    scrollStart: 0.802,
    scrollEnd: 1.0,
  },
];

/**
 * Guaranteed visible silence rupture between Act I & Act II (~6.5% of scroll):
 * full opacity hold between 0.223 and 0.270 while Blood and Guts explodes.
 */
export const RUPTURE_SACRIFICE = {
  start: 0.215,
  holdStart: 0.223,
  holdEnd: 0.27,
  end: 0.279,
  text: "EU SACRIFICO.",
};

export const VIDEO_SCENES: VideoSceneDefinition[] = [
  {
    id: "scene-01",
    actIndex: 0,
    src: "/media/01-hooded-rain.mp4",
    label: "Guts encapuzado sob a chuva",
    playbackRate: 0.85,
    scrollStart: 0.0,
    scrollEnd: 0.105,
    subtitle: "Houve um tempo em que carregar uma espada ainda parecia escolha.",
    atmosphere: "rain-fine",
    grainOpacity: 0.055,
    entryStyle: "slit",
  },
  {
    id: "scene-02",
    actIndex: 0,
    src: "/media/02-griffith-dream.mp4",
    label: "Griffith monocromático diante do Eclipse",
    playbackRate: 0.78,
    scrollStart: 0.108,
    scrollEnd: 0.212,
    subtitle: "A pureza de um sonho esconde o preço que ele vai exigir.",
    atmosphere: "none",
    grainOpacity: 0.05,
  },
  {
    id: "scene-03",
    actIndex: 1,
    src: "/media/03-eclipse-wall.mp4",
    label: "Guts diante do Sol Negro no Eclipse",
    playbackRate: 0.85,
    scrollStart: 0.28,
    scrollEnd: 0.39,
    subtitle: "Ele vendeu todos que o amavam por um par de asas.",
    atmosphere: "none",
    grainOpacity: 0.055,
    entryStyle: "cut",
  },
  {
    id: "scene-04",
    actIndex: 1,
    src: "/media/04-beast-darkness.mp4",
    label: "A Besta da Escuridão erguida no abismo vermelho",
    playbackRate: 0.85,
    scrollStart: 0.394,
    scrollEnd: 0.498,
    subtitle: "E deixou um único homem vivo para testemunhar.",
    atmosphere: "none",
    grainOpacity: 0.055,
  },
  {
    id: "scene-05",
    actIndex: 2,
    src: "/media/05-black-swordsman.mp4",
    label: "O Espadachim Negro em nanquim puro",
    playbackRate: 0.88,
    scrollStart: 0.502,
    scrollEnd: 0.6,
    subtitle:
      "Ódio é o lugar onde vão os homens que não conseguem encarar a própria tristeza.",
    atmosphere: "none",
    grainOpacity: 0.05,
    entryStyle: "slash",
  },
  {
    id: "scene-06",
    actIndex: 2,
    src: "/media/06-consumed-rage.mp4",
    label: "Olho em brasa carmesim consumido pela fúria",
    playbackRate: 0.85,
    scrollStart: 0.604,
    scrollEnd: 0.7,
    subtitle: "Cada passo adiante custa mais um pedaço do que sobrou dele.",
    atmosphere: "embers-edges",
    grainOpacity: 0.055,
  },
  {
    id: "scene-07",
    actIndex: 2,
    src: "/media/07-berserker-armor.mp4",
    label: "Armadura Berserker entre raios carmesins",
    playbackRate: 0.88,
    scrollStart: 0.704,
    scrollEnd: 0.798,
    subtitle: "Para vencer monstros, ele vestiu a própria condenação.",
    atmosphere: "none",
    grainOpacity: 0.055,
    entryStyle: "heavy",
  },
  {
    id: "scene-08",
    actIndex: 3,
    src: "/media/08-white-silence.mp4",
    label: "Silêncio branco em nanquim",
    playbackRate: 0.75,
    scrollStart: 0.802,
    scrollEnd: 0.896,
    subtitle: "Depois de toda a fúria, só resta o silêncio de quem sobreviveu.",
    atmosphere: "none",
    grainOpacity: 0.035,
    isLightPolarity: true,
    entryStyle: "cut",
  },
  {
    id: "scene-09",
    actIndex: 3,
    src: "/media/09-snow-epilogue.mp4",
    label: "Guts exausto na neve monocromática",
    playbackRate: 0.8,
    scrollStart: 0.9,
    scrollEnd: 1.0,
    subtitle: "Ele sangra. Ele cai. E continua lutando.",
    atmosphere: "snow-fine",
    grainOpacity: 0.045,
  },
];

export function getActForProgress(progress: number): number {
  const p = Math.max(0, Math.min(1, progress));
  for (let i = ACTS.length - 1; i >= 0; i--) {
    if (p >= ACTS[i].scrollStart) return i;
  }
  return 0;
}

export function getSceneForProgress(progress: number): VideoSceneDefinition | null {
  const p = Math.max(0, Math.min(1, progress));
  if (p >= RUPTURE_SACRIFICE.start && p < RUPTURE_SACRIFICE.end) {
    return null;
  }
  for (const s of VIDEO_SCENES) {
    if (p >= s.scrollStart && p <= s.scrollEnd) {
      return s;
    }
  }
  for (const s of VIDEO_SCENES) {
    if (p < s.scrollStart) {
      return s;
    }
  }
  return VIDEO_SCENES[VIDEO_SCENES.length - 1];
}
