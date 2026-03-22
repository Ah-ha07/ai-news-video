import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { THEME, FONTS, SPRING_CONFIG, VIDEO } from "./theme";

interface Props {
  brandName: string;
  endCardText: string;
}

export const EndCardScene: React.FC<Props> = ({ brandName, endCardText }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Avatar with rotating halo
  const avatarProgress = spring({ frame, fps, config: SPRING_CONFIG, delay: 0 });
  const haloRotation = frame * 2;

  // Brand name
  const brandProgress = spring({ frame, fps, config: SPRING_CONFIG, delay: 8 });

  // CTA text
  const ctaProgress = spring({ frame, fps, config: SPRING_CONFIG, delay: 14 });

  // Three buttons - staggered horizontal entrance
  const btn1Progress = spring({ frame, fps, config: SPRING_CONFIG, delay: 20 });
  const btn2Progress = spring({ frame, fps, config: SPRING_CONFIG, delay: 25 });
  const btn3Progress = spring({ frame, fps, config: SPRING_CONFIG, delay: 30 });

  const buttons = [
    { label: "👍 点赞", progress: btn1Progress, offset: -60 },
    { label: "🔄 转发", progress: btn2Progress, offset: 0 },
    { label: "➕ 关注", progress: btn3Progress, offset: 60 },
  ];

  return (
    <AbsoluteFill
      style={{
        background: THEME.bg,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: `0 ${VIDEO.paddingX}px`,
        gap: 36,
      }}
    >
      {/* Avatar with halo */}
      <div
        style={{
          position: "relative",
          opacity: avatarProgress,
          transform: `scale(${interpolate(avatarProgress, [0, 1], [0.6, 1])})`,
        }}
      >
        {/* Rotating halo */}
        <div
          style={{
            position: "absolute",
            inset: -12,
            borderRadius: "50%",
            border: `2px solid transparent`,
            borderTopColor: THEME.primary,
            borderRightColor: THEME.secondary,
            transform: `rotate(${haloRotation}deg)`,
            willChange: "transform",
          }}
        />
        {/* Avatar circle */}
        <div
          style={{
            width: 100,
            height: 100,
            borderRadius: "50%",
            background: `linear-gradient(135deg, ${THEME.primary}, ${THEME.secondary})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span
            style={{
              fontSize: 44,
              fontWeight: 800,
              color: THEME.bg,
              fontFamily: FONTS.body,
            }}
          >
            舅
          </span>
        </div>
      </div>

      {/* Brand name */}
      <div
        style={{
          opacity: brandProgress,
          transform: `translateY(${interpolate(brandProgress, [0, 1], [15, 0])}px)`,
        }}
      >
        <h2
          style={{
            fontFamily: FONTS.cnTitle,
            fontSize: 48,
            fontWeight: 800,
            color: THEME.white,
            margin: 0,
            textShadow: `0 0 30px ${THEME.primary}30`,
          }}
        >
          {brandName}
        </h2>
      </div>

      {/* CTA text */}
      <div
        style={{
          opacity: ctaProgress,
          transform: `translateY(${interpolate(ctaProgress, [0, 1], [10, 0])}px)`,
        }}
      >
        <p
          style={{
            fontFamily: FONTS.body,
            fontSize: 30,
            color: THEME.textMuted,
            margin: 0,
          }}
        >
          {endCardText}
        </p>
      </div>

      {/* Three buttons - staggered horizontal */}
      <div
        style={{
          display: "flex",
          gap: 20,
          marginTop: 12,
        }}
      >
        {buttons.map((btn, i) => (
          <div
            key={i}
            style={{
              opacity: btn.progress,
              transform: `translateY(${interpolate(btn.progress, [0, 1], [btn.offset, 0])}px)`,
              willChange: "transform",
            }}
          >
            <div
              style={{
                background: i === 2
                  ? `linear-gradient(135deg, ${THEME.primary}, ${THEME.primary}cc)`
                  : THEME.cardBg,
                border: `1px solid ${i === 2 ? THEME.primary : THEME.cardBorder}`,
                borderRadius: 14,
                padding: "14px 28px",
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.body,
                  fontSize: 24,
                  fontWeight: 600,
                  color: i === 2 ? THEME.bg : THEME.white,
                }}
              >
                {btn.label}
              </span>
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
