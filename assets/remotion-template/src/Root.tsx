import { Composition } from "remotion";
import { AIProductVideo } from "./AIProductVideo";
import { AIProductVideoProps } from "./AIProductVideo/types";
import { VIDEO } from "./AIProductVideo/theme";
import propsData from "../props.json";

export const Root = () => {
  const props = propsData as AIProductVideoProps;
  const audioFrames = Math.ceil((props.audioDurationMs / 1000) * VIDEO.fps);
  const totalFrames = audioFrames + VIDEO.readingPause;

  return (
    <Composition
      id="AIProductVideo"
      component={AIProductVideo}
      durationInFrames={totalFrames}
      fps={VIDEO.fps}
      width={VIDEO.width}
      height={VIDEO.height}
      defaultProps={props}
    />
  );
};
