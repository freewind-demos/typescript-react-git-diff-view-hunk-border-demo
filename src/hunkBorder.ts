import type { GitHunkSummary } from './gitHunkInfo'

const HUNK_BORDER_COLORS = [
  '#3b82f6',
  '#22c55e',
  '#f59e0b',
  '#a855f7',
  '#ef4444',
  '#06b6d4',
  '#ec4899',
  '#84cc16',
] as const

export const getHunkBorderColor = (hunkIndex: number) => HUNK_BORDER_COLORS[hunkIndex % HUNK_BORDER_COLORS.length]

const parseLineNumber = (value: string | null | undefined) => {
  if (!value) {
    return null
  }
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export const findHunkIndexForLine = (
  oldLineNumber: number | null,
  newLineNumber: number | null,
  hunks: GitHunkSummary[],
) => {
  for (const hunk of hunks) {
    if (oldLineNumber != null && hunk.oldLineCount > 0) {
      const oldEnd = hunk.oldStartLine + hunk.oldLineCount - 1
      if (oldLineNumber >= hunk.oldStartLine && oldLineNumber <= oldEnd) {
        return hunk.index
      }
    }
    if (newLineNumber != null && hunk.newLineCount > 0) {
      const newEnd = hunk.newStartLine + hunk.newLineCount - 1
      if (newLineNumber >= hunk.newStartLine && newLineNumber <= newEnd) {
        return hunk.index
      }
    }
  }
  return -1
}

export type HunkRowGroup = {
  hunkIndex: number
  rows: HTMLTableRowElement[]
}

export const collectHunkRowGroups = (root: HTMLElement, hunks: GitHunkSummary[]): HunkRowGroup[] => {
  const rows = Array.from(
    root.querySelectorAll<HTMLTableRowElement>('tr.diff-line[data-state="diff"], tr.diff-line[data-state="plain"]'),
  )

  const groups = new Map<number, HTMLTableRowElement[]>()

  rows.forEach((row) => {
    const oldLineNumber = parseLineNumber(row.querySelector('[data-line-old-num]')?.getAttribute('data-line-old-num'))
    const newLineNumber = parseLineNumber(row.querySelector('[data-line-new-num]')?.getAttribute('data-line-new-num'))
    const hunkIndex = findHunkIndexForLine(oldLineNumber, newLineNumber, hunks)
    if (hunkIndex < 0) {
      return
    }

    const current = groups.get(hunkIndex) ?? []
    current.push(row)
    groups.set(hunkIndex, current)
  })

  return Array.from(groups.entries())
    .sort(([left], [right]) => left - right)
    .map(([hunkIndex, groupRows]) => ({ hunkIndex, rows: groupRows }))
}

export type HunkBlockLayout = {
  hunkIndex: number
  top: number
  left: number
  width: number
  height: number
}

export const measureHunkBlockLayouts = (wrapper: HTMLElement, hunks: GitHunkSummary[]): HunkBlockLayout[] => {
  const wrapperRect = wrapper.getBoundingClientRect()

  return collectHunkRowGroups(wrapper, hunks).map(({ hunkIndex, rows }) => {
    const firstRect = rows[0].getBoundingClientRect()
    const lastRect = rows[rows.length - 1].getBoundingClientRect()

    return {
      hunkIndex,
      top: firstRect.top - wrapperRect.top + wrapper.scrollTop,
      left: firstRect.left - wrapperRect.left + wrapper.scrollLeft,
      width: firstRect.width,
      height: Math.max(lastRect.bottom - firstRect.top, 1),
    }
  })
}

export const findDiffTableWrapper = (host: HTMLElement | null) =>
  host?.querySelector<HTMLElement>('.unified-diff-table-wrapper') ?? null
