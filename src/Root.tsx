import { Composition } from "remotion";
import { HelloWorld } from "./HelloWorld";
import { AffinitiBrand } from "./Affiniti";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="HelloWorld"
        component={HelloWorld}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          titleText: "أحمد كنعفاني",
          titleColor: "#000000",
        }}
      />
      <Composition
        id="AffinitiBrand"
        component={AffinitiBrand}
        durationInFrames={630}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
