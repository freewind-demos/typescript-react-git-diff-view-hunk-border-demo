import { FC } from 'react'

export type SavedCommentLineProps = {
  comments: string[]
}

const renderComment = (comment: string) => {
  const newlineIndex = comment.indexOf('\n')
  if (!comment.startsWith('Hunk H') || newlineIndex < 0) {
    return <div className="diff-line-comment-item">{comment}</div>
  }

  const title = comment.slice(0, newlineIndex)
  const body = comment.slice(newlineIndex + 1)

  return (
    <div className="diff-line-comment-item diff-hunk-comment-item">
      <div className="diff-hunk-comment-title">{title}</div>
      <pre className="diff-hunk-comment-body">{body}</pre>
    </div>
  )
}

export const SavedCommentLine: FC<SavedCommentLineProps> = ({ comments }) => {
  if (!comments.length) {
    return null
  }

  return <div className="diff-line-comment-saved">{comments.map((comment) => renderComment(comment))}</div>
}
