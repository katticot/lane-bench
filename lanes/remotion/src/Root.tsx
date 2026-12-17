import { Composition } from "remotion";
import { Film } from "./Film";

// 45 s at 30 fps. Change the duration here if your film needs it, but keep it 45 s.
export const RemotionRoot: React.FC = () => (
  <Composition id="Film" component={Film} durationInFrames={45 * 30} fps={30} width={1920} height={1080} />
);
