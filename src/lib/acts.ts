export type AtmosphereMode =
  | "rain-fine"
  | "feathers-soft"
  | "ash-edges"
  | "embers-edges"
  | "petals-subtle"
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
 * 4 orchestral movements synced to exact emotional boundaries across 3400vh.
 * Audio volumes and startOffsets preserved from measured ffmpeg analysis.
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
    scrollEnd: 0.275,
  },
  {
    index: 1,
    title: "O Eclipse",
    trackSrc: "/audio/02-blood-and-guts.mp3",
    trackTitle: "Blood and Guts",
    composer: "Shiro Sagisu",
    startOffset: 0.5,
    volume: 0.9,
    scrollStart: 0.275,
    scrollEnd: 0.518,
  },
  {
    index: 2,
    title: "A Fúria",
    trackSrc: "/audio/03-my-brother.mp3",
    trackTitle: "My Brother",
    composer: "Shiro Sagisu",
    startOffset: 0.0,
    volume: 0.44,
    scrollStart: 0.518,
    scrollEnd: 0.805,
  },
  {
    index: 3,
    title: "O Lutador",
    trackSrc: "/audio/04-guts-theme.mp3",
    trackTitle: "Guts' Theme",
    composer: "Susumu Hirasawa",
    startOffset: 0.8,
    volume: 0.88,
    scrollStart: 0.805,
    scrollEnd: 1.0,
  },
];

export const RUPTURE_SACRIFICE = {
  start: 0.275,
  end: 0.328,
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
    scrollEnd: 0.095,
    subtitle: "Houve um tempo em que carregar uma espada ainda parecia escolha.",
    atmosphere: "rain-fine",
    grainOpacity: 0.055,
    entryStyle: "slit",
  },
  {
    id: "scene-02",
    actIndex: 0,
    src: "/media/02-griffith-dream.mp4",
    label: "Griffith sob céu claro com penas",
    playbackRate: 0.58,
    scrollStart: 0.098,
    scrollEnd: 0.186,
    subtitle: "A pureza de um sonho esconde o preço que ele vai exigir.",
    atmosphere: "feathers-soft",
    grainOpacity: 0.045,
  },
  {
    id: "scene-03",
    actIndex: 0,
    src: "/media/03-behelit-omen.mp4",
    label: "Presságio do Behelit",
    playbackRate: 0.62,
    scrollStart: 0.189,
    scrollEnd: 0.272,
    atmosphere: "none",
    grainOpacity: 0.06,
  },
  {
    id: "scene-04",
    actIndex: 1,
    src: "/media/04-femto-eclipse.mp4",
    label: "Femto diante do Eclipse",
    playbackRate: 0.78,
    scrollStart: 0.328,
    scrollEnd: 0.422,
    subtitle: "Ele vendeu todos que o amavam por um par de asas.",
    atmosphere: "ash-edges",
    grainOpacity: 0.07,
    entryStyle: "cut",
  },
  {
    id: "scene-05",
    actIndex: 1,
    src: "/media/05-eclipse-blood.mp4",
    label: "Guts banhado em sangue no Eclipse",
    playbackRate: 0.8,
    scrollStart: 0.425,
    scrollEnd: 0.515,
    subtitle: "E deixou um único homem vivo para testemunhar.",
    atmosphere: "none",
    grainOpacity: 0.065,
  },
  {
    id: "scene-06",
    actIndex: 2,
    src: "/media/06-black-swordsman-rain.mp4",
    label: "O Espadachim Negro na chuva",
    playbackRate: 0.62,
    scrollStart: 0.518,
    scrollEnd: 0.61,
    subtitle:
      "Ódio é o lugar onde vão os homens que não conseguem encarar a própria tristeza.",
    atmosphere: "rain-fine",
    grainOpacity: 0.06,
    entryStyle: "slash",
  },
  {
    id: "scene-07",
    actIndex: 2,
    src: "/media/07-berserker-armor.mp4",
    label: "Armadura Berserker",
    playbackRate: 0.88,
    scrollStart: 0.613,
    scrollEnd: 0.708,
    subtitle: "Para vencer monstros, ele vestiu a própria condenação.",
    atmosphere: "none",
    grainOpacity: 0.065,
    entryStyle: "heavy",
  },
  {
    id: "scene-08",
    actIndex: 2,
    src: "/media/08-berserker-rage.mp4",
    label: "A Fúria no campo vermelho",
    playbackRate: 0.82,
    scrollStart: 0.711,
    scrollEnd: 0.802,
    atmosphere: "embers-edges",
    grainOpacity: 0.07,
  },
  {
    id: "scene-09",
    actIndex: 3,
    src: "/media/09-white-silence.mp4",
    label: "Silêncio branco em nanquim",
    playbackRate: 0.8,
    scrollStart: 0.805,
    scrollEnd: 0.9,
    subtitle: "Depois de toda a fúria, só resta o silêncio de quem sobreviveu.",
    atmosphere: "none",
    grainOpacity: 0.04,
    isLightPolarity: true,
    entryStyle: "cut",
  },
  {
    id: "scene-10",
    actIndex: 3,
    src: "/media/10-flower-epilogue.mp4",
    label: "A flor no horizonte",
    playbackRate: 0.82,
    scrollStart: 0.904,
    scrollEnd: 1.0,
    subtitle: "Ele sangra. Ele cai. E continua lutando.",
    atmosphere: "petals-subtle",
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
