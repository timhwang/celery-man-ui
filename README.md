# Celery Man UI

Build a retro desktop with 21 React components. Arrange Celery Man, Oyster, and Tayne on a stage, drop a transparent dancer into your own layout, or play the video sequences with music.

[Try the figure stage](https://timhwang.github.io/celery-man-ui/#figurestage) · [Explore the desktop](https://timhwang.github.io/celery-man-ui/) · [Get v0.3.0](https://github.com/timhwang/celery-man-ui/releases/tag/v0.3.0)

This unofficial fan project takes its visual cues from Tim and Eric’s [Celery Man sketch](https://www.youtube.com/watch?v=a8K6QUPmv8Q). The interactive showcase was inspired by [Evangelion UI](https://www.ff.bio/ui/evangelion).

## Install

Use matching versions of React and React DOM, either 18 or 19. Install the prebuilt package from GitHub Releases.

```sh
npm install https://github.com/timhwang/celery-man-ui/releases/download/v0.3.0/celery-man-ui-0.3.0.tgz
```

The package includes ES modules, CommonJS, and TypeScript declarations. Import the stylesheet once in your app.

```tsx
import { Desktop, FigureStage } from 'celery-man-ui'
import 'celery-man-ui/styles.css'

export default function Computer() {
  return (
    <Desktop theme="classic" style={{ padding: 24 }}>
      <FigureStage />
    </Desktop>
  )
}
```

## FigureStage

Select a dancer and drag or use the arrow keys to move them. Adjust each dancer’s size, rotation, speed, and direction independently. Mirror a figure, pause the dance, or scrub through poses. Change the backdrop and turn on music to complete the scene.

Use **Solo** to isolate one dancer. **Save PNG** opens a preview of the visible figures with a transparent background at 1200 × 600 pixels. Use **Download PNG** or save the preview directly.

Set `defaultSelected="tayne"` to start on Tayne. Pass `music` and `onMusicChange` together to control the soundtrack from another button.

The figures are transparent 2D cutouts from the sketch. You can pose each dancer by choosing a recorded frame. Individual joints and 3D angles aren’t editable.

## DanceFigure

Use [DanceFigure](https://timhwang.github.io/celery-man-ui/#dancefigure) for a single dancer without the stage controls. Set the width to scale the figure proportionally.

```tsx
import { DanceFigure } from 'celery-man-ui'

export function Tayne() {
  return <DanceFigure name="tayne" speed={0.75} mirrored style={{ width: 160 }} />
}
```

| Prop | Behavior |
| --- | --- |
| `name` | Choose `celery` (default), `oyster`, or `tayne`. |
| `speed` | Multiply playback speed. The default is 1. Zero holds the current pose. |
| `paused` | Pause or resume. Omit to respect the viewer’s reduced motion preference. |
| `reverse`, `mirrored` | Play backward or flip the figure horizontally. |
| `frame` | Hold a zero-based playback frame. Set to `undefined` to resume from that pose. |
| `onFrameChange` | Receive the current frame index as playback advances. |

For a custom scrubber, use `figureSources[name].frames.length - 1` as the maximum index. Each entry in `frames` identifies a zero-based cell in the WebP sheet, counting across each row. The source also exposes `src`, `fps`, `columns`, `rows`, and the `width` and `height` of one cell.

The package embeds the sheets as data URLs. If your app uses a Content Security Policy, allow `data:` in `img-src` for figures and in `media-src` for music and video.

## SequencePlayer

The player supports server-side rendering. Playback starts in the browser with music muted. If the viewer prefers reduced motion, the player starts paused.

The player embeds six MP4 clips and three MP3 loops as data URLs. The bundled media needs no separate network requests at runtime.

Use `defaultSequence` for the initial selection. In uncontrolled mode, the player remembers settings separately for each sequence. To manage a setting in your app, pass its value and change handler together.

| Value | Change handler | Behavior |
| --- | --- | --- |
| `sequence` | `onSequenceChange` | Select `celery`, `oyster`, or `tayne`. |
| `speed` | `onSpeedChange` | Play video at 0.25× to 2×. Music stays at its original tempo. |
| `loopLength` | `onLoopLengthChange` | Loop the first 25–100% of each clip. |
| `volume` | `onVolumeChange` | Set music volume from 0 to 100. |
| `sound` | `onSoundChange` | Enable or mute music. |
| `triple` | `onTripleChange` | Show three videos when enabled. |

Set `showSliders={false}` to hide the sliders. Pass `sources` to replace media for individual sequences. The remaining sequences keep their bundled media.

```tsx
import { SequencePlayer } from 'celery-man-ui'

export function Player() {
  return <SequencePlayer
    defaultSequence="celery"
    sources={{
      celery: { dance: '/wide.mp4', closeup: '/face.mp4', music: '/theme.mp3' },
    }}
  />
}
```

## Other components

| Group | Exports |
| --- | --- |
| Desktop | `Desktop`, `Window`, `Dialog`, `Shortcut` |
| Forms | `Button`, `Input`, `Select`, `Slider`, `Checkbox`, `Radio`, `Fieldset` |
| Feedback | `Progress`, `StatusBar`, `Terminal` |
| Sequences and artwork | `SequenceList`, `MediaFrame`, `IdentityScan`, `PixelIcon` |

Choose `classic`, `grape`, or `mono` with the `Desktop` theme prop. For a custom palette, add `className="studio"` to a desktop and override [CSS properties](src/styles.css) after importing the package stylesheet.

```css
.cm-desktop.studio[data-theme] {
  --cm-bg: #8bdad5;
  --cm-accent: #643794;
}
```

## Develop locally

Use Node.js 24. Run `npm ci` and `npm run dev`, then open the local URL printed by Vite.

- `npm run typecheck` checks the library and demo.
- `npm run build && npm test` rebuilds `dist/` and tests the package exports and rendered markup.
- `npm run build:demo` creates the static site in `site/`. Run `npm run preview` to inspect it locally.

## License and media credits

The [MIT license](LICENSE) covers the code only. The transparent figures come directly from the sketch. The player clips and music come from [skluck/celery-man](https://github.com/skluck/celery-man), a project based on [Alex Meub’s CINCO desktop](https://celeryman.alexmeub.com/). See [MEDIA.md](MEDIA.md) for details.
