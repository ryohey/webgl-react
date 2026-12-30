// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react"
import { FC, useLayoutEffect } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { GLCanvas } from "./GLCanvas"

let isLost = false
const onCreate = vi.fn()

const Shape: FC<{ broken?: boolean }> = ({ broken = false }) => {
  useLayoutEffect(() => {
    if (isLost || broken) {
      throw new Error("An error occurred compiling the shaders: null")
    }
    onCreate()
  }, [broken])
  return <div data-testid="shape" />
}

const content = (count: number) => (
  <GLCanvas width={100} height={100}>
    {Array.from({ length: count }, (_, i) => (
      <Shape key={i} />
    ))}
  </GLCanvas>
)
const dispatch = (type: string) => {
  const event = new Event(type, { cancelable: true })
  act(() => {
    document.querySelector("canvas")!.dispatchEvent(event)
  })
  return event
}
const restore = () => {
  isLost = false
  dispatch("webglcontextrestored")
}

describe("GLCanvas when its context is lost", () => {
  beforeEach(() => {
    isLost = false
    onCreate.mockClear()
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
      function (this: HTMLCanvasElement) {
        return { canvas: this, isContextLost: () => isLost } as never
      } as never,
    )
    vi.spyOn(window, "requestAnimationFrame").mockReturnValue(0)
    vi.spyOn(console, "error").mockImplementation(() => {})
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it("mounts the content again when the context is restored", () => {
    render(content(1))
    expect(onCreate).toHaveBeenCalledTimes(1)

    isLost = true
    const event = dispatch("webglcontextlost")
    expect(event.defaultPrevented).toBe(true)
    expect(screen.queryByTestId("shape")).toBeNull()

    restore()
    expect(screen.queryByTestId("shape")).not.toBeNull()
    expect(onCreate).toHaveBeenCalledTimes(2)
  })

  it("survives content that mounts before the event arrives", () => {
    const { rerender } = render(content(1))
    isLost = true
    rerender(content(2))
    expect(document.querySelector("canvas")).not.toBeNull()
    expect(screen.queryByTestId("shape")).toBeNull()

    dispatch("webglcontextlost")
    restore()
    expect(screen.queryAllByTestId("shape")).toHaveLength(2)
  })

  it("does not hide errors that have another cause", () => {
    expect(() =>
      render(
        <GLCanvas width={100} height={100}>
          <Shape broken />
        </GLCanvas>,
      ),
    ).toThrow("compiling the shaders")
  })
})
