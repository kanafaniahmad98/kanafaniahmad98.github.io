import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FeatureCard } from "./FeatureCard";
import { PatrioticBackground } from "./PatrioticBackground";

export const FeaturesScene: React.FC = () => {
  const frame = useCurrentFrame();

  const titleOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: "clamp",
  });

  const features = [
    {
      title: "Digital Payment Solutions",
      description:
        "Accept payments anywhere, anytime. From card readers to online checkouts.",
      icon: "💳",
      color: "#2c5282",
      delay: 20,
    },
    {
      title: "Inventory Management",
      description:
        "Track your stock in real-time. Never run out or overstock again.",
      icon: "📦",
      color: "#c53030",
      delay: 35,
    },
    {
      title: "Customer Insights",
      description:
        "Understand your customers better. Build loyalty that lasts.",
      icon: "📊",
      color: "#2c5282",
      delay: 50,
    },
    {
      title: "Team Collaboration",
      description:
        "Connect your entire team. Share data, streamline operations.",
      icon: "🤝",
      color: "#c53030",
      delay: 65,
    },
    {
      title: "Financial Dashboard",
      description:
        "See your business health at a glance. Make informed decisions.",
      icon: "💰",
      color: "#2c5282",
      delay: 80,
    },
    {
      title: "Marketing Tools",
      description:
        "Reach more customers. Grow your brand with built-in marketing.",
      icon: "📱",
      color: "#c53030",
      delay: 95,
    },
  ];

  return (
    <AbsoluteFill>
      <PatrioticBackground />

      <div
        style={{
          padding: "80px 120px",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Title */}
        <div
          style={{
            textAlign: "center",
            marginBottom: 60,
            opacity: titleOpacity,
          }}
        >
          <h2
            style={{
              fontSize: 72,
              fontWeight: 800,
              color: "#1a365d",
              margin: 0,
              marginBottom: 20,
              fontFamily: "system-ui, -apple-system, sans-serif",
            }}
          >
            Everything Your Business Needs
          </h2>
          <p
            style={{
              fontSize: 32,
              color: "#4a5568",
              margin: 0,
              fontWeight: 500,
              fontFamily: "system-ui, -apple-system, sans-serif",
            }}
          >
            One platform. Unlimited possibilities.
          </p>
        </div>

        {/* Feature cards grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 40,
            maxWidth: 1600,
            margin: "0 auto",
          }}
        >
          {features.map((feature, index) => (
            <FeatureCard
              key={index}
              title={feature.title}
              description={feature.description}
              icon={feature.icon}
              delay={feature.delay}
              color={feature.color}
            />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
