// 从 file 包引入 diff 文件生成器。
import { generateDiffFile } from '@git-diff-view/file'
// 复用库导出的 DiffFile 类型，方便函数返回值标注。
import type { DiffFile } from '@git-diff-view/file'

// 构建 diff 文件实例的可选参数。
export type BuildDiffFileOptions = {
  // 旧文件内容。
  oldContent: string
  // 新文件内容。
  newContent: string
  // 文件名，左右两侧共用同一个名字。
  fileName?: string
  // 语法高亮语言。
  lang?: string
  // 主题：亮色或暗色。
  theme?: 'light' | 'dark'
  // diff 上下文行数；越小越容易拆成多个 @@ hunk。
  context?: number
}

// 把 diff 统计信息抽成纯对象，便于 UI 展示。
export type DiffStats = {
  // 新增行数。
  additions: number
  // 删除行数。
  deletions: number
  // 参与 diff 的总行数。
  totalLines: number
}

// 根据两份文件内容生成可渲染的 DiffFile。
export const buildDiffFile = ({
  oldContent,
  newContent,
  fileName = 'Counter.tsx',
  lang = 'tsx',
  theme = 'light',
  context = 4,
}: BuildDiffFileOptions): DiffFile => {
  // 调用库 API，把两份文本转成 diff 数据结构。
  const file = generateDiffFile(
    fileName,
    oldContent,
    fileName,
    newContent,
    lang,
    lang,
    { context },
  )

  // 设置主题色。
  file.initTheme(theme)
  // 初始化 diff 原始数据。
  file.init()
  // 构建左右分栏视图所需行数据。
  file.buildSplitDiffLines()
  // 构建 unified 视图所需行数据。
  file.buildUnifiedDiffLines()

  // 返回可直接交给 DiffView 的实例。
  return file
}

// 从 DiffFile 实例读取增删行统计。
export const getDiffStats = (file: DiffFile): DiffStats => ({
  additions: file.additionLength,
  deletions: file.deletionLength,
  totalLines: file.fileLineLength,
})
