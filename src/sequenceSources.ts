import celeryDance from '../media/celery2.mp4'
import celeryCloseup from '../media/celery4.mp4'
import celeryMusic from '../media/celery.mp3'
import oysterDance from '../media/oyster1.mp4'
import oysterCloseup from '../media/oyster3.mp4'
import oysterMusic from '../media/oyster.mp3'
import tayneDance from '../media/tayne3.mp4'
import tayneCloseup from '../media/tayne4.mp4'
import tayneMusic from '../media/tayne.mp3'

export const sequenceNames = ['celery', 'oyster', 'tayne'] as const
export type SequenceName = typeof sequenceNames[number]
export type SequenceSource = { dance: string; closeup: string; music: string }

/** Static URLs in the demo and self-contained data URLs in the packaged builds. */
export const sequenceSources: Record<SequenceName, SequenceSource> = {
  celery: { dance: celeryDance, closeup: celeryCloseup, music: celeryMusic },
  oyster: { dance: oysterDance, closeup: oysterCloseup, music: oysterMusic },
  tayne: { dance: tayneDance, closeup: tayneCloseup, music: tayneMusic },
}
