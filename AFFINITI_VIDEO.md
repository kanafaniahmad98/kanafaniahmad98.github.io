# Affiniti Brand Video

A patriotic, interactive promotional video for Affiniti - The OS for American SMEs.

## Video Overview

**Duration:** 21 seconds (630 frames at 30fps)
**Resolution:** 1920x1080 (Full HD)
**Theme:** Patriotic American small business empowerment

## Video Structure

### 1. Opening Scene (0-5 seconds)
**The Problem**
- Dramatic introduction highlighting small businesses as "The Backbone of America 🇺🇸"
- Emphasizes how they've been shut out of the digitized economy
- Patriotic blue gradient background with animated stars
- American flag-inspired corner decoration

### 2. Hero Scene (5-10 seconds)
**Introducing Affiniti**
- Bold reveal of the Affiniti brand name
- Tagline: "The OS for SMEs in America" with red-to-blue gradient
- Promise to empower small businesses with digital tools
- Patriotic color scheme (red, white, and blue)

### 3. Features Scene (10-16 seconds)
**Interactive Feature Cards**
Six animated cards showcasing Affiniti's capabilities:

1. **💳 Digital Payment Solutions** (Blue accent)
   - Accept payments anywhere, anytime

2. **📦 Inventory Management** (Red accent)
   - Real-time stock tracking

3. **📊 Customer Insights** (Blue accent)
   - Build lasting customer loyalty

4. **🤝 Team Collaboration** (Red accent)
   - Connect your entire team

5. **💰 Financial Dashboard** (Blue accent)
   - Business health at a glance

6. **📱 Marketing Tools** (Red accent)
   - Built-in marketing capabilities

Each card features:
- Smooth spring animations with staggered entrance
- Subtle floating hover effects
- Color-coded accent bars (alternating red/blue)
- Clean, modern design

### 4. Closing Scene (16-21 seconds)
**Call to Action**
- "Join the Revolution" with animated stars
- "Built by Americans, for American businesses"
- Pulsing "Get Started Today →" button
- Website: www.affiniti.com
- Red-white-blue flag stripe at bottom

## Patriotic Design Elements

- **Colors:**
  - Primary Blue: `#1a365d` and `#2c5282`
  - Accent Red: `#c53030` and `#e53e3e`
  - Clean White backgrounds

- **Visual Elements:**
  - Animated stars throughout
  - American flag-inspired gradients
  - Red, white, and blue stripes
  - 🇺🇸 flag emoji

- **Typography:**
  - Bold, confident sans-serif fonts
  - Large, impactful headlines
  - Clear hierarchy

## Interactive Features

- **Smooth Animations:** Spring physics for natural movement
- **Card Interactions:** Each card has a subtle floating animation
- **Staggered Entrances:** Elements appear in sequence for visual interest
- **Dynamic Effects:** Rotating stars, pulsing buttons, gradient shifts

## Rendering the Video

### Preview in Studio
```bash
npm start
```
Select "AffinitiBrand" from the composition list.

### Render Final Video
```bash
npm run build:affiniti
```
Output: `out/affiniti.mp4`

### Custom Render Options
```bash
# Higher quality
npx remotion render AffinitiBrand out/affiniti.mp4 --quality 100

# Different format
npx remotion render AffinitiBrand out/affiniti.webm --codec vp9

# Specific frame range
npx remotion render AffinitiBrand out/affiniti.mp4 --frames=0-300
```

## Customization

All scenes are modular and can be customized:

- **OpeningScene.tsx** - Modify problem statement and messaging
- **HeroScene.tsx** - Update Affiniti branding and tagline
- **FeaturesScene.tsx** - Add/remove/edit feature cards
- **ClosingScene.tsx** - Change call-to-action and website
- **FeatureCard.tsx** - Adjust card styling and animations
- **PatrioticBackground.tsx** - Customize background effects

### Adding More Features

Edit `src/Affiniti/FeaturesScene.tsx` and add to the features array:

```typescript
{
  title: "Your Feature Name",
  description: "Feature description",
  icon: "🎯",
  color: "#2c5282", // Blue or "#c53030" for Red
  delay: 110, // Animation delay in frames
}
```

## Technical Details

- **Framework:** Remotion 4.0
- **Language:** TypeScript + React
- **Animations:** Spring physics, interpolations, sequences
- **Styling:** Inline CSS-in-JS
- **Composition:** Modular scene-based architecture

## Brand Guidelines Followed

✅ Patriotic American theme
✅ Focus on small business empowerment
✅ Clean, professional design
✅ Interactive and engaging
✅ Feature cards highlighting capabilities
✅ Strong call-to-action
✅ Red, white, and blue color palette
