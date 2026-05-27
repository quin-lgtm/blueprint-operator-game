import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  message: string
}

/**
 * Catches render errors inside the Pixi canvas tree (most commonly WebGL
 * context loss: tab backgrounded, GPU driver hiccup, OS sleep). Renders a
 * recoverable fallback panel instead of white-screening the whole game.
 *
 * The fallback Reload button forces a remount of the children, which lets
 * @pixi/react re-init the Application and re-acquire the GL context.
 */
export class CanvasErrorBoundary extends Component<Props, State> {
  override state: State = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Unknown canvas error',
    }
  }

  override componentDidCatch(error: Error) {
    // Phase 1: console only. Phase 5 (observability) wires this to PostHog
    // so we can see GL context loss rates in the field.
    console.error('[CanvasErrorBoundary]', error)
  }

  handleReload = () => {
    this.setState({ hasError: false, message: '' })
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-dark-surface border border-red-fault/40">
          <div className="text-center px-6 py-8 max-w-md">
            <div className="bp-label text-red-fault text-[11px] tracking-wider mb-3">
              CANVAS FAULT
            </div>
            <p className="text-cream/80 text-[13px] font-mono leading-relaxed mb-4">
              The boiler display lost its render context. This usually clears
              with a reload.
            </p>
            <p className="text-dim text-[10px] font-mono mb-5 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="bp-label text-[11px] tracking-wider px-4 py-2 border border-copper text-copper hover:bg-copper hover:text-navy transition-colors"
            >
              RELOAD CANVAS
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
