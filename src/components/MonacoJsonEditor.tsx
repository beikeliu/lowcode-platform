import { useEffect, useRef } from 'react'
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api.js'
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker'
import 'monaco-editor/esm/vs/language/json/monaco.contribution.js'
import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker'

type MonacoJsonEditorProps = {
  height: string
  value: string
  onChange: (value: string) => void
}

type MonacoEnvironmentTarget = typeof globalThis & {
  MonacoEnvironment?: {
    getWorker: (_moduleId: string, label: string) => Worker
  }
}

const target = globalThis as MonacoEnvironmentTarget

target.MonacoEnvironment = {
  getWorker(_moduleId, label) {
    if (label === 'json') {
      return new jsonWorker()
    }

    return new editorWorker()
  },
}

export function MonacoJsonEditor({ height, value, onChange }: MonacoJsonEditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null)
  const initialValueRef = useRef(value)
  const onChangeRef = useRef(onChange)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useEffect(() => {
    if (!containerRef.current) return

    const editor = monaco.editor.create(containerRef.current, {
      automaticLayout: true,
      fontSize: 13,
      language: 'json',
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      tabSize: 2,
      theme: 'vs-dark',
      value: initialValueRef.current,
      wordWrap: 'on',
    })
    const subscription = editor.onDidChangeModelContent(() => {
      onChangeRef.current(editor.getValue())
    })

    editorRef.current = editor

    return () => {
      subscription.dispose()
      editor.dispose()
      editorRef.current = null
    }
  }, [])

  useEffect(() => {
    const editor = editorRef.current
    if (editor && value !== editor.getValue()) {
      editor.setValue(value)
    }
  }, [value])

  return <div ref={containerRef} style={{ height }} />
}
