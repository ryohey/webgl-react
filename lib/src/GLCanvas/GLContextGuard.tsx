import {
  Component,
  type FC,
  type PropsWithChildren,
  type ReactNode,
  useLayoutEffect,
  useState,
} from "react"

type GL = WebGLRenderingContext | WebGL2RenderingContext

/**
 * How long to wait for the browser to report a loss after an error. The report
 * usually takes a few milliseconds.
 */
const lossReportTimeout = 2000

/**
 * Nothing can be created on a lost context, so a component that mounts between
 * the loss and its event throws. Without this, React would remove the whole app.
 *
 * Right after the graphics process has died, `isContextLost` is still false
 * while everything already fails. So after any error this draws nothing and
 * waits for the report, and only throws the error again if there is none.
 */
class LostContextBoundary extends Component<
  PropsWithChildren<{ gl: GL }>,
  { error: unknown; isUnrelated: boolean }
> {
  override state: { error: unknown; isUnrelated: boolean } = {
    error: null,
    isUnrelated: false,
  }
  private timer: ReturnType<typeof setTimeout> | undefined

  static getDerivedStateFromError(error: unknown) {
    return { error }
  }

  override componentDidCatch() {
    clearTimeout(this.timer)
    this.timer = setTimeout(() => {
      if (!this.props.gl.isContextLost()) {
        this.setState({ isUnrelated: true })
      }
    }, lossReportTimeout)
  }

  // GLContextGuard removes this component when the loss is reported
  override componentWillUnmount() {
    clearTimeout(this.timer)
  }

  override render(): ReactNode {
    const { error, isUnrelated } = this.state
    if (error === null) {
      return this.props.children
    }
    if (isUnrelated) {
      throw error
    }
    return null
  }
}

/**
 * Removes what is drawn on a canvas while its WebGL context is lost, and mounts
 * it again once the browser has restored the context. Browsers take contexts
 * away when the graphics driver restarts, when memory runs out, or while the
 * page is in the background. Shaders, buffers and textures are gone after that.
 */
export const GLContextGuard: FC<PropsWithChildren<{ gl: GL }>> = ({
  gl,
  children,
}) => {
  const [isLost, setLost] = useState(() => gl.isContextLost())
  // Mounts everything again even if React handles both events in one render
  const [generation, setGeneration] = useState(0)

  useLayoutEffect(() => {
    const { canvas } = gl
    const onLost = (e: Event) => {
      // The browser only restores the context if the default is prevented
      e.preventDefault()
      setLost(true)
    }
    const onRestored = () => {
      setLost(false)
      setGeneration((n) => n + 1)
    }
    canvas.addEventListener("webglcontextlost", onLost)
    canvas.addEventListener("webglcontextrestored", onRestored)
    return () => {
      canvas.removeEventListener("webglcontextlost", onLost)
      canvas.removeEventListener("webglcontextrestored", onRestored)
    }
  }, [gl])

  if (isLost) {
    return null
  }
  return (
    <LostContextBoundary key={generation} gl={gl}>
      {children}
    </LostContextBoundary>
  )
}
