import { MAX_REALM_INDEX, REALM_STAGES } from './realms';

export type RealmVisualStageId =
  | 'mortal_ink'
  | 'spirit_dusk'
  | 'star_dao'
  | 'tribulation_cloud'
  | 'immortal_realm'
  | 'chaos_primordial';

export type PedestalType =
  | 'stone_mat'
  | 'bagua_jade'
  | 'triple_lotus'
  | 'thunder_array'
  | 'golden_lotus_cloud'
  | 'chaos_lotus_astrolabe';

export type HaloType =
  | 'none'
  | 'jade_glow'
  | 'dharma_wheel'
  | 'golden_wheel_lightning'
  | 'ninefold_immortal_wings'
  | 'dao_law_wheel';

export type ParticleMode =
  | 'sparse_motes'
  | 'orbit_motes'
  | 'stardust_ribbons'
  | 'lightning_sparks'
  | 'immortal_petals'
  | 'chaos_runes';

export interface RealmVisualStageConfig {
  id: RealmVisualStageId;
  order: 1 | 2 | 3 | 4 | 5 | 6;
  shortLabel: string;
  realmRangeLabel: string;
  sceneTitle: string;
  sampleRealmIndex: number;
  isDarkScene: boolean;
  isImmortalRealm: boolean;
  isChaosRealm?: boolean;
  backdrop: {
    skyTop: string;
    skyMid: string;
    skyBottom: string;
    sunOrMoonGlow: string;
    mountainFar: string;
    mountainMid: string;
    mountainNear: string;
    cloudFill: string;
    mistTint: string;
    accent: string;
    secondary: string;
  };
  typography: {
    titleColor: string;
    titleShadow: string;
    sealVariant: 'solid' | 'jade' | 'gold' | 'outline';
    subtitleBg: string;
    subtitleBorder: string;
    subtitleText: string;
    hintBg: string;
    hintText: string;
  };
  avatarEffects: {
    hoverAmplitudePx: number;
    baseLiftPx: number;
    pedestalType: PedestalType;
    haloType: HaloType;
    shieldDome: boolean;
    electricArcs: boolean;
    qiRibbons: boolean;
    particleMode: ParticleMode;
    particleCount: number;
    particlePrimary: string;
    particleSecondary: string;
    auraRings: number;
    haloColor: string;
    haloSecondary: string;
  };
}

