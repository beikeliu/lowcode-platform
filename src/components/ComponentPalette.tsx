import { Blocks } from 'lucide-react'
import { componentRegistry } from '../data/componentRegistry'
import { Panel } from './Panel'

export function ComponentPalette() {
  const groups = [
    { title: '布局组件', items: componentRegistry.filter((item) => item.scope === 'layout') },
    { title: '表单控件', items: componentRegistry.filter((item) => item.scope === 'formControl') },
  ]

  return (
    <Panel title="组件" icon={Blocks} className="panel-components">
      <div className="component-list">
        {groups.map((group) => (
          <div className="component-group" key={group.title}>
            <div className="component-group-title">{group.title}</div>
            {group.items.map((item) => {
              const Icon = item.icon

              return (
                <div
                  className="component-tile"
                  draggable
                  key={item.type}
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = 'copy'
                    event.dataTransfer.setData('component/type', item.type)
                  }}
                  role="button"
                  tabIndex={0}
                  title={`拖拽${item.name}`}
                >
                  <Icon size={18} />
                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.description}</span>
                  </div>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </Panel>
  )
}
