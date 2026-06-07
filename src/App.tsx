import { DiffModeEnum, DiffView, SplitSide } from '@git-diff-view/react'
import { Alert, Card, InputNumber, Segmented, Space, Switch, Typography } from 'antd'
import { FC, useMemo, useRef, useState } from 'react'
import { buildDiffFile, getDiffStats } from './buildDiffFile'
import { CommentWidgetLine } from './CommentWidgetLine'
import { HunkActionRail } from './HunkActionRail'
import { SavedCommentLine } from './SavedCommentLine'
import { HunkBlockFrame } from './HunkBlockFrame'
import { getHunkBorderColor } from './hunkBorder'
import { getGitHunkPrefixCommentAnchors } from './hunkBlocks'
import { buildHunkCommentText, getGitHunkSummaries } from './gitHunkInfo'
import { appendLineComment, mergeLineCommentExtendData, type LineCommentExtendData } from './lineComment'
import { openLineCommentFromClick } from './openLineComment'
import { newCounterSource, oldCounterSource } from './sampleSource'
import '@git-diff-view/react/styles/diff-view.css'
import './diffReview.css'

const App: FC = () => {
  const [viewMode, setViewMode] = useState<DiffModeEnum>(DiffModeEnum.Unified)
  const [darkTheme, setDarkTheme] = useState(false)
  const [highlight, setHighlight] = useState(true)
  const [wrapLines, setWrapLines] = useState(false)
  const [hunkContext, setHunkContext] = useState(0)
  const [displayContext, setDisplayContext] = useState(4)
  const [showHunkBorder, setShowHunkBorder] = useState(true)
  const [showHunkAction, setShowHunkAction] = useState(true)
  const [selectedHunkIndexes, setSelectedHunkIndexes] = useState<ReadonlySet<number>>(() => new Set())
  const [savedComments, setSavedComments] = useState<LineCommentExtendData>()
  const [hostEl, setHostEl] = useState<HTMLDivElement | null>(null)
  const setWidgetRef = useRef<((props: { side?: SplitSide; lineNumber?: number }) => void) | null>(null)

  const displayDiffFile = useMemo(
    () =>
      buildDiffFile({
        oldContent: oldCounterSource,
        newContent: newCounterSource,
        theme: darkTheme ? 'dark' : 'light',
        context: displayContext,
      }),
    [darkTheme, displayContext],
  )

  const hunkDiffFile = useMemo(
    () =>
      buildDiffFile({
        oldContent: oldCounterSource,
        newContent: newCounterSource,
        theme: darkTheme ? 'dark' : 'light',
        context: hunkContext,
      }),
    [darkTheme, hunkContext],
  )

  const stats = useMemo(() => getDiffStats(displayDiffFile), [displayDiffFile])
  const hunkPrefixAnchors = useMemo(
    () => getGitHunkPrefixCommentAnchors(hunkDiffFile, displayDiffFile),
    [hunkDiffFile, displayDiffFile],
  )
  const gitHunks = useMemo(() => getGitHunkSummaries(hunkDiffFile), [hunkDiffFile])

  const hunkPrefixComments = useMemo(() => {
    let data: LineCommentExtendData | undefined

    hunkPrefixAnchors.forEach((anchor) => {
      const hunk = gitHunks[anchor.hunkIndex]
      if (!hunk) {
        return
      }

      data = appendLineComment(data, anchor.side, anchor.lineNumber, buildHunkCommentText(hunk))
    })

    return data
  }, [hunkPrefixAnchors, gitHunks])

  const extendData = useMemo(
    () => mergeLineCommentExtendData(hunkPrefixComments, savedComments),
    [hunkPrefixComments, savedComments],
  )

  const toggleHunkSelection = (hunkIndex: number, checked: boolean) => {
    setSelectedHunkIndexes((prev) => {
      const next = new Set(prev)
      if (checked) {
        next.add(hunkIndex)
      } else {
        next.delete(hunkIndex)
      }
      return next
    })
  }

  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>
      <Card title="Git Hunk Comment 演示">
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <Alert
            type="info"
            showIcon
            message="hunk 切分 与 显示上下文 可分开"
            description={
              <>
                <code>hunkContext</code> 只管 <code>@@</code> hunk 数量与 comment 内容；
                <code>displayContext</code> 只管 diff 上下未改行显示。默认 0 + 4。
              </>
            }
          />

          <Space wrap align="center">
            <Segmented
              value={viewMode}
              options={[
                { label: 'Unified', value: DiffModeEnum.Unified },
                { label: 'Split', value: DiffModeEnum.Split },
              ]}
              onChange={(value) => setViewMode(value as DiffModeEnum)}
            />
            <Space>
              <span>hunkContext</span>
              <InputNumber min={0} max={16} value={hunkContext} onChange={(value) => setHunkContext(value ?? 0)} />
            </Space>
            <Space>
              <span>displayContext</span>
              <InputNumber
                min={0}
                max={16}
                value={displayContext}
                onChange={(value) => setDisplayContext(value ?? 4)}
              />
            </Space>
            <Space>
              <span>折行</span>
              <Switch checked={wrapLines} onChange={setWrapLines} />
            </Space>
            <Space>
              <span>暗色</span>
              <Switch checked={darkTheme} onChange={setDarkTheme} />
            </Space>
            <Space>
              <span>高亮</span>
              <Switch checked={highlight} onChange={setHighlight} />
            </Space>
            <Space>
              <span>hunk 色带</span>
              <Switch checked={showHunkBorder} onChange={setShowHunkBorder} />
            </Space>
            <Space>
              <span>hunk 勾选</span>
              <Switch checked={showHunkAction} onChange={setShowHunkAction} />
            </Space>
          </Space>

          {showHunkBorder ? (
            <div className="demo-hunk-legend">
              {gitHunks.map((hunk) => (
                <span key={hunk.index} className="demo-hunk-legend-item">
                  <span
                    className="demo-hunk-legend-swatch"
                    style={{ backgroundColor: getHunkBorderColor(hunk.index) }}
                  />
                  H{hunk.index + 1}
                </span>
              ))}
            </div>
          ) : null}

          <Typography.Text type="secondary">
            +{stats.additions} / -{stats.deletions}，显示 context={displayContext}，hunk 数={gitHunks.length}（hunkContext=
            {hunkContext}）
            {showHunkAction ? `，已选 hunk ${selectedHunkIndexes.size}` : ''}
          </Typography.Text>

          {viewMode === DiffModeEnum.Unified ? (
            <div
              ref={setHostEl}
              className="demo-line-comment-host"
              onClick={(event) => {
                if (!setWidgetRef.current) {
                  return
                }
                openLineCommentFromClick(event, setWidgetRef.current)
              }}
            >
              <HunkActionRail
                hostEl={hostEl}
                hunks={gitHunks}
                diffFile={displayDiffFile}
                enabled={showHunkAction}
                selectedHunkIndexes={selectedHunkIndexes}
                onToggleHunk={toggleHunkSelection}
              />
              <HunkBlockFrame
                hostEl={hostEl}
                hunks={gitHunks}
                diffFile={displayDiffFile}
                enabled={showHunkBorder}
              />
              <DiffView
                diffFile={displayDiffFile}
                diffViewMode={viewMode}
                diffViewTheme={darkTheme ? 'dark' : 'light'}
                diffViewHighlight={highlight}
                diffViewWrap={wrapLines}
                extendData={extendData}
                onCreateUseWidgetHook={(hook) => {
                  setWidgetRef.current = hook.getReadonlyState().setWidget
                }}
                renderWidgetLine={({ lineNumber, side, onClose }) => (
                  <CommentWidgetLine
                    lineNumber={lineNumber}
                    onClose={onClose}
                    onSave={(text) => {
                      setSavedComments((prev) => appendLineComment(prev, side, lineNumber, text))
                    }}
                  />
                )}
                renderExtendLine={({ data }) => <SavedCommentLine comments={data} />}
              />
            </div>
          ) : (
            <Alert type="warning" showIcon message="Hunk 行首 comment 目前仅 Unified 模式实现" />
          )}
        </Space>
      </Card>
    </div>
  )
}

export default App
