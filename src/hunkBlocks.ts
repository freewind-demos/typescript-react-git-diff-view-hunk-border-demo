import { DiffLineType, type DiffFile } from '@git-diff-view/file'
import { SplitSide } from '@git-diff-view/react'

export type LineAnchor = {
  side: SplitSide
  lineNumber: number
}

export type GitHunkPrefixCommentAnchor = LineAnchor & {
  hunkIndex: number
}

const toLineAnchor = (line: {
  oldLineNumber?: number | null
  newLineNumber?: number | null
}): LineAnchor | null => {
  if (line.newLineNumber != null) {
    return { side: SplitSide.new, lineNumber: line.newLineNumber }
  }
  if (line.oldLineNumber != null) {
    return { side: SplitSide.old, lineNumber: line.oldLineNumber }
  }
  return null
}

const findUnifiedIndexByLineNumbers = (
  diffFile: DiffFile,
  oldLineNumber: number | null,
  newLineNumber: number | null,
) => {
  for (let index = 0; index < diffFile.unifiedLineLength; index += 1) {
    const line = diffFile.getUnifiedLine(index)
    if (!line || line.isHidden) {
      continue
    }
    if (newLineNumber != null && line.newLineNumber === newLineNumber) {
      return index
    }
    if (oldLineNumber != null && line.oldLineNumber === oldLineNumber) {
      return index
    }
  }
  return -1
}

const findPrefixAnchor = (diffFile: DiffFile, firstUnifiedIndex: number) => {
  for (let index = firstUnifiedIndex - 1; index >= 0; index -= 1) {
    const line = diffFile.getUnifiedLine(index)
    if (!line || line.isHidden) {
      continue
    }
    const anchor = toLineAnchor(line)
    if (anchor) {
      return anchor
    }
  }
  return null
}

export const getGitHunkPrefixCommentAnchors = (
  hunkDiffFile: DiffFile,
  displayDiffFile: DiffFile = hunkDiffFile,
): GitHunkPrefixCommentAnchor[] => {
  const rawDiff = hunkDiffFile._getFullBundle().diffListResults[0]
  if (!rawDiff) {
    return []
  }

  return rawDiff.hunks.flatMap((hunk, hunkIndex) => {
    const firstHunkLine = hunk.lines.find((line) => line.type !== DiffLineType.Hunk)
    if (!firstHunkLine) {
      return []
    }

    const firstUnifiedIndex = findUnifiedIndexByLineNumbers(
      displayDiffFile,
      firstHunkLine.oldLineNumber,
      firstHunkLine.newLineNumber,
    )
    if (firstUnifiedIndex < 0) {
      return []
    }

    const prefixAnchor = findPrefixAnchor(displayDiffFile, firstUnifiedIndex)
    const anchor = prefixAnchor ?? toLineAnchor(displayDiffFile.getUnifiedLine(firstUnifiedIndex)!)
    if (!anchor) {
      return []
    }

    return [{ hunkIndex, ...anchor }]
  })
}
