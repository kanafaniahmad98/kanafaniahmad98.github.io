# Remotion Video Project

This project uses [Remotion](https://www.remotion.dev/) to create videos programmatically with React.

## Getting Started

### Install Dependencies
```bash
npm install
```

### Start the Remotion Studio
```bash
npm start
```
This will open the Remotion Studio in your browser where you can preview your video compositions.

### Render a Video
```bash
npm run build
```
This will render the HelloWorld composition to `out/video.mp4`.

## Project Structure

- `src/Root.tsx` - Main entry point, defines all compositions
- `src/HelloWorld/` - Sample video composition with Arabic text
- `src/index.ts` - Registers the root component
- `remotion.config.ts` - Remotion configuration

## Creating Your Own Video

1. Edit `src/HelloWorld/index.tsx` to customize the video content
2. Change the text, colors, and animations as needed
3. Preview your changes in Remotion Studio (`npm start`)
4. Render the final video with `npm run build`

## Available Compositions

- **HelloWorld** - A simple animated text composition featuring your name in Arabic
  - Duration: 5 seconds (150 frames at 30fps)
  - Resolution: 1920x1080
  - Customizable title text and color

## Learn More

- [Remotion Documentation](https://www.remotion.dev/docs)
- [Remotion Examples](https://www.remotion.dev/showcase)
