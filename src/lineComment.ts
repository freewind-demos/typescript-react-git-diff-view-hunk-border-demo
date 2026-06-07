import { SplitSide, type DiffViewProps } from '@git-diff-view/react'

export type LineCommentExtendData = NonNullable<DiffViewProps<string[]>['extendData']>

const getSideKey = (side: SplitSide): 'oldFile' | 'newFile' =>
  side === SplitSide.old ? 'oldFile' : 'newFile'

export const mergeLineCommentExtendData = (
  ...sources: Array<LineCommentExtendData | undefined>
): LineCommentExtendData | undefined => {
  let merged: LineCommentExtendData | undefined

  sources.forEach((source) => {
    if (!source) {
      return
    }

    ;(['oldFile', 'newFile'] as const).forEach((sideKey) => {
      const sideData = source[sideKey]
      if (!sideData) {
        return
      }

      Object.entries(sideData).forEach(([lineNumber, entry]) => {
        entry.data.forEach((text) => {
          merged = appendLineComment(merged, sideKey === 'oldFile' ? SplitSide.old : SplitSide.new, Number(lineNumber), text)
        })
      })
    })
  })

  return merged
}

export const appendLineComment = (
  prev: LineCommentExtendData | undefined,
  side: SplitSide,
  lineNumber: number,
  text: string,
): LineCommentExtendData => {
  const trimmed = text.trim()
  if (!trimmed) {
    return prev ?? {}
  }

  const sideKey = getSideKey(side)
  const prevSide = prev?.[sideKey] ?? {}
  const prevLine = prevSide[lineNumber]?.data ?? []

  return {
    ...prev,
    [sideKey]: {
      ...prevSide,
      [lineNumber]: {
        data: [...prevLine, trimmed],
      },
    },
  }
}
