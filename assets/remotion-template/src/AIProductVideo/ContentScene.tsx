import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { THEME, FONTS, SPRING_CONFIG, VIDEO } from "./theme";

interface Props {
  slides: string[];
  title: string;
}

// Height reserved for subtitles at bottom
const SUBTITLE_AREA = 220;
const CARD_HEIGHT = VIDEO.height - SUBTITLE_AREA - 120; // 120 for top label + padding

export const ContentScene: React.FC<Props> = ({ slides, title }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // How many frames per slide
  const framesPerSlide = Math.floor(durationInFrames / Math.max(slides.length, 1));

  // Current slide index
  const currentIndex = Math.min(
    Math.floor(frame / framesPerSlide),
    slides.length - 1
  );

  // Frame within current slide
  const slideFrame = frame - currentIndex * framesPerSlide;

  // Title label slides in from right (only on first appearance)
  const labelProgress = spring({
    frame,
    fps,
    config: SPRING_CONFIG,
    delay: 5,
  });

  // Each slide: spring entrance from alternating direction
  const enterFromRight = currentIndex % 2 === 0;
  const cardProgress = spring({
    frame: slideFrame,
    fps,
    config: { stiffness: 120, damping: 20, mass: 1 },
    delay: 0,
  });

  const cardX = interpolate(
    cardProgress,
    [0, 1],
    [enterFromRight ? 80 : -80, 0]
  );

  // Fade out near end of each slide (except last)
  const isLastSlide = currentIndex >= slides.length - 1;
  const fadeOut = isLastSlide
    ? 1
    : interpolate(
        slideFrame,
        [framesPerSlide - 12, framesPerSlide],
        [1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      );

  // Dot indicators
  const dots = slides.map((_, i) => i === currentIndex);

  return (
    <AbsoluteFill
      style={{
        background: THEME.bg,
        display: "flex",
        flexDirection: "column",
        padding: `40px ${VIDEO.paddingX}px 0`,
      }}
    >
      {/* Top label */}
      <div
        style={{
          opacity: labelProgress,
          transform: `translateX(${interpolate(labelProgress, [0, 1], [60, 0])}px)`,
          willChange: "transform",
          marginBottom: 20,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 4,
              height: 28,
              background: THEME.primary,
              borderRadius: 2,
            }}
          />
          <span
            style={{
              fontFamily: FONTS.body,
              fontSize: 28,
              fontWeight: 600,
              color: THEME.textMuted,
            }}
          >
            产品速览
          </span>
        </div>

        {/* Dot indicators */}
        <div style={{ display: "flex", gap: 8 }}>
          {dots.map((active, i) => (
            <div
              key={i}
              style={{
                width: active ? 24 : 8,
                height: 8,
                borderRadius: 4,
                background: active ? THEME.primary : "rgba(255,255,255,0.2)",
                transition: "width 0.3s",
              }}
            />
          ))}
        </div>
      </div>

      {/* Slide card */}
      <div
        style={{
          flex: 1,
          maxHeight: CARD_HEIGHT,
          transform: `translateX(${cardX}px)`,
          opacity: cardProgress * fadeOut,
          willChange: "transform",
        }}
      >
        <div
          style={{
            background: THEME.cardBg,
            border: `1px solid ${THEME.cardBorder}`,
            borderRadius: 20,
            overflow: "hidden",
            height: "100%",
            boxShadow: `0 20px 60px rgba(0,0,0,0.5), 0 0 40px ${THEME.primary}10`,
          }}
        >
          <Img
            key={slides[currentIndex]}
            src={staticFile(slides[currentIndex])}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center top",
            }}
          />
        </div>
      </div>

      {/* Bottom spacer for subtitle area */}
      <div style={{ height: SUBTITLE_AREA, flexShrink: 0 }} />
    </AbsoluteFill>
  );
};
