# typescript-react-git-diff-view-hunk-border-demo

按 **Git Hunk** 挂 comment；可调 `context` 控制 `@@` hunk 数量。

## 运行

```bash
pnpm install
pnpm dev
```

## 操作

- 调 **context**（默认 0）：越小 hunk 越多
- 每个 git hunk 自动在**首行上一行**下方插 `Hunk Hn 行首 comment`
- 点行号可手写 comment

## 原理

- `generateDiffFile(..., { context })` → `createTwoFilesPatch`
- `getGitHunkPrefixCommentAnchors` 定位每个 `@@` hunk 首行
- `extendData` + `renderExtendLine` 展示 saved comment
