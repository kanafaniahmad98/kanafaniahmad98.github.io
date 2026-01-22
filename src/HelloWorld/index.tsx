import React from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const HelloWorld: React.FC<{
  titleText: string;
  titleColor: string;
}> = ({ titleText, titleColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    fps,
    frame,
    config: {
      damping: 100,
    },
  });

  const opacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateRight: "clamp",
  });

  const translateY = interpolate(frame, [0, 30], [50, 0], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "white",
        justifyContent: "center",
        alignItems: "center",
        fontSize: 100,
        fontWeight: "bold",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          color: titleColor,
          transform: `scale(${scale}) translateY(${translateY}px)`,
          opacity,
        }}
      >
        {titleText}
      </div>
      <Sequence from={60}>
        <div
          style={{
            fontSize: 50,
            marginTop: 40,
            opacity: interpolate(frame, [60, 90], [0, 1], {
              extrapolateRight: "clamp",
            }),
          }}
        >
          مرحباً بكم في فيديو Remotion
        </div>
      </Sequence>
    </AbsoluteFill>
  );
};
