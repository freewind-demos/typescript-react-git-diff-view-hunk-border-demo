import type { DiffFile } from '@git-diff-view/file'
import { Checkbox } from 'antd'
import { FC, useLayoutEffect, useState } from 'react'
import { findDiffTableWrapper, measureHunkBlockLayouts } from './hunkBorder'
import type { GitHunkSummary } from './gitHunkInfo'

export type HunkRailLayout = {
  hunkIndex: number
  top: number
  height: number
}

const measureHunkRailLayouts = (host: HTMLElement, hunks: GitHunkSummary[]): HunkRailLayout[] => {
  const wrapper = findDiffTableWrapper(host)
  if (!wrapper) {
    return []
  }

  const hostTop = host.getBoundingClientRect().top + host.scrollTop
  const wrapperTop = wrapper.getBoundingClientRect().top + wrapper.scrollTop

  return measureHunkBlockLayouts(wrapper, hunks).map((layout) => ({
    hunkIndex: layout.hunkIndex,
    top: wrapperTop + layout.top - hostTop,
    height: Math.max(layout.height, 24),
  }))
}

type HunkActionRailProps = {
  hostEl: HTMLElement | null
  hunks: GitHunkSummary[]
  diffFile: DiffFile
  enabled: boolean
  selectedHunkIndexes: ReadonlySet<number>
  onToggleHunk: (hunkIndex: number, checked: boolean) => void
}

export const HunkActionRail: FC<HunkActionRailProps> = ({
  hostEl,
  hunks,
  diffFile,
  enabled,
  selectedHunkIndexes,
  onToggleHunk,
}) => {
  const [layouts, setLayouts] = useState<HunkRailLayout[]>([])

  useLayoutEffect(() => {
    if (!hostEl || !enabled) {
      setLayouts([])
      return
    }

    const measure = () => {
      requestAnimationFrame(() => setLayouts(measureHunkRailLayouts(hostEl, hunks)))
    }

    measure()

    const onScroll = () => measure()
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', onScroll, true)
    hostEl.addEventListener('scroll', onScroll)

    const unsubscribe = diffFile.subscribe(measure)

    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', onScroll, true)
      hostEl.removeEventListener('scroll', onScroll)
      unsubscribe()
    }
  }, [diffFile, enabled, hostEl, hunks])

  if (!enabled || layouts.length === 0) {
    return null
  }

  return (
    <div className="demo-hunk-action-rail" aria-hidden={!enabled}>
      {layouts.map((layout) => (
        <div
          key={layout.hunkIndex}
          className="demo-hunk-action-item"
          style={{
            top: layout.top,
            height: layout.height,
          }}
          onClick={(event) => event.stopPropagation()}
        >
          <Checkbox
            checked={selectedHunkIndexes.has(layout.hunkIndex)}
            onChange={(event) => onToggleHunk(layout.hunkIndex, event.target.checked)}
          />
        </div>
      ))}
    </div>
  )
}
