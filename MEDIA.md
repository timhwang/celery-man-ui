# Media credits

The [MIT license](LICENSE) covers the Celery Man UI code only. The source sketch is [Dance Paul Rudd, Dance](https://www.youtube.com/watch?v=a8K6QUPmv8Q) from *Tim and Eric Awesome Show, Great Job!* on Adult Swim.

## Transparent figures

`DanceFigure` and `FigureStage` use full-body frames extracted directly from the sketch. Each WebP sprite sheet preserves the dancer’s recorded poses with the background removed. Times are approximate and refer to the copy used for extraction.

| Figure | Sketch time | Sprite sheet |
| --- | --- | --- |
| Celery Man | 0:31 | `media/figures/celery.webp` |
| Oyster | 0:43 | `media/figures/oyster.webp` |
| Tayne | 1:16 | `media/figures/tayne.webp` |

## Player clips and music

The video and music loops come from [skluck/celery-man](https://github.com/skluck/celery-man/tree/4f74aebe1c9e5f416ce2226e4339b746982b0d76), a project based on [Alex Meub’s CINCO desktop](https://celeryman.alexmeub.com/). `SequencePlayer` uses both camera views. `FigureStage` shares the music loops.

| Sequence | Dance | Close-up | Music |
| --- | --- | --- | --- |
| Celery Man | celery2.mp4 | celery4.mp4 | celery.mp3 |
| Oyster | oyster1.mp4 | oyster3.mp4 | oyster.mp3 |
| Tayne | tayne3.mp4 | tayne4.mp4 | tayne.mp3 |

The package embeds the sprite sheets, clips, and music as data URLs. The live demo serves the same assets from its own site. This unofficial project is independent of the show, cast, and network.
