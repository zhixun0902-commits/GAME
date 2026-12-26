import React from 'react';
import { REALM_THEME_META } from '../data/realms';
import { getRealmVisualStageById, RealmVisualStageConfig, RealmVisualStageId } from '../data/realmVisuals';
import { RealmThemeId } from '../types/game';

interface InkBackdropProps {
  theme: RealmThemeId;
  visualStage?: RealmVisualStageConfig | null;
  previewStageId?: RealmVisualStageId | null;
}

export const InkBackdrop: React.FC<InkBackdropProps> = ({
  theme,
  visualStage,
  previewStageId,
}) => {
  const palette = REALM_THEME_META[theme] ?? REALM_THEME_META.sumo;
  const activeStage = previewStageId ? getRealmVisualStageById(previewStageId) : visualStage;

  const skyTop = activeStage ? activeStage.backdrop.skyTop : palette.skyTop;
  const skyBottom = activeStage ? activeStage.backdrop.skyBottom : palette.skyBottom;
  const mountainFar = activeStage ? activeStage.backdrop.mountainFar : palette.mountainFar;
  const mountainMid = activeStage ? activeStage.backdrop.mountainMid : palette.mountainMid;
  const mountainNear = activeStage ? activeStage.backdrop.mountainNear : palette.mountainNear;
  const cloudFill = activeStage ? activeStage.backdrop.cloudFill : palette.cloudFill;
  const sunColor = activeStage ? activeStage.backdrop.sunOrMoonGlow : palette.sunColor;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-500"
      aria-hidden="true"
      style={{
        background: activeStage?.isChaosRealm
          ? `radial-gradient(ellipse at 28% 18%, rgba(186,112,255,0.22) 0%, transparent 52%), radial-gradient(ellipse at 74% 82%, rgba(245,196,82,0.14) 0%, transparent 55%), linear-gradient(180deg, ${skyTop} 0%, ${skyBottom} 100%)`
          : activeStage?.isDarkScene
            ? `radial-gradient(ellipse at 25% 15%, rgba(126,158,224,0.16) 0%, transparent 55%), linear-gradient(180deg, ${skyTop} 0%, ${skyBottom} 100%)`
            : `radial-gradient(ellipse at 20% 10%, rgba(255,252,244,0.85) 0%, transparent 55%), radial-gradient(ellipse at 85% 90%, rgba(196,181,152,0.38) 0%, transparent 60%), linear-gradient(180deg, ${skyTop} 0%, ${skyBottom} 100%)`,
      }}
    >
      {/* Ambient ink sun / celestial halo */}
      <div
        className="absolute right-[8%] top-[7%] h-44 w-44 rounded-full transition-colors duration-1000 md:h-64 md:w-64"
        style={{
          background: `radial-gradient(circle, ${sunColor} 0%, transparent 72%)`,
        }}
      />

      {/* Immortal Realm Ambient God Rays for global backdrop */}
      {activeStage?.isImmortalRealm && (
        <div
          className="animate-god-ray absolute -top-12 left-[24%] h-[85vh] w-56 opacity-35"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,232,148,0.45) 0%, rgba(255,244,205,0.12) 60%, transparent 95%)',
          }}
        />
      )}

      {/* Chaos Realm Ambient Cosmic Nebula Band */}
      {activeStage?.isChaosRealm && (
        <div
          className="animate-cloud-slow absolute inset-x-0 top-[14%] h-72 opacity-40"
          style={{
            background:
              'radial-gradient(ellipse at 50% 45%, rgba(194,126,255,0.32) 0%, rgba(245,196,82,0.14) 45%, transparent 75%)',
            filter: 'blur(24px)',
          }}
        />
      )}

      {/* Far drifting clouds */}
      <svg
        className="animate-cloud-slow absolute -left-[10%] bottom-[22%] h-40 w-[125%] opacity-60 will-change-transform"
        viewBox="0 0 1200 180"
        preserveAspectRatio="none"
      >
        <path
          d="M0,120 C140,60 280,145 430,90 C580,35 720,130 880,82 C1020,40 1120,110 1200,75 L1200,180 L0,180 Z"
          fill={cloudFill}
        />
      </svg>

      {/* Distant mountain ridge */}
      <svg
        className="absolute bottom-[40px] left-0 h-[36vh] w-full opacity-38 transition-all duration-1000"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
      >
        <path
          d="M0,210 C120,140 210,165 310,110 C420,50 510,180 650,140 C780,102 890,40 1040,125 C1170,198 1310,95 1440,150 L1440,320 L0,320 Z"
          fill={mountainFar}
        />
      </svg>

      {/* Midground ink peaks */}
      <svg
        className="absolute bottom-[32px] left-0 h-[28vh] w-full opacity-32 transition-all duration-1000"
        viewBox="0 0 1440 280"
        preserveAspectRatio="none"
      >
        <path
          d="M0,190 C140,115 240,210 380,155 C520,100 660,220 820,130 C960,55 1090,185 1260,120 C1340,90 1400,145 1440,125 L1440,280 L0,280 Z"
          fill={mountainMid}
        />
      </svg>

      {/* Lower drifting mist sea */}
      <svg
        className="animate-cloud-reverse absolute -left-[8%] bottom-[48px] h-28 w-[120%] opacity-65 will-change-transform"
        viewBox="0 0 1200 140"
        preserveAspectRatio="none"
      >
        <path
          d="M0,70 C180,25 320,105 520,55 C720,5 910,95 1200,40 L1200,140 L0,140 Z"
          fill={cloudFill}
        />
      </svg>

      {/* Foreground silhouette ink mountain edges */}
      <svg
        className="absolute bottom-0 left-0 h-[18vh] w-full opacity-22 transition-all duration-1000"
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
      >
        <path
          d="M0,110 C180,45 340,125 560,92 C780,60 980,135 1190,65 C1310,25 1390,85 1440,70 L1440,160 L0,160 Z"
          fill={mountainNear}
        />
      </svg>
    </div>
  );
};
