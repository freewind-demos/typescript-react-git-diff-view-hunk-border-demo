import { SplitSide } from '@git-diff-view/react'
import type { MouseEvent } from 'react'

type SetWidget = (props: { side?: SplitSide; lineNumber?: number }) => void

const parseLineNumber = (value: string | null | undefined) => {
  const trimmed = value?.trim()
  if (!trimmed) {
    return null
  }
  const lineNumber = Number(trimmed)
  return Number.isFinite(lineNumber) ? lineNumber : null
}

export const openLineCommentFromClick = (event: MouseEvent, setWidget: SetWidget) => {
  const target = event.target as HTMLElement

  const splitCell = target.closest('.diff-line-old-num, .diff-line-new-num')
  if (splitCell) {
    const row = splitCell.closest('tr')
    if (!row?.classList.contains('group')) {
      return
    }

    const side = row.getAttribute('data-side') === 'old' ? SplitSide.old : SplitSide.new
    const lineNumber = parseLineNumber(splitCell.querySelector('[data-line-num]')?.textContent)
    if (lineNumber != null) {
      setWidget({ side, lineNumber })
    }
    return
  }

  const unifiedCell = target.closest('.diff-line-num')
  if (!unifiedCell) {
    return
  }

  const row = unifiedCell.closest('tr')
  if (!row || row.getAttribute('data-state') === 'hunk') {
    return
  }

  const oldLineNumber = parseLineNumber(unifiedCell.querySelector('[data-line-old-num]')?.textContent)
  const newLineNumber = parseLineNumber(unifiedCell.querySelector('[data-line-new-num]')?.textContent)

  if (target.closest('[data-line-new-num]') && newLineNumber != null) {
    setWidget({ side: SplitSide.new, lineNumber: newLineNumber })
    return
  }

  if (target.closest('[data-line-old-num]') && oldLineNumber != null) {
    setWidget({ side: SplitSide.old, lineNumber: oldLineNumber })
    return
  }

  if (newLineNumber != null) {
    setWidget({ side: SplitSide.new, lineNumber: newLineNumber })
    return
  }

  if (oldLineNumber != null) {
    setWidget({ side: SplitSide.old, lineNumber: oldLineNumber })
  }
}
