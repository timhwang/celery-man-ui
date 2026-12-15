# Celery Man UI

Build a retro desktop with 19 React components, including collapsible windows, a terminal, and a sequence player with two camera views and music.

[Try the live desktop](https://timhwang.github.io/celery-man-ui/) · [Get v0.2.0](https://github.com/timhwang/celery-man-ui/releases/tag/v0.2.0)

This unofficial fan project takes its visual cues from Tim and Eric’s [Celery Man sketch](https://www.youtube.com/watch?v=a8K6QUPmv8Q). The interactive showcase was inspired by [Evangelion UI](https://www.ff.bio/ui/evangelion).

## Install

Use matching versions of React and React DOM, either 18 or 19. Install the prebuilt package from GitHub Releases.

```sh
npm install https://github.com/timhwang/celery-man-ui/releases/download/v0.2.0/celery-man-ui-0.2.0.tgz
```

The package includes ES modules, CommonJS, and TypeScript declarations. Import the stylesheet once in your app.

```tsx
import { Desktop, SequencePlayer } from 'celery-man-ui'
import 'celery-man-ui/styles.css'

export default function Computer() {
  return (
    <Desktop theme="classic" style={{ padding: 24 }}>
      <SequencePlayer defaultSequence="tayne" />
    </Desktop>
  )
}
```

## SequencePlayer

The player supports server-side rendering. Playback starts in the browser with music muted. If the viewer prefers reduced motion, the player starts paused.

The player embeds six MP4 clips and three MP3 loops as data URLs. The bundled media needs no separate network requests at runtime. If your app uses a Content Security Policy, include `data:` in its `media-src` directive.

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
<SequencePlayer
  defaultSequence="celery"
  sources={{
    celery: { dance: '/wide.mp4', closeup: '/face.mp4', music: '/theme.mp3' },
  }}
/>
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

The [MIT license](LICENSE) covers the code only. The bundled clips and music come from [skluck/celery-man](https://github.com/skluck/celery-man), a project based on [Alex Meub’s CINCO desktop](https://celeryman.alexmeub.com/). They belong to their respective owners. See [MEDIA.md](MEDIA.md) for details.
