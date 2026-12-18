import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

// 自定义下拉：左侧选项列表（自带细滚动条），悬浮/选中时右侧显示对应照片小图预览。
// 浮层用 fixed 定位挂到 body，避免被购物车列表的 overflow 裁切。
export default function ComboSelect({ value, options = [], onChange, ariaLabel }) {
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [pos, setPos] = useState(null)
  const triggerRef = useRef(null)
  const panelRef = useRef(null)

  const selectedIndex = options.findIndex((o) => o.value === value)
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null
  const preview = activeIndex >= 0 ? options[activeIndex] : selected

  const openPanel = () => {
    const rect = triggerRef.current?.getBoundingClientRect()
    if (!rect) return
    const panelW = Math.min(420, window.innerWidth - 24)
    const panelH = window.innerWidth <= 640 ? 300 : 344
    let left = rect.left
    if (left + panelW > window.innerWidth - 12) {
      left = Math.max(12, window.innerWidth - panelW - 12)
    }
    let top = rect.bottom + 6
    if (top + panelH > window.innerHeight - 12) {
      top = Math.max(12, rect.top - panelH - 6)
    }
    setPos({ top, left })
    setActiveIndex(selectedIndex)
    setOpen(true)
  }

  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (event) => {
      if (triggerRef.current?.contains(event.target)) return
      if (panelRef.current?.contains(event.target)) return
      setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const onScroll = (event) => {
      if (panelRef.current?.contains(event.target)) return
      setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onScroll)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onScroll)
    }
  }, [open])

  return (
    <>
      <button
        type="button"
        ref={triggerRef}
        className={`combo-select-trigger${open ? ' is-open' : ''}`}
        onClick={() => (open ? setOpen(false) : openPanel())}
        aria-label={ariaLabel}
        aria-expanded={open}
      >
        <span>{value || '请选择'}</span>
        <span className="combo-select-arrow" aria-hidden="true">⌄</span>
      </button>

      {open && pos &&
        createPortal(
          <div
            ref={panelRef}
            className="combo-select-panel"
            style={{ top: pos.top, left: pos.left }}
          >
            <div className="combo-select-list">
              {options.map((option, index) => (
                <button
                  type="button"
                  key={option.value}
                  className={
                    'combo-select-option' +
                    (option.value === value ? ' is-selected' : '') +
                    (index === activeIndex ? ' is-active' : '')
                  }
                  onMouseEnter={() => setActiveIndex(index)}
                  onFocus={() => setActiveIndex(index)}
                  onClick={() => {
                    onChange?.(option.value)
                    setOpen(false)
                  }}
                >
                  <span className="combo-select-opt-label">{option.label}</span>
                  {option.sub && <span className="combo-select-opt-sub">{option.sub}</span>}
                </button>
              ))}
            </div>
            <div className="combo-select-preview">
              {preview?.preview ? (
                <>
                  <img src={preview.preview} alt={preview.label} />
                  <div className="combo-select-preview-cap">
                    <b>{preview.label}</b>
                    {preview.sub && <small>{preview.sub}</small>}
                  </div>
                </>
              ) : (
                <span className="combo-select-preview-empty">悬浮选项查看预览</span>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
