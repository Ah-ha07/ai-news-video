import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { THEME, FONTS } from "./theme";
import { Subtitle } from "./types";

interface Props {
  subtitles: Subtitle[];
}

export const SubtitleDisplay: React.FC<Props> = ({ subtitles }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  const activeSub = subtitles.find(
    (s) => currentTime >= s.start && currentTime <= s.end
  );

  if (!activeSub) return null;

  const subFrame = (currentTime - activeSub.start) * fps;
  const opacity = interpolate(subFrame, [0, 6], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 60,
        left: 50,
        right: 50,
        display: "flex",
        justifyContent: "center",
        opacity,
      }}
    >
      <div
        style={{
          background: "rgba(0,0,0,0.75)",
          backdropFilter: "blur(12px)",
          padding: "16px 28px",
          borderRadius: 12,
          borderLeft: `3px solid ${THEME.primary}`,
          maxWidth: "90%",
        }}
      >
        <p
          style={{
            color: THEME.white,
            fontFamily: FONTS.body,
            fontSize: 32,
            fontWeight: 500,
            lineHeight: 1.5,
            margin: 0,
            textAlign: "center",
          }}
        >
          {activeSub.text}
        </p>
      </div>
    </div>
  );
};
