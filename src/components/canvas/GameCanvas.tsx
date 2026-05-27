import { useLayoutEffect, useRef, useState } from 'react'
import { Application, extend } from '@pixi/react'
import { Container, Graphics } from 'pixi.js'
import { DemoCircle } from './DemoCircle'

/**
 * Layer 2 mount point per PLANNING.md §8.
 *
 * Pixi v8 + @pixi/react v8. The Application component handles Pixi's async
 * init under the hood. extend() registers Pixi display classes as JSX
 * intrinsic elements (pixiContainer, pixiGraphics, etc.) for use in children.
 *
 * Sizing strategy: read clientWidth/clientHeight synchronously on mount via
 * useLayoutEffect so the canvas appears on the first paint (avoids a
 * StrictMode/ResizeObserver race where the canvas could fail to mount in
 * dev). After mount, a ResizeObserver tracks live size changes.
 *
 * Known tradeoff for Phase 1: changing `size` re-mounts the Pixi Application,
 * which wipes ticker state, loaded textures, and in-flight tweens. Acceptable
 * while there is one static circle. Before Phase 4 effects, refactor to call
 * app.renderer.resize(width, height) imperatively instead of re-mounting.
 */

extend({ Container, Graphics })

export function GameCanvas() {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })

  // Read initial size synchronously so the canvas mounts on first paint.
  useLayoutEffect(() => {
    const el = wrapperRef.current
    if (!el) return

    const rect = el.getBoundingClientRect()
    setSize({
      width: Math.max(1, Math.floor(rect.width)),
      height: Math.max(1, Math.floor(rect.height)),
    })

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      const { width, height } = entry.contentRect
      setSize((prev) => {
        const next = {
          width: Math.max(1, Math.floor(width)),
          height: Math.max(1, Math.floor(height)),
        }
        // Skip the state update if size is unchanged (avoids re-mounting
        // Pixi for no reason on unrelated re-renders).
        if (prev.width === next.width && prev.height === next.height) {
          return prev
        }
        return next
      })
    })
    observer.observe(el)

    return () => {
      observer.disconnect()
    }
  }, [])

  return (
    <div ref={wrapperRef} className="w-full h-full">
      {size.width > 0 && size.height > 0 && (
        <Application
          width={size.width}
          height={size.height}
          background={0x0e1a2b}
          antialias
        >
          <DemoCircle width={size.width} height={size.height} />
        </Application>
      )}
    </div>
  )
}
