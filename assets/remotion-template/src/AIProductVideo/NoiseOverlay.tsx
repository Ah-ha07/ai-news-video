import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { THEME } from "./theme";

export const NoiseOverlay: React.FC = () => {
  const frame = useCurrentFrame();

  const noiseStyle = useMemo(
    (): React.CSSProperties => ({
      position: "absolute",
      inset: 0,
      opacity: 0.025,
      backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' seed='${frame % 30}' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
      backgroundSize: "256px 256px",
      pointerEvents: "none",
    }),
    [frame]
  );

  const gridStyle: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    opacity: 0.03,
    backgroundImage: `linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)`,
    backgroundSize: "80px 80px",
    pointerEvents: "none",
  };

  const glowX = 540 + Math.sin(frame * 0.04) * 200;
  const glowY = 720 + Math.cos(frame * 0.04) * 150;
  const glowStyle: React.CSSProperties = {
    position: "absolute",
    left: glowX - 50,
    top: glowY - 50,
    width: 100,
    height: 100,
    borderRadius: "50%",
    background: `radial-gradient(circle, ${THEME.primary}30 0%, transparent 70%)`,
    filter: "blur(80px)",
    pointerEvents: "none",
  };

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={noiseStyle} />
      <div style={gridStyle} />
      <div style={glowStyle} />
    </AbsoluteFill>
  );
};
