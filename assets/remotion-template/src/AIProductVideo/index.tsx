import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { AIProductVideoProps } from "./types";
import { THEME, VIDEO } from "./theme";
import { HookScene } from "./HookScene";
import { ContentScene } from "./ContentScene";
import { EndCardScene } from "./EndCardScene";
import { NoiseOverlay } from "./NoiseOverlay";
import { ProgressBar } from "./ProgressBar";
import { SubtitleDisplay } from "./SubtitleDisplay";

const FADE = VIDEO.fadeFrames;

const FadeIn: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, FADE], [0, 1], {
    extrapolateRight: "clamp",
  });
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

const FadeOut: React.FC<{
  children: React.ReactNode;
  durationInFrames: number;
}> = ({ children, durationInFrames }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [durationInFrames - FADE, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

export const AIProductVideo: React.FC<AIProductVideoProps> = (props) => {
  const { fps, durationInFrames } = useVideoConfig();

  const audioFrames = Math.ceil((props.audioDurationMs / 1000) * fps);
  const totalContentFrames = audioFrames + VIDEO.readingPause;

  // Scene durations (proportional to audio)
  const hookFrames = Math.round(audioFrames * 0.25);
  const contentFrames = Math.round(audioFrames * 0.55);
  const endCardFrames = totalContentFrames - hookFrames - contentFrames;

  // Scene start offsets (with fade overlap)
  const hookStart = 0;
  const contentStart = hookFrames - FADE;
  const endCardStart = contentStart + contentFrames - FADE;

  // Audio volume fade in/out
  const audioFadeInFrames = Math.round(fps * 1);
  const audioFadeOutFrames = Math.round(fps * 1.5);

  return (
    <AbsoluteFill style={{ background: THEME.bg }}>
      {/* Audio layer */}
      {props.audioFile && (
        <Audio
          src={staticFile(props.audioFile)}
          volume={(f) => {
            const fadeIn = interpolate(f, [0, audioFadeInFrames], [0, 1], {
              extrapolateRight: "clamp",
            });
            const fadeOut = interpolate(
              f,
              [audioFrames - audioFadeOutFrames, audioFrames],
              [1, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );
            return Math.min(fadeIn, fadeOut);
          }}
        />
      )}

      {/* Hook Scene - 25% */}
      <Sequence from={hookStart} durationInFrames={hookFrames}>
        <FadeOut durationInFrames={hookFrames}>
          <HookScene
            hookText={props.hookText}
            coreData={props.coreData}
            teamBadge={props.teamBadge}
          />
        </FadeOut>
      </Sequence>

      {/* Content Scene - 55% */}
      <Sequence from={contentStart} durationInFrames={contentFrames}>
        <FadeIn>
          <FadeOut durationInFrames={contentFrames}>
            <ContentScene
              slides={props.slides}
              title={props.title}
            />
          </FadeOut>
        </FadeIn>
      </Sequence>

      {/* EndCard Scene - 15% + pause */}
      <Sequence from={endCardStart} durationInFrames={endCardFrames + FADE}>
        <FadeIn>
          <EndCardScene
            brandName={props.brandName}
            endCardText={props.endCardText}
          />
        </FadeIn>
      </Sequence>

      {/* Subtitle overlay - always on top */}
      <SubtitleDisplay subtitles={props.subtitles} />

      {/* Noise overlay */}
      <NoiseOverlay />

      {/* Progress bar */}
      <ProgressBar />
    </AbsoluteFill>
  );
};
