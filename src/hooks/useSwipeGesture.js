import { useCallback, useRef } from 'react'

/**
 * 手机端与桌面端通用横向左右滑动手势 Hook（零 React 重绘 GPU 直驱版）：
 * - touchmove 全程直接写入 dragRef.current.style.transform，不触发任何 React setState 重绘，彻底杜绝手机端闪屏掉帧
 * - 自动识别水平滑动 vs 垂直滚动（方向锁定后互不干扰）
 * - 支持 clampMin / clampMax（例如右侧抽屉仅允许向右滑收起）
 */
export function useSwipeGesture({
  onSwipeLeft,
  onSwipeRight,
  threshold = 38,
  damping = 0.42,
  minOffset = -108,
  maxOffset = 108,
  disabled = false,
} = {}) {
  const dragRef = useRef(null)

  const stateRef = useRef({
    active: false,
    axis: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    startTime: 0,
    swipedAt: 0,
  })

  const begin = useCallback(
    (x, y) => {
      if (disabled) return
      const el = dragRef.current
      if (el) {
        el.style.transition = 'none'
      }
      stateRef.current = {
        ...stateRef.current,
        active: true,
        axis: null,
        startX: x,
        startY: y,
        lastX: x,
        startTime: performance.now(),
      }
    },
    [disabled],
  )

  const move = useCallback(
    (x, y) => {
      const s = stateRef.current
      if (!s.active || disabled) return false
      const dx = x - s.startX
      const dy = y - s.startY
      s.lastX = x

      if (!s.axis) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return false
        s.axis = Math.abs(dx) > Math.abs(dy) * 1.1 ? 'x' : 'y'
      }

      if (s.axis !== 'x') return false

      const el = dragRef.current
      if (el) {
        const damped = Math.max(minOffset, Math.min(maxOffset, dx * damping))
        el.style.transform = `translate3d(${damped.toFixed(1)}px, 0, 0)`
      }
      return true
    },
    [damping, disabled, maxOffset, minOffset],
  )

  const finish = useCallback(() => {
    const s = stateRef.current
    if (!s.active) return
    const dx = s.lastX - s.startX
    const dt = Math.max(16, performance.now() - s.startTime)
    const velocity = dx / dt
    const wasHorizontal = s.axis === 'x'

    s.active = false
    s.axis = null

    const el = dragRef.current
    if (el) {
      el.style.transition = 'transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)'
      el.style.transform = ''
    }

    if (disabled || !wasHorizontal) return

    const passedDistance = Math.abs(dx) >= threshold
    const passedFlick = Math.abs(dx) >= 20 && Math.abs(velocity) >= 0.34

    if (passedDistance || passedFlick) {
      s.swipedAt = performance.now()
      if (dx < 0) onSwipeLeft?.()
      else onSwipeRight?.()
    }
  }, [disabled, onSwipeLeft, onSwipeRight, threshold])

  const onTouchStart = useCallback(
    (event) => {
      if (event.touches.length !== 1) return
      const touch = event.touches[0]
      begin(touch.clientX, touch.clientY)
    },
    [begin],
  )

  const onTouchMove = useCallback(
    (event) => {
      if (event.touches.length !== 1) return
      const touch = event.touches[0]
      move(touch.clientX, touch.clientY)
    },
    [move],
  )

  const onTouchEnd = useCallback(() => {
    finish()
  }, [finish])

  const onPointerDown = useCallback(
    (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return
      begin(event.clientX, event.clientY)
    },
    [begin],
  )

  const onPointerMove = useCallback(
    (event) => {
      if (event.pointerType !== 'mouse') return
      move(event.clientX, event.clientY)
    },
    [move],
  )

  const onPointerUp = useCallback(
    (event) => {
      if (event.pointerType !== 'mouse') return
      finish()
    },
    [finish],
  )

  const onClickCapture = useCallback((event) => {
    if (performance.now() - stateRef.current.swipedAt < 260) {
      event.preventDefault()
      event.stopPropagation()
    }
  }, [])

  return {
    dragRef,
    swipeHandlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      onTouchCancel: onTouchEnd,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
      onClickCapture,
    },
  }
}
