# Media credits

The [MIT license](LICENSE) covers the CeleryUI code only. The source sketch is [Dance Paul Rudd, Dance](https://www.youtube.com/watch?v=a8K6QUPmv8Q) from *Tim and Eric Awesome Show, Great Job!* on Adult Swim.

## Transparent figures

`DanceFigure` and `FigureStage` use full-body frames extracted directly from the sketch. Each WebP sprite sheet preserves the dancer’s recorded poses with the background removed. Times are approximate and refer to the copy used for extraction.

| Figure | Sketch time | Sprite sheet |
| --- | --- | --- |
| Celery Man | 0:31 | `media/figures/celery.webp` |
| Celery Man · 4d3d3d3 | 0:40.3 | `media/figures/4d3d3d3.webp` |
| Oyster | 0:43 | `media/figures/oyster.webp` |
| Tayne | 1:16 | `media/figures/tayne.webp` |

The recorded 4d3d3d3 swing uses 48 frames. Where the window cropped the edge of Celery Man’s hand, adjacent frames supplied the missing detail.

## Articulated figures

`RiggedFigure`, `RoutinePlayer`, and `DanceSequencer` use overlapping cutouts for each joint, with close-ups from the same footage for the heads. These parts are packed into `media/rigs/celery.webp`, `media/rigs/oyster.webp`, and `media/rigs/tayne.webp`. The editable routine returned by `engage4d3d3d3()` approximates the recorded swing with keyframes.

## Player clips and music

The video and music loops come from [skluck/celery-man](https://github.com/skluck/celery-man/tree/4f74aebe1c9e5f416ce2226e4339b746982b0d76), a project based on [Alex Meub’s CINCO desktop](https://celeryman.alexmeub.com/). `SequencePlayer` uses both camera views. `FigureStage` and `DanceSequencer` share the music loops.

| Sequence | Dance | Close-up | Music |
| --- | --- | --- | --- |
| Celery Man | celery2.mp4 | celery4.mp4 | celery.mp3 |
| Oyster | oyster1.mp4 | oyster3.mp4 | oyster.mp3 |
| Tayne | tayne3.mp4 | tayne4.mp4 | tayne.mp3 |

Oyster’s music loop trims the silent tail and crossfades the join.

## CINCO reenactment

The [CINCO demo](https://timhwang.github.io/celery-man-ui/cinco/) uses 15 short audio cues, a brief printer shot and the Oyster printout from the supplied recording. The “Paul?” reply uses the name from the computer’s opening greeting. The Celery Man and Tayne printouts are frames from their close-up clips. These scene assets are served only by the site.

The package embeds the sprite sheets, clips, and music as data URLs. The live demo serves the same assets from its own site. This unofficial project is independent of the show, cast, and network.
