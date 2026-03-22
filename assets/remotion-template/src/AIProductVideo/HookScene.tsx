import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME, FONTS, SPRING_CONFIG, VIDEO } from "./theme";

interface Props {
  hookText: string;
  coreData: string;
  teamBadge: string;
}

export const HookScene: React.FC<Props> = ({ hookText, coreData, teamBadge }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Badge spring - appears first
  const badgeProgress = spring({ frame, fps, config: SPRING_CONFIG, delay: 0 });

  // Title spring - left side entrance with collision feel
  const titleLeftProgress = spring({
    frame,
    fps,
    config: { ...SPRING_CONFIG, stiffness: 130 },
    delay: 10,
  });

  // Core data - right side entrance
  const dataRightProgress = spring({
    frame,
    fps,
    config: { ...SPRING_CONFIG, stiffness: 130 },
    delay: 15,
  });

  // Decorative line
  const lineProgress = spring({ frame, fps, config: SPRING_CONFIG, delay: 22 });

  return (
    <AbsoluteFill
      style={{
        background: THEME.bg,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: `0 ${VIDEO.paddingX}px`,
        gap: 40,
      }}
    >
      {/* Team badge - top */}
      <div
        style={{
          opacity: badgeProgress,
          transform: `translateY(${interpolate(badgeProgress, [0, 1], [-20, 0])}px)`,
        }}
      >
        <span
          style={{
            background: `linear-gradient(135deg, ${THEME.primary}, ${THEME.primary}cc)`,
            color: THEME.bg,
            fontFamily: FONTS.enTitle,
            fontSize: 28,
            fontWeight: 700,
            padding: "8px 28px",
            borderRadius: 999,
            letterSpacing: 2,
            textTransform: "uppercase",
          }}
        >
          {teamBadge}
        </span>
      </div>

      {/* Hook title - slides from left */}
      <div
        style={{
          transform: `translateX(${interpolate(titleLeftProgress, [0, 1], [-120, 0])}px)`,
          opacity: titleLeftProgress,
          textAlign: "center",
          willChange: "transform",
        }}
      >
        <h1
          style={{
            fontFamily: FONTS.cnTitle,
            fontSize: 80,
            fontWeight: 900,
            color: THEME.white,
            lineHeight: 1.2,
            margin: 0,
            textShadow: `0 4px 30px ${THEME.primary}40`,
          }}
        >
          {hookText}
        </h1>
      </div>

      {/* Core data badge - slides from right */}
      <div
        style={{
          transform: `translateX(${interpolate(dataRightProgress, [0, 1], [120, 0])}px)`,
          opacity: dataRightProgress,
          willChange: "transform",
        }}
      >
        <div
          style={{
            background: THEME.cardBg,
            border: `1px solid ${THEME.secondary}50`,
            borderRadius: 16,
            padding: "16px 36px",
            backdropFilter: "blur(8px)",
          }}
        >
          <span
            style={{
              fontFamily: FONTS.enTitle,
              fontSize: 36,
              fontWeight: 700,
              color: THEME.secondary,
              letterSpacing: 1,
            }}
          >
            {coreData}
          </span>
        </div>
      </div>

      {/* Decorative line */}
      <div
        style={{
          width: interpolate(lineProgress, [0, 1], [0, 80]),
          height: 3,
          background: `linear-gradient(90deg, ${THEME.primary}, ${THEME.secondary})`,
          borderRadius: 2,
          opacity: lineProgress,
        }}
      />
    </AbsoluteFill>
  );
};
