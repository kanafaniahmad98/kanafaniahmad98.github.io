import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const OpeningScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleSpring = spring({
    fps,
    frame,
    config: {
      damping: 100,
    },
  });

  const subtitle1Opacity = interpolate(frame, [30, 50], [0, 1], {
    extrapolateRight: "clamp",
  });

  const subtitle2Opacity = interpolate(frame, [60, 80], [0, 1], {
    extrapolateRight: "clamp",
  });

  const problemOpacity = interpolate(frame, [90, 110], [0, 1], {
    extrapolateRight: "clamp",
  });

  const scale = interpolate(titleSpring, [0, 1], [0.8, 1]);

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #1a365d 0%, #2c5282 100%)",
        justifyContent: "center",
        alignItems: "center",
        padding: "0 120px",
      }}
    >
      {/* American flag inspired corner decoration */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 200,
          height: 200,
          background: "linear-gradient(135deg, #c53030 0%, #e53e3e 100%)",
          opacity: 0.3,
          clipPath: "polygon(0 0, 100% 0, 0 100%)",
        }}
      />

      <div
        style={{
          textAlign: "center",
          color: "white",
          maxWidth: 1200,
        }}
      >
        {/* Main title */}
        <h1
          style={{
            fontSize: 96,
            fontWeight: 900,
            margin: 0,
            marginBottom: 40,
            transform: `scale(${scale})`,
            fontFamily: "system-ui, -apple-system, sans-serif",
            letterSpacing: "-0.02em",
            textShadow: "0 4px 20px rgba(0,0,0,0.3)",
          }}
        >
          Small Businesses
        </h1>

        {/* Subtitle 1 */}
        <p
          style={{
            fontSize: 52,
            fontWeight: 600,
            margin: 0,
            marginBottom: 24,
            opacity: subtitle1Opacity,
            color: "#fed7d7",
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}
        >
          The Backbone of America 🇺🇸
        </p>

        {/* Subtitle 2 */}
        <p
          style={{
            fontSize: 40,
            fontWeight: 400,
            margin: 0,
            marginBottom: 60,
            opacity: subtitle2Opacity,
            color: "#bee3f8",
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}
        >
          Powering communities. Creating jobs. Building dreams.
        </p>

        {/* Problem statement */}
        <div
          style={{
            opacity: problemOpacity,
            fontSize: 36,
            fontWeight: 600,
            color: "#fbd38d",
            padding: "32px 48px",
            borderLeft: "6px solid #e53e3e",
            background: "rgba(255, 255, 255, 0.1)",
            borderRadius: 8,
            textAlign: "left",
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}
        >
          But they've been shut out of the newly digitized economy.
        </div>
      </div>

      {/* Stars decoration */}
      {[...Array(8)].map((_, i) => {
        const starDelay = i * 15;
        const starOpacity = interpolate(
          frame,
          [starDelay, starDelay + 20],
          [0, 0.4],
          { extrapolateRight: "clamp" }
        );
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${10 + (i * 80) % 90}%`,
              top: `${15 + (i * 60) % 70}%`,
              fontSize: 32,
              opacity: starOpacity,
              color: "white",
            }}
          >
            ★
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
