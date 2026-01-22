import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { OpeningScene } from "./OpeningScene";
import { HeroScene } from "./HeroScene";
import { FeaturesScene } from "./FeaturesScene";
import { ClosingScene } from "./ClosingScene";

export const AffinitiBrand: React.FC = () => {
  return (
    <AbsoluteFill>
      {/* Opening: The Problem - Small businesses shut out */}
      <Sequence from={0} durationInFrames={150}>
        <OpeningScene />
      </Sequence>

      {/* Hero: Introducing Affiniti */}
      <Sequence from={150} durationInFrames={150}>
        <HeroScene />
      </Sequence>

      {/* Features: Interactive cards showing all capabilities */}
      <Sequence from={300} durationInFrames={180}>
        <FeaturesScene />
      </Sequence>

      {/* Closing: Call to Action */}
      <Sequence from={480} durationInFrames={150}>
        <ClosingScene />
      </Sequence>
    </AbsoluteFill>
  );
};
