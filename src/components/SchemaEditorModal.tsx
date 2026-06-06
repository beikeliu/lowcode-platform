import Editor from '@monaco-editor/react'
import { Alert, Modal, message } from 'antd'
import type { PreviewSchema } from '../types'

type SchemaEditorModalProps = {
  open: boolean
  draft: string
  onDraftChange: (draft: string) => void
  onApply: (schema: PreviewSchema) => void
  onClose: () => void
}

export function SchemaEditorModal({
  open,
  draft,
  onDraftChange,
  onApply,
  onClose,
}: SchemaEditorModalProps) {
  function parseDraft(): PreviewSchema | null {
    try {
      const next = JSON.parse(draft) as PreviewSchema
      if (!next.modelId || !Array.isArray(next.elements)) {
        message.error('Schema 必须包含 modelId 和 elements 数组')
        return null
      }
      return next
    } catch {
      message.error('Schema JSON 格式不正确，请检查后再保存')
      return null
    }
  }

  function requestSave() {
    const next = parseDraft()
    if (!next) return

    Modal.confirm({
      title: '确认保存 Schema 修改？',
      content: 'Schema 会直接覆盖当前画布结构和数据模型，请谨慎修改并确认字段、组件层级有效。',
      okText: '确认保存',
      cancelText: '取消',
      onOk: () => {
        onApply(next)
        message.success('Schema 已保存')
        onClose()
      },
    })
  }

  return (
    <Modal
      centered
      destroyOnHidden
      open={open}
      title="Schema 编辑器"
      width={920}
      okText="保存 Schema"
      cancelText="关闭"
      onCancel={onClose}
      onOk={requestSave}
    >
      <Alert
        showIcon
        className="schema-alert"
        message="谨慎修改 Schema"
        description="保存会立即覆盖当前低代码画布。建议只调整明确理解的 modelId、props、children 和 elements 结构。"
        type="warning"
      />
      <div className="schema-editor-wrap">
        <Editor
          height="520px"
          language="json"
          options={{
            fontSize: 13,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            tabSize: 2,
            wordWrap: 'on',
          }}
          theme="vs-dark"
          value={draft}
          onChange={(value) => onDraftChange(value ?? '')}
        />
      </div>
    </Modal>
  )
}
