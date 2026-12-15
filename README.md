# Celery Man UI

Build a retro desktop with 18 React components, from beveled buttons and collapsible windows to a command terminal and a sequence selector.

[Try the live desktop](https://timhwang.github.io/celery-man-ui/) · [Download v0.1.0](https://github.com/timhwang/celery-man-ui/releases/tag/v0.1.0)

This unofficial fan project takes its visual cues from Tim and Eric’s [Celery Man sketch](https://www.youtube.com/watch?v=a8K6QUPmv8Q). The interactive component showcase was inspired by [Evangelion UI](https://www.ff.bio/ui/evangelion).

## Install

Use an app with matching versions of React and React DOM, either 18 or 19. Install the prebuilt package from GitHub Releases.

```sh
npm install https://github.com/timhwang/celery-man-ui/releases/download/v0.1.0/celery-man-ui-0.1.0.tgz
```

The package includes ES modules, CommonJS, TypeScript declarations, and a stylesheet. Import the CSS once in your app.

## Choose a sequence

Select a name to update the terminal. Double-click the title bar or use its arrow button to collapse the window.

```tsx
import { useState } from 'react'
import { Desktop, SequenceList, Terminal, Window } from 'celery-man-ui'
import 'celery-man-ui/styles.css'

const sequences = ['Celery Man', 'Oyster', 'Tayne'].map(name => ({
  value: name,
  label: name,
}))

export default function Computer() {
  const [name, setName] = useState('Celery Man')

  return (
    <Desktop theme="classic" scanlines style={{ padding: 24 }}>
      <Window title="Sequences" icon="computer" active collapsible>
        <SequenceList items={sequences} value={name} onValueChange={setName} />
        <Terminal lines={[`${name} sequence ready.`]} />
      </Window>
    </Desktop>
  )
}
```

## Components

| Group | Exports | Usage |
| --- | --- | --- |
| Desktop | `Desktop`, `Window`, `Dialog`, `Shortcut` | Pass `onClose` to show a window’s close button. Control a dialog with `open` and `onClose`. |
| Forms | `Button`, `Input`, `Select`, `Slider`, `Checkbox`, `Radio`, `Fieldset` | Use native form props. Supply `label` for a checkbox or radio and `legend` for a fieldset. |
| Feedback | `Progress`, `StatusBar`, `Terminal` | Give progress an accessible name. Pass `onCommand` to add a terminal prompt that forwards trimmed input to your app. |
| Sequences and artwork | `SequenceList`, `MediaFrame`, `IdentityScan`, `PixelIcon` | Frame your own images or video. Import `iconNames` for the list of available pixel icons. |

## Customize the desktop

Choose `classic`, `grape`, or `mono` with the `theme` prop. To customize one desktop, give it `className="studio"` and load your overrides after the package CSS.

```css
.cm-desktop.studio[data-theme] {
  --cm-bg: #8bdad5;
  --cm-accent: #643794;
  --cm-mono: ui-monospace, monospace;
}
```

See [the stylesheet](src/styles.css) for the full set of custom properties.

## Develop locally

Use Node.js 24. From the repository root, run `npm ci` and `npm run dev`. Open the local URL printed by Vite.

- `npm run typecheck` checks the library and demo.
- `npm run build && npm test` rebuilds `dist/` and tests the package exports and rendered markup.
- `npm run build:demo` creates the static site in `site/`. Run `npm run preview` to inspect it locally.

## License and artwork

The code is [MIT licensed](LICENSE).

The live demo streams existing MP4 dance clips and MP3 music loops from [skluck/celery-man](https://github.com/skluck/celery-man), a project based on [Alex Meub’s CINCO desktop](https://celeryman.alexmeub.com/). The files belong to their respective owners and are outside the package and its code license. The player needs access to `raw.githubusercontent.com`.

Select the speaker to enable the active sequence’s music. Pause, collapse or close the preview to stop playback. The demo respects the browser’s reduced motion preference by starting paused.
