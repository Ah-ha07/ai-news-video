import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "./theme";

export const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = Math.min(frame / durationInFrames, 1);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 4,
        background: "rgba(255,255,255,0.1)",
      }}
    >
      <div
        style={{
          height: "100%",
          width: `${progress * 100}%`,
          background: `linear-gradient(90deg, ${THEME.primary}, ${THEME.secondary})`,
          borderRadius: 2,
        }}
      />
    </div>
  );
};
