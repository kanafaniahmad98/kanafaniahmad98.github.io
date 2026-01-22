import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const HeroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const introOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: "clamp",
  });

  const logoSpring = spring({
    fps,
    frame: frame - 20,
    config: {
      damping: 80,
      stiffness: 100,
    },
  });

  const taglineOpacity = interpolate(frame, [50, 70], [0, 1], {
    extrapolateRight: "clamp",
  });

  const descriptionOpacity = interpolate(frame, [80, 100], [0, 1], {
    extrapolateRight: "clamp",
  });

  const logoScale = interpolate(logoSpring, [0, 1], [0.5, 1]);
  const logoY = interpolate(logoSpring, [0, 1], [100, 0]);

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%)",
        justifyContent: "center",
        alignItems: "center",
        padding: "0 120px",
      }}
    >
      {/* Patriotic accent */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: 8,
          background: "linear-gradient(90deg, #c53030 0%, white 33%, white 66%, #2c5282 100%)",
        }}
      />

      <div
        style={{
          textAlign: "center",
          maxWidth: 1400,
        }}
      >
        {/* Intro text */}
        <p
          style={{
            fontSize: 36,
            fontWeight: 600,
            color: "#2d3748",
            margin: 0,
            marginBottom: 60,
            opacity: introOpacity,
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}
        >
          But introducing...
        </p>

        {/* Affiniti logo */}
        <div
          style={{
            transform: `scale(${logoScale}) translateY(${logoY}px)`,
            marginBottom: 40,
          }}
        >
          <h1
            style={{
              fontSize: 140,
              fontWeight: 900,
              color: "#1a365d",
              margin: 0,
              fontFamily: "system-ui, -apple-system, sans-serif",
              letterSpacing: "-0.03em",
              textShadow: "0 6px 30px rgba(26, 54, 93, 0.2)",
            }}
          >
            affiniti
          </h1>
        </div>

        {/* Tagline */}
        <div
          style={{
            opacity: taglineOpacity,
            marginBottom: 50,
          }}
        >
          <h2
            style={{
              fontSize: 64,
              fontWeight: 700,
              background: "linear-gradient(135deg, #c53030 0%, #2c5282 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              margin: 0,
              fontFamily: "system-ui, -apple-system, sans-serif",
            }}
          >
            The OS for SMEs in America
          </h2>
        </div>

        {/* Description */}
        <p
          style={{
            fontSize: 32,
            fontWeight: 500,
            color: "#4a5568",
            margin: 0,
            lineHeight: 1.6,
            opacity: descriptionOpacity,
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}
        >
          Empowering small businesses with the digital tools
          <br />
          they need to compete and thrive in the modern economy.
        </p>
      </div>

      {/* Decorative elements */}
      <div
        style={{
          position: "absolute",
          bottom: 60,
          left: "50%",
          transform: "translateX(-50%)",
          opacity: descriptionOpacity,
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 40,
            alignItems: "center",
          }}
        >
          <div style={{ fontSize: 40 }}>🇺🇸</div>
          <div style={{ fontSize: 40 }}>💼</div>
          <div style={{ fontSize: 40 }}>📈</div>
          <div style={{ fontSize: 40 }}>🚀</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
