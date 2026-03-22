export interface Subtitle {
  start: number;
  end: number;
  text: string;
}

export interface AIProductVideoProps {
  title: string;
  hookText: string;
  coreData: string;
  teamBadge: string;
  contentScript: string;
  endCardText: string;
  brandName: string;
  audioFile: string;
  audioDurationMs: number;
  screenshot: string;
  recording?: string;
  slides: string[];
  subtitles: Subtitle[];
}
