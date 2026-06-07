import type { DiffFile } from '@git-diff-view/file'
import { FC, useLayoutEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { findDiffTableWrapper, getHunkBorderColor, measureHunkBlockLayouts, type HunkBlockLayout } from './hunkBorder'
import type { GitHunkSummary } from './gitHunkInfo'

type HunkBlockFrameProps = {
  hostEl: HTMLElement | null
  hunks: GitHunkSummary[]
  diffFile: DiffFile
  enabled: boolean
}

export const HunkBlockFrame: FC<HunkBlockFrameProps> = ({ hostEl, hunks, diffFile, enabled }) => {
  const [wrapperEl, setWrapperEl] = useState<HTMLElement | null>(null)
  const [layouts, setLayouts] = useState<HunkBlockLayout[]>([])

  useLayoutEffect(() => {
    setWrapperEl(findDiffTableWrapper(hostEl))
  }, [diffFile, hostEl])

  useLayoutEffect(() => {
    if (!wrapperEl || !enabled) {
      setLayouts([])
      return
    }

    const measure = () => {
      requestAnimationFrame(() => setLayouts(measureHunkBlockLayouts(wrapperEl, hunks)))
    }

    measure()

    const onScroll = () => measure()
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', onScroll, true)
    wrapperEl.addEventListener('scroll', onScroll)

    const unsubscribe = diffFile.subscribe(measure)

    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', onScroll, true)
      wrapperEl.removeEventListener('scroll', onScroll)
      unsubscribe()
    }
  }, [diffFile, enabled, hunks, wrapperEl])

  if (!enabled || !wrapperEl || layouts.length === 0) {
    return null
  }

  return createPortal(
    <div className="demo-hunk-block-frame-layer" aria-hidden={!enabled}>
      {layouts.map((layout) => (
        <div
          key={layout.hunkIndex}
          className="demo-hunk-block-frame"
          style={{
            top: layout.top,
            left: layout.left,
            width: layout.width,
            height: layout.height,
            borderColor: getHunkBorderColor(layout.hunkIndex),
          }}
        />
      ))}
    </div>,
    wrapperEl,
  )
}
