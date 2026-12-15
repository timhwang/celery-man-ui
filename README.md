# CeleryUI

Build a retro desktop with 24 React components. Pose Celery Man, Oyster, and Tayne, choreograph a loop, or play the recorded dances with music.

[Reenact the sketch](https://timhwang.github.io/celery-man-ui/cinco/) · [Make a dance](https://timhwang.github.io/celery-man-ui/#dancesequencer) · [Arrange the figures](https://timhwang.github.io/celery-man-ui/#figurestage) · [Explore the desktop](https://timhwang.github.io/celery-man-ui/) · [Get v0.5.0](https://github.com/timhwang/celery-man-ui/releases/tag/v0.5.0)

This unofficial fan project takes its visual cues from Tim and Eric’s [Celery Man sketch](https://www.youtube.com/watch?v=a8K6QUPmv8Q). The interactive showcase was inspired by [Evangelion UI](https://www.ff.bio/ui/evangelion).

## CINCO

[Build a voice-controlled CINCO desktop](https://timhwang.github.io/celery-man-ui/#cinco-skydive) with the interactive Skydive guide and its downloadable React example.

[Take Paul’s seat](https://timhwang.github.io/celery-man-ui/cinco/) to play the scene. Press **Play greeting** to hear the computer. Read the italic line with your desktop voice controller or enter it in the terminal. Use “next” or “previous” to move between cues.

If you’re using Skydive, start by saying “Type ‘commands’ in the CINCO terminal and press Enter. Read the Skydive briefing, then close the panel and follow along as I play Paul.”

Improvise between lines or switch to **Free Play**. Try “Make three Taynes dance backwards”, “Raise Celery Man’s left arm and right leg”, or “Put Oyster on the left and turn the background purple”. Enter `commands` for examples or `controls` for the sliders and mute switch. The scene keeps your place while you experiment.

“Print Oyster smiling” opens your browser’s print dialog with just the photograph. Check the destination, then tell Skydive “Print” or select **Print** yourself. **Cancel** also lets you continue with “Computer?” in the script. **Preview** shows the photo and **Print photo…** retries the request if your browser suppresses the dialog.

The Tayne archive scene is scripted dialogue. It ends with **ARCHIVAL FOOTAGE MISSING**. If voice control stalls, select **Continue scene** or enter “Continue scene” in the terminal for each line, then confirm with **Yes**.

## Install

Use matching versions of React and React DOM, either 18 or 19. Install the prebuilt package from GitHub Releases.

```sh
npm install https://github.com/timhwang/celery-man-ui/releases/download/v0.5.0/celery-man-ui-0.5.0.tgz
```

The package includes ES modules, CommonJS, and TypeScript declarations. Import the stylesheet once in your app.

```tsx
import { DanceSequencer, Desktop } from 'celery-man-ui'
import 'celery-man-ui/styles.css'

export default function Computer() {
  return (
    <Desktop theme="classic" style={{ padding: 24 }}>
      <DanceSequencer storageKey="celeryui.routines.v1" />
    </Desktop>
  )
}
```

## DanceSequencer

Choose a dancer and select a pose in the filmstrip. Drag a hand or foot to bend the limb, an elbow or knee to swing it, or the hips to move the whole body. Use the sliders for precise adjustments.

**Add pose** duplicates the selected pose. Try **Mirror** on the copy, then press **Play**. Each pose takes one beat. Adjust the tempo from 40 to 240 BPM. Use **Reset pose** or **Remove** to revise the sequence.

Each dancer starts with an eight-pose routine. Choose **Preset** to preview it before replacing an existing dance. **Undo** restores your previous routine. **Follow-through** delays the torso, arms and head slightly behind the hips. It starts at 65%. Set it to zero to keep every joint on the beat.

Supply `defaultRoutine` to initialize your own, `onRoutineChange` to receive edits, and `storageKey` to save changes in local storage. Omit the key for in-memory editing. The **Routine** dialog exports and imports JSON. Importing replaces the routine for its dancer.

### Celery Man’s 4d3d3d3

Press **4d3d3d3** in the sequencer to see the recorded swing. Choose **Edit moves** to work with a pose-by-pose approximation on a separate timeline. Your custom dance stays intact.

Type `4d3d3d3` in the desktop terminal or select Celery Man in FigureStage or SequencePlayer and press **4d3d3d3**. For the recorded dance alone, render `<DanceFigure name="celery" move="4d3d3d3" />`. The `triple` command controls the three-video view separately.

## RiggedFigure

Pass a pose and change handler to enable draggable joints. Omit the handler to display a pose without controls.

```tsx
import { useState } from 'react'
import { RiggedFigure, neutralPose } from 'celery-man-ui'

export function PoseEditor() {
  const [pose, setPose] = useState(neutralPose)
  return <RiggedFigure name="tayne" pose={pose} onPoseChange={setPose} />
}
```

Left and right follow the viewer’s screen. Arms and thighs start at zero degrees pointing down. Elbows and knees rotate relative to the upper limb. Set `lean` and `head` to tilt the torso and head, or `shift` and `lift` to move the hips. These are 2D rigs, so extreme poses can show seams between parts.

## RoutinePlayer

A `Routine` contains the dancer’s `name`, integer `bpm`, and 1–32 complete `poses`. Use `parseRoutine(json)` to validate an exported routine. Pass a fractional `beat` for precise control over the authored poses, or omit it to loop with the routine’s optional `followThrough` value (0 to 1). Saved routines without this field still load.

`starterRoutine(name)` gives you a fresh copy of the choreography. `samplePlayback(routine, beat)` reproduces the moving player's follow-through. `sampleRoutine(routine, beat)` interpolates through the original keyframes, preserving velocity across beats and the loop boundary. Use `sampleRoutine(routine, beat, 'ease')` for the previous stop at each beat.

```tsx
import { RoutinePlayer, engage4d3d3d3 } from 'celery-man-ui'

const routine = engage4d3d3d3()

export function Swing() {
  return <RoutinePlayer routine={routine} />
}
```

## FigureStage

Select a dancer and drag or use the arrow keys to move them. Adjust each dancer’s size, rotation, speed, and direction independently. Mirror a figure, pause the dance, or scrub through poses. Change the backdrop and turn on music to complete the scene.

Use **Solo** to isolate one dancer. **Save PNG** opens a preview of the visible figures with a transparent background at 1200 × 600 pixels. Use **Download PNG** or save the preview directly.

Set `defaultSelected="tayne"` to start on Tayne. Pass `music` and `onMusicChange` together to control the soundtrack from another button.

FigureStage uses transparent cutouts from the recorded dances. To move individual joints, use [DanceSequencer](#dancesequencer).

## DanceFigure

Use [DanceFigure](https://timhwang.github.io/celery-man-ui/#dancefigure) for a single dancer without the stage controls. Set the width to scale the figure proportionally. Supported browsers blend adjacent frames during playback. Pausing or setting a frame shows the nearest original pose.

```tsx
import { DanceFigure } from 'celery-man-ui'

export function Tayne() {
  return <DanceFigure name="tayne" speed={0.75} mirrored style={{ width: 160 }} />
}
```

| Prop | Behavior |
| --- | --- |
| `name` | Choose `celery` (default), `oyster`, or `tayne`. |
| `move` | Choose `default` or `4d3d3d3` for Celery Man. |
| `loopLength` | Loop the first portion of the dance as a percentage. Defaults to 100. |
| `speed` | Multiply playback speed. The default is 1. Zero holds the current pose. |
| `paused` | Pause or resume. Omit to respect the viewer’s reduced motion preference. |
| `reverse`, `mirrored` | Play backward or flip the figure horizontally. |
| `frame` | Hold a zero-based playback frame. Set to `undefined` to resume from that pose. |
| `onFrameChange` | Receive the current frame index as playback advances. |

For a full-length scrubber, use `figureSources[name].frames.length - 1` as the maximum index, or `specialSource.frames.length - 1` for 4d3d3d3. Each entry in `frames` identifies a zero-based cell in the WebP sheet, counting across each row. The source also exposes `src`, `fps`, `columns`, `rows`, and the `width` and `height` of one cell.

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
| `special` | `onSpecialChange` | Play Celery Man’s recorded 4d3d3d3 dance. |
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
