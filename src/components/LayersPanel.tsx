import { Layers3 } from 'lucide-react'
import { Tree } from 'antd'
import type { DataNode } from 'antd/es/tree'
import { getComponentConfig } from '../data/componentRegistry'
import type { LowcodeElement } from '../types'
import { Panel } from './Panel'

type LayersPanelProps = {
  elements: LowcodeElement[]
  selectedId: string
  onSelect: (id: string) => void
}

export function LayersPanel({ elements, selectedId, onSelect }: LayersPanelProps) {
  const treeData = elements.map(toTreeNode)

  return (
    <Panel title="图层" icon={Layers3} className="panel-layers">
      <div className="layers">
        <Tree
          blockNode
          defaultExpandAll
          className="layers-tree"
          selectedKeys={selectedId ? [selectedId] : []}
          treeData={treeData}
          onSelect={(keys) => {
            const [key] = keys
            if (typeof key === 'string') onSelect(key)
          }}
        />
      </div>
    </Panel>
  )
}

function toTreeNode(item: LowcodeElement): DataNode {
  const config = getComponentConfig(item.type)
  const Icon = config.icon

  return {
    key: item.id,
    title: (
      <span className="layer-tree-title">
        <Icon size={16} />
        <span>{config.name}</span>
      </span>
    ),
    children: item.children?.map(toTreeNode),
  }
}
