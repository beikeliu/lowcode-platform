const edgeSize = 72
const maxStep = 22

export function autoScrollWhileDragging(clientY: number) {
  const frame = document.querySelector<HTMLElement>('.pc-frame')
  if (frame) {
    scrollElementNearEdge(frame, clientY)
    return
  }

  const topDistance = clientY
  const bottomDistance = window.innerHeight - clientY
  if (topDistance < edgeSize) {
    window.scrollBy({ top: -getStep(topDistance), behavior: 'auto' })
  } else if (bottomDistance < edgeSize) {
    window.scrollBy({ top: getStep(bottomDistance), behavior: 'auto' })
  }
}

function scrollElementNearEdge(element: HTMLElement, clientY: number) {
  const rect = element.getBoundingClientRect()
  const topDistance = clientY - rect.top
  const bottomDistance = rect.bottom - clientY

  if (topDistance < edgeSize) {
    element.scrollTop -= getStep(topDistance)
  } else if (bottomDistance < edgeSize) {
    element.scrollTop += getStep(bottomDistance)
  }
}

function getStep(distance: number) {
  const safeDistance = Math.max(0, Math.min(edgeSize, distance))
  return Math.ceil(((edgeSize - safeDistance) / edgeSize) * maxStep)
}
