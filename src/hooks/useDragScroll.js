import { useRef } from 'react'

// 让横向 overflow 容器支持鼠标拖拽（触摸端交给浏览器原生滚动）
// 关键：setPointerCapture 必须等确认「拖动」后才调用，否则 click 的 target
// 会被改成容器本身，内部按钮/卡片的点击就收不到了。
export function useDragScroll() {
  const ref = useRef(null)
  const drag = useRef({
    active: false,
    startX: 0,
    startScroll: 0,
    moved: false,
    captured: false,
    pointerId: null,
  })

  const onPointerDown = (event) => {
    if (event.pointerType === 'touch') return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const el = ref.current
    if (!el) return
    drag.current = {
      active: true,
      startX: event.clientX,
      startScroll: el.scrollLeft,
      moved: false,
      captured: false,
      pointerId: event.pointerId,
    }
  }

  const onPointerMove = (event) => {
    const state = drag.current
    const el = ref.current
    if (!state.active || !el) return
    const delta = event.clientX - state.startX
    if (!state.moved && Math.abs(delta) > 5) {
      state.moved = true
      state.captured = true
      el.setPointerCapture?.(event.pointerId)
      el.classList.add('is-dragging')
    }
    if (state.moved) el.scrollLeft = state.startScroll - delta
  }

  const onPointerEnd = () => {
    const state = drag.current
    const el = ref.current
    if (!state.active || !el) return
    state.active = false
    el.classList.remove('is-dragging')
    if (state.captured && el.hasPointerCapture?.(state.pointerId)) {
      el.releasePointerCapture(state.pointerId)
    }
    window.setTimeout(() => {
      state.moved = false
    }, 0)
  }

  const onClickCapture = (event) => {
    if (drag.current.moved) {
      event.preventDefault()
      event.stopPropagation()
      drag.current.moved = false
    }
  }

  return {
    ref,
    dragHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      onClickCapture,
      onDragStart: (event) => event.preventDefault(),
    },
  }
}
