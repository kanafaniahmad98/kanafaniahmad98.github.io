import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const ClosingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const ctaSpring = spring({
    fps,
    frame,
    config: {
      damping: 100,
      stiffness: 200,
    },
  });

  const taglineOpacity = interpolate(frame, [30, 50], [0, 1], {
    extrapolateRight: "clamp",
  });

  const buttonOpacity = interpolate(frame, [60, 80], [0, 1], {
    extrapolateRight: "clamp",
  });

  const pulse = interpolate(
    Math.sin(frame / 15),
    [-1, 1],
    [1, 1.05]
  );

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #1a365d 0%, #c53030 100%)",
        justifyContent: "center",
        alignItems: "center",
        padding: "0 120px",
      }}
    >
      {/* Animated stars */}
      {[...Array(30)].map((_, i) => {
        const starOpacity = interpolate(
          frame,
          [i * 3, i * 3 + 20],
          [0, 0.6],
          { extrapolateRight: "clamp" }
        );
        const rotation = (frame + i * 10) % 360;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${(i * 77) % 95 + 2}%`,
              top: `${(i * 53) % 90 + 5}%`,
              fontSize: 20 + (i % 4) * 8,
              opacity: starOpacity,
              color: "white",
              transform: `rotate(${rotation}deg)`,
            }}
          >
            ★
          </div>
        );
      })}

      <div
        style={{
          textAlign: "center",
          color: "white",
          transform: `scale(${ctaSpring})`,
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Main CTA */}
        <h1
          style={{
            fontSize: 96,
            fontWeight: 900,
            margin: 0,
            marginBottom: 40,
            fontFamily: "system-ui, -apple-system, sans-serif",
            textShadow: "0 6px 30px rgba(0,0,0,0.4)",
            letterSpacing: "-0.02em",
          }}
        >
          Join the Revolution
        </h1>

        {/* Tagline */}
        <p
          style={{
            fontSize: 48,
            fontWeight: 600,
            margin: 0,
            marginBottom: 60,
            opacity: taglineOpacity,
            color: "#fed7d7",
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}
        >
          Built by Americans, for American businesses
        </p>

        {/* CTA Button */}
        <div
          style={{
            opacity: buttonOpacity,
            transform: `scale(${pulse})`,
          }}
        >
          <div
            style={{
              display: "inline-block",
              background: "white",
              color: "#1a365d",
              padding: "28px 80px",
              borderRadius: 12,
              fontSize: 36,
              fontWeight: 700,
              boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
              fontFamily: "system-ui, -apple-system, sans-serif",
              cursor: "pointer",
            }}
          >
            Get Started Today →
          </div>
        </div>

        {/* Website */}
        <p
          style={{
            fontSize: 32,
            fontWeight: 500,
            margin: 0,
            marginTop: 40,
            opacity: buttonOpacity,
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}
        >
          www.affiniti.com
        </p>
      </div>

      {/* Bottom flag stripe */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: "100%",
          height: 12,
          background: "linear-gradient(90deg, #c53030 0%, white 50%, #2c5282 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
