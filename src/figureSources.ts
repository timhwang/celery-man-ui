import special from '../media/figures/4d3d3d3.webp'
import celery from '../media/figures/celery.webp'
import oyster from '../media/figures/oyster.webp'
import tayne from '../media/figures/tayne.webp'
import type { SequenceName } from './sequenceSources'

export type FigureSource = {
  src: string
  /** Width and height of one cell, in pixels. */
  width: number
  height: number
  columns: number
  rows: number
  /** Zero-based cell indices, in playback order. */
  frames: number[]
  fps: number
}

const fps = 30000 / 1001

export const figureSources: Record<SequenceName, FigureSource> = {
  // Play the jacket swing back and forth, without doubling the end poses.
  celery: {
    src: celery, width: 240, height: 384, columns: 9, rows: 5, fps,
    frames: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 43, 42, 41, 40, 39, 38, 37, 36, 35, 34, 33, 32, 31, 30, 29, 28, 27, 26, 25, 24, 23, 22, 21, 20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  },
  oyster: {
    src: oyster, width: 280, height: 384, columns: 6, rows: 6, fps,
    frames: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 0, 1, 2, 3, 4],
  },
  tayne: {
    src: tayne, width: 328, height: 384, columns: 6, rows: 4, fps,
    frames: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 0, 1, 2, 3, 4, 5],
  },
}

// First full swing after the command, in the original sequence order.
export const specialSource: FigureSource = {
  src: special, width: 240, height: 384, columns: 8, rows: 6, fps,
  frames: Array.from({ length: 48 }, (_, i) => i),
}