export const REALM_VISUAL_STAGES: RealmVisualStageConfig[] = [
  {
    id: 'mortal_ink',
    order: 1,
    shortLabel: '凡塵素墨',
    realmRangeLabel: '凡人～練氣',
    sceneTitle: '凡界．素墨',
    sampleRealmIndex: 0,
    isDarkScene: false,
    isImmortalRealm: false,
    backdrop: {
      skyTop: '#f6f1e6',
      skyMid: '#efe7d6',
      skyBottom: '#e3d9c3',
      sunOrMoonGlow: 'rgba(184, 58, 45, 0.14)',
      mountainFar: '#b8b7ad',
      mountainMid: '#8a8e85',
      mountainNear: '#4d544e',
      cloudFill: '#faf6ec',
      mistTint: 'rgba(244, 240, 230, 0.72)',
      accent: '#2d6a62',
      secondary: '#7a8a7e',
    },
    typography: {
      titleColor: '#1f2421',
      titleShadow: '0 2px 10px rgba(245, 239, 226, 0.95)',
      sealVariant: 'solid',
      subtitleBg: 'rgba(248, 243, 232, 0.85)',
      subtitleBorder: 'rgba(114, 96, 68, 0.28)',
      subtitleText: '#39413c',
      hintBg: 'rgba(245, 239, 226, 0.86)',
      hintText: '#525954',
    },
    avatarEffects: {
      hoverAmplitudePx: 0,
      baseLiftPx: 0,
      pedestalType: 'stone_mat',
      haloType: 'none',
      shieldDome: false,
      electricArcs: false,
      qiRibbons: false,
      particleMode: 'sparse_motes',
      particleCount: 6,
      particlePrimary: '#7cb3a8',
      particleSecondary: '#d8e3db',
      auraRings: 1,
      haloColor: 'rgba(188, 212, 203, 0.45)',
      haloSecondary: 'rgba(245, 239, 226, 0.65)',
    },
  },
  {
    id: 'spirit_dusk',
    order: 2,
    shortLabel: '靈山暮霞',
    realmRangeLabel: '築基～金丹',
    sceneTitle: '凡界．靈山暮霞',
    sampleRealmIndex: 10,
    isDarkScene: false,
    isImmortalRealm: false,
    backdrop: {
      skyTop: '#f5ece0',
      skyMid: '#eed8bc',
      skyBottom: '#d7c8b8',
      sunOrMoonGlow: 'rgba(218, 146, 62, 0.34)',
      mountainFar: '#99a8a6',
      mountainMid: '#5b7975',
      mountainNear: '#2d4745',
      cloudFill: '#fdf1df',
      mistTint: 'rgba(248, 224, 188, 0.56)',
      accent: '#287166',
      secondary: '#d49a42',
    },
    typography: {
      titleColor: '#1f2b29',
      titleShadow: '0 2px 12px rgba(252, 241, 222, 0.92)',
      sealVariant: 'jade',
      subtitleBg: 'rgba(252, 243, 225, 0.88)',
      subtitleBorder: 'rgba(166, 124, 51, 0.38)',
      subtitleText: '#5e4314',
      hintBg: 'rgba(252, 243, 225, 0.88)',
      hintText: '#544a38',
    },
    avatarEffects: {
      hoverAmplitudePx: 3,
      baseLiftPx: 3,
      pedestalType: 'bagua_jade',
      haloType: 'jade_glow',
      shieldDome: false,
      electricArcs: false,
      qiRibbons: false,
      particleMode: 'orbit_motes',
      particleCount: 10,
      particlePrimary: '#4ab8a6',
      particleSecondary: '#f0be5b',
      auraRings: 2,
      haloColor: 'rgba(62, 166, 148, 0.52)',
      haloSecondary: 'rgba(232, 182, 86, 0.6)',
    },
  },
  {
    id: 'star_dao',
    order: 3,
    shortLabel: '星河道韻',
    realmRangeLabel: '元嬰～煉虛',
    sceneTitle: '雲巔．星河道韻',
    sampleRealmIndex: 20,
    isDarkScene: true,
    isImmortalRealm: false,
    backdrop: {
      skyTop: '#151c2f',
      skyMid: '#242b47',
      skyBottom: '#342f52',
      sunOrMoonGlow: 'rgba(136, 164, 242, 0.30)',
      mountainFar: '#3d456b',
      mountainMid: '#272f4c',
      mountainNear: '#151a2e',
      cloudFill: '#434b72',
      mistTint: 'rgba(116, 140, 210, 0.24)',
      accent: '#9bd8cc',
      secondary: '#e9c46a',
    },
    typography: {
      titleColor: '#f8f0dc',
      titleShadow: '0 2px 16px rgba(10, 14, 28, 0.92), 0 0 18px rgba(155, 216, 204, 0.35)',
      sealVariant: 'gold',
      subtitleBg: 'rgba(22, 29, 51, 0.78)',
      subtitleBorder: 'rgba(233, 196, 106, 0.45)',
      subtitleText: '#f4dfab',
      hintBg: 'rgba(20, 26, 46, 0.78)',
      hintText: '#d6def2',
    },
    avatarEffects: {
      hoverAmplitudePx: 7,
      baseLiftPx: 8,
      pedestalType: 'triple_lotus',
      haloType: 'dharma_wheel',
      shieldDome: false,
      electricArcs: false,
      qiRibbons: true,
      particleMode: 'stardust_ribbons',
      particleCount: 14,
      particlePrimary: '#9ce6da',
      particleSecondary: '#ffd97d',
      auraRings: 3,
      haloColor: 'rgba(140, 214, 204, 0.48)',
      haloSecondary: 'rgba(238, 192, 92, 0.65)',
    },
  },
  {
    id: 'tribulation_cloud',
    order: 4,
    shortLabel: '九天劫雲',
    realmRangeLabel: '合體～飛升',
    sceneTitle: '蒼穹．九天劫雲',
    sampleRealmIndex: 36,
    isDarkScene: true,
    isImmortalRealm: false,
    backdrop: {
      skyTop: '#16131c',
      skyMid: '#272030',
      skyBottom: '#3c2d23',
      sunOrMoonGlow: 'rgba(224, 174, 72, 0.34)',
      mountainFar: '#3d3345',
      mountainMid: '#29212e',
      mountainNear: '#16111a',
      cloudFill: '#453848',
      mistTint: 'rgba(196, 148, 72, 0.22)',
      accent: '#f4c55c',
      secondary: '#b894ff',
    },
    typography: {
      titleColor: '#ffe9b8',
      titleShadow: '0 2px 16px rgba(10, 8, 14, 0.95), 0 0 22px rgba(244, 197, 92, 0.45)',
      sealVariant: 'gold',
      subtitleBg: 'rgba(24, 19, 30, 0.82)',
      subtitleBorder: 'rgba(244, 197, 92, 0.5)',
      subtitleText: '#ffe094',
      hintBg: 'rgba(24, 19, 30, 0.82)',
      hintText: '#e6d8c0',
    },
    avatarEffects: {
      hoverAmplitudePx: 10,
      baseLiftPx: 9,
      pedestalType: 'thunder_array',
      haloType: 'golden_wheel_lightning',
      shieldDome: true,
      electricArcs: true,
      qiRibbons: true,
      particleMode: 'lightning_sparks',
      particleCount: 16,
      particlePrimary: '#ffd86b',
      particleSecondary: '#d1b0ff',
      auraRings: 3,
      haloColor: 'rgba(244, 194, 82, 0.62)',
      haloSecondary: 'rgba(184, 146, 255, 0.58)',
    },
  },
  {
    id: 'immortal_realm',
    order: 5,
    shortLabel: '飛升仙界',
    realmRangeLabel: '真仙～道祖',
    sceneTitle: '仙界．祥雲仙闕',
    sampleRealmIndex: 44,
    isDarkScene: false,
    isImmortalRealm: true,
    backdrop: {
      skyTop: '#fffdf7',
      skyMid: '#f7efd8',
      skyBottom: '#e5efe7',
      sunOrMoonGlow: 'rgba(255, 218, 122, 0.52)',
      mountainFar: '#c6d9d2',
      mountainMid: '#94baaf',
      mountainNear: '#629186',
      cloudFill: '#fffcf4',
      mistTint: 'rgba(255, 240, 200, 0.64)',
      accent: '#c48d24',
      secondary: '#2d8a7e',
    },
    typography: {
      titleColor: '#5c3c08',
      titleShadow: '0 2px 14px rgba(255, 250, 232, 0.98), 0 0 22px rgba(242, 196, 86, 0.48)',
      sealVariant: 'gold',
      subtitleBg: 'rgba(255, 251, 240, 0.90)',
      subtitleBorder: 'rgba(202, 152, 48, 0.5)',
      subtitleText: '#6d490d',
      hintBg: 'rgba(255, 251, 240, 0.88)',
      hintText: '#5e5032',
    },
    avatarEffects: {
      hoverAmplitudePx: 13,
      baseLiftPx: 11,
      pedestalType: 'golden_lotus_cloud',
      haloType: 'ninefold_immortal_wings',
      shieldDome: false,
      electricArcs: false,
      qiRibbons: true,
      particleMode: 'immortal_petals',
      particleCount: 20,
      particlePrimary: '#f5c54e',
      particleSecondary: '#73d4c4',
      auraRings: 4,
      haloColor: 'rgba(248, 202, 86, 0.72)',
      haloSecondary: 'rgba(116, 212, 194, 0.55)',
    },
  },
  {
    id: 'chaos_primordial',
    order: 6,
    shortLabel: '鴻蒙道境',
    realmRangeLabel: '混元無極以上',
    sceneTitle: '鴻蒙．大道',
    sampleRealmIndex: 76,
    isDarkScene: true,
    isImmortalRealm: false,
    isChaosRealm: true,
    backdrop: {
      skyTop: '#090611',
      skyMid: '#170f26',
      skyBottom: '#26173a',
      sunOrMoonGlow: 'rgba(196, 134, 255, 0.36)',
      mountainFar: '#2c1e45',
      mountainMid: '#1c122e',
      mountainNear: '#0d0816',
      cloudFill: '#332250',
      mistTint: 'rgba(58, 34, 92, 0.45)',
      accent: '#f5c95e',
      secondary: '#c88cff',
    },
    typography: {
      titleColor: '#ffeaab',
      titleShadow: '0 2px 18px rgba(8, 4, 18, 0.96), 0 0 26px rgba(214, 152, 255, 0.62)',
      sealVariant: 'gold',
      subtitleBg: 'rgba(19, 12, 32, 0.86)',
      subtitleBorder: 'rgba(245, 201, 94, 0.58)',
      subtitleText: '#ffeaab',
      hintBg: 'rgba(19, 12, 32, 0.84)',
      hintText: '#e5d4fa',
    },
    avatarEffects: {
      hoverAmplitudePx: 15,
      baseLiftPx: 13,
      pedestalType: 'chaos_lotus_astrolabe',
      haloType: 'dao_law_wheel',
      shieldDome: false,
      electricArcs: false,
      qiRibbons: true,
      particleMode: 'chaos_runes',
      particleCount: 24,
      particlePrimary: '#ffd978',
      particleSecondary: '#cf94ff',
      auraRings: 5,
      haloColor: 'rgba(202, 138, 255, 0.58)',
      haloSecondary: 'rgba(245, 201, 94, 0.7)',
    },
  },
];

