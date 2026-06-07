import { Button, Input, Space } from 'antd'
import { FC, useState } from 'react'

export type CommentWidgetLineProps = {
  lineNumber: number
  onSave: (text: string) => void
  onClose: () => void
}

export const CommentWidgetLine: FC<CommentWidgetLineProps> = ({ lineNumber, onSave, onClose }) => {
  const [draft, setDraft] = useState('')

  const handleSave = () => {
    const text = draft.trim()
    if (!text) {
      return
    }
    onSave(text)
    onClose()
    setDraft('')
  }

  return (
    <div className="diff-line-comment-widget">
      <Space direction="vertical" style={{ width: '100%' }}>
        <div>L{lineNumber} Comment</div>
        <Input.TextArea
          rows={3}
          value={draft}
          placeholder="写 comment..."
          onChange={(event) => setDraft(event.target.value)}
        />
        <Space>
          <Button type="primary" disabled={!draft.trim()} onClick={handleSave}>
            Save
          </Button>
          <Button onClick={onClose}>取消</Button>
        </Space>
      </Space>
    </div>
  )
}
