import { describe, expect, it, vi } from "vitest"
import { Renderer } from "../Renderer/Renderer"
import { GLNodeInternal } from "./GLNodeInternal"

describe("GLNodeInternal", () => {
  it("should redraw without the node after it is unmounted", () => {
    const renderer = new Renderer({} as WebGL2RenderingContext)
    const removeObject = vi.spyOn(renderer, "removeObject")
    const setNeedsDisplay = vi
      .spyOn(renderer, "setNeedsDisplay")
      .mockImplementation(() => {})

    const node = new GLNodeInternal({
      createNode: () => ({ update() {}, setUniforms() {}, draw() {} }),
      buffer: null,
      uniforms: null,
    })
    node.context = renderer
    node.componentDidMount()
    setNeedsDisplay.mockClear()

    node.componentWillUnmount()

    expect(removeObject).toHaveBeenCalledWith(node)
    expect(setNeedsDisplay).toHaveBeenCalledTimes(1)
  })
})