export const REALM_VISUAL_BY_ID: Record<RealmVisualStageId, RealmVisualStageConfig> =
  REALM_VISUAL_STAGES.reduce(
    (acc, stage) => {
      acc[stage.id] = stage;
      return acc;
    },
    {} as Record<RealmVisualStageId, RealmVisualStageConfig>
  );

export function getRealmVisualStageById(id: RealmVisualStageId): RealmVisualStageConfig {
  return REALM_VISUAL_BY_ID[id] ?? REALM_VISUAL_STAGES[0];
}

/**
 * Map a player's realmIndex (0..MAX_REALM_INDEX) to one of the 6 visual evolution stages:
 * 1. 凡人～練氣   (major 0..1)  -> mortal_ink
 * 2. 築基～金丹   (major 2..3)  -> spirit_dusk
 * 3. 元嬰～煉虛   (major 4..6)  -> star_dao
 * 4. 合體～飛升   (major 7..10) -> tribulation_cloud
 * 5. 真仙～道祖   (major 11..18)-> immortal_realm
 * 6. 混元無極以上 (major >= 19) -> chaos_primordial
 */
export function getRealmVisualStage(realmIndex: number): RealmVisualStageConfig {
  const safeIndex = Math.max(0, Math.min(MAX_REALM_INDEX, Math.floor(realmIndex || 0)));
  const stage = REALM_STAGES[safeIndex];
  const majorIndex = stage ? stage.majorIndex : 0;

  if (majorIndex <= 1) return REALM_VISUAL_BY_ID.mortal_ink;
  if (majorIndex <= 3) return REALM_VISUAL_BY_ID.spirit_dusk;
  if (majorIndex <= 6) return REALM_VISUAL_BY_ID.star_dao;
  if (majorIndex <= 10) return REALM_VISUAL_BY_ID.tribulation_cloud;
  if (majorIndex <= 18) return REALM_VISUAL_BY_ID.immortal_realm;
  return REALM_VISUAL_BY_ID.chaos_primordial;
}
