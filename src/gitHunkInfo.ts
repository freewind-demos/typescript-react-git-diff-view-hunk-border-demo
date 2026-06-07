import { DiffLineType, type DiffFile } from '@git-diff-view/file'

export type GitHunkSummary = {
  index: number
  header: string
  oldStartLine: number
  oldLineCount: number
  newStartLine: number
  newLineCount: number
  totalLines: number
  contextLines: number
  deletionLines: number
  additionLines: number
  previewLines: string[]
}

const toDiffPrefix = (type: DiffLineType) => {
  if (type === DiffLineType.Delete) {
    return '-'
  }
  if (type === DiffLineType.Add) {
    return '+'
  }
  return ' '
}

export const getGitHunkSummaries = (diffFile: DiffFile): GitHunkSummary[] => {
  const rawDiff = diffFile._getFullBundle().diffListResults[0]
  if (!rawDiff) {
    return []
  }

  return rawDiff.hunks.map((hunk, index) => {
    let contextLines = 0
    let deletionLines = 0
    let additionLines = 0

    hunk.lines.forEach((line) => {
      if (line.type === DiffLineType.Context) {
        contextLines += 1
        return
      }
      if (line.type === DiffLineType.Delete) {
        deletionLines += 1
        return
      }
      if (line.type === DiffLineType.Add) {
        additionLines += 1
      }
    })

    return {
      index,
      header: hunk.header.toDiffLineRepresentation(),
      oldStartLine: hunk.header.oldStartLine,
      oldLineCount: hunk.header.oldLineCount,
      newStartLine: hunk.header.newStartLine,
      newLineCount: hunk.header.newLineCount,
      totalLines: hunk.lines.length,
      contextLines,
      deletionLines,
      additionLines,
      previewLines: hunk.lines.map((line) => `${toDiffPrefix(line.type)} ${line.text}`),
    }
  })
}

export const buildHunkCommentText = (hunk: GitHunkSummary) => {
  const body = hunk.previewLines.slice(1).join('\n')
  return `Hunk H${hunk.index + 1}\n${hunk.header}\n${body}`
}
