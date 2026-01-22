import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

interface FeatureCardProps {
  title: string;
  description: string;
  icon: string;
  delay: number;
  color: string;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({
  title,
  description,
  icon,
  delay,
  color,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({
    fps,
    frame: frame - delay,
    config: {
      damping: 200,
      stiffness: 100,
      mass: 0.5,
    },
  });

  const scale = interpolate(entrance, [0, 1], [0.8, 1]);
  const opacity = interpolate(entrance, [0, 1], [0, 1]);
  const translateY = interpolate(entrance, [0, 1], [50, 0]);

  const hover = interpolate(
    Math.sin((frame - delay) / 10),
    [-1, 1],
    [0, 8]
  );

  return (
    <div
      style={{
        background: "white",
        borderRadius: 16,
        padding: "32px 28px",
        boxShadow: `0 10px 30px rgba(0, 0, 0, 0.1), 0 0 0 2px ${color}20`,
        transform: `scale(${scale}) translateY(${translateY + hover}px)`,
        opacity,
        transition: "all 0.3s ease",
        minHeight: 200,
        display: "flex",
        flexDirection: "column",
        gap: 16,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Accent bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: 4,
          background: color,
        }}
      />

      {/* Icon */}
      <div
        style={{
          fontSize: 48,
          marginBottom: 8,
        }}
      >
        {icon}
      </div>

      {/* Title */}
      <h3
        style={{
          fontSize: 24,
          fontWeight: 700,
          color: "#1a365d",
          margin: 0,
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        {title}
      </h3>

      {/* Description */}
      <p
        style={{
          fontSize: 16,
          color: "#4a5568",
          margin: 0,
          lineHeight: 1.6,
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        {description}
      </p>
    </div>
  );
};
