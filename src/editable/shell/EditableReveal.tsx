'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

type Props = {
  children: ReactNode
  index?: number
  as?: 'div' | 'section' | 'article' | 'header' | 'li' | 'span'
  delayMs?: number
  className?: string
  style?: CSSProperties
  once?: boolean
}

/**
 * IntersectionObserver-backed fade + slide-up reveal. Applies hidden state
 * only after mount so JS-off visitors see content immediately, and honours
 * prefers-reduced-motion via CSS rules in editable-global.css.
 */
export function EditableReveal({
  children,
  index = 0,
  as = 'div',
  delayMs,
  className = '',
  style,
  once = true,
}: Props) {
  const ref = useRef<HTMLElement | null>(null)
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setMounted(true)
    const node = ref.current
    if (!node) return
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            if (once) observer.disconnect()
          } else if (!once) {
            setVisible(false)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [once])

  const delay = typeof delayMs === 'number' ? delayMs : index * 90
  const state = mounted ? (visible ? 'is-visible' : 'is-hidden') : 'is-visible'
  const combinedStyle: CSSProperties = { transitionDelay: `${delay}ms`, ...style }

  const Tag = as as 'div'
  return (
    <Tag ref={ref as never} className={`editable-reveal ${state} ${className}`} style={combinedStyle}>
      {children}
    </Tag>
  )
}
