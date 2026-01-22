import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

export const PatrioticBackground: React.FC = () => {
  const frame = useCurrentFrame();

  const gradientPosition = interpolate(frame, [0, 300], [0, 100], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      {/* Base gradient */}
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          background: `linear-gradient(135deg,
            #f7fafc 0%,
            #edf2f7 ${gradientPosition}%,
            #e2e8f0 100%)`,
        }}
      />

      {/* Subtle stars pattern */}
      {[...Array(15)].map((_, i) => {
        const starOpacity = interpolate(
          frame,
          [i * 10, i * 10 + 20],
          [0, 0.15],
          { extrapolateRight: "clamp" }
        );
        const rotation = interpolate(frame, [0, 600], [0, 360]);

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${15 + (i * 70) % 90}%`,
              top: `${10 + (i * 50) % 80}%`,
              fontSize: 24 + (i % 3) * 12,
              opacity: starOpacity,
              transform: `rotate(${rotation}deg)`,
              color: "#2c5282",
            }}
          >
            ★
          </div>
        );
      })}

      {/* Red accent stripes */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: 4,
          background: "linear-gradient(90deg, #c53030 0%, #e53e3e 50%, #c53030 100%)",
          opacity: 0.6,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: "100%",
          height: 4,
          background: "linear-gradient(90deg, #c53030 0%, #e53e3e 50%, #c53030 100%)",
          opacity: 0.6,
        }}
      />
    </AbsoluteFill>
  );
};
