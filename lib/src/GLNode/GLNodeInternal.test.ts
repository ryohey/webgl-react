import { describe, expect, it, vi } from "vitest"
import { Renderer } from "../Renderer/Renderer"
import { RenderNode } from "./RenderNode"
import { GLNodeInternal } from "./GLNodeInternal"

describe("GLNodeInternal", () => {
  it("redraws uniform and z-index changes without uploading geometry again", () => {
    const renderer = new Renderer({} as WebGL2RenderingContext)
    const redraw = vi
      .spyOn(renderer, "setNeedsDisplay")
      .mockImplementation(() => {})
    const update = vi.fn()
    const setUniforms = vi.fn()
    const props = {
      createNode: () =>
        new RenderNode({ setUniforms, draw: vi.fn() }, { update }),
      buffer: [1, 2],
      uniforms: { x: 1 },
      zIndex: 2,
    }
    const node = new GLNodeInternal(props)
    node.context = renderer
    node.componentDidMount()
    expect(update).toHaveBeenCalledWith(props.buffer)
    redraw.mockClear()

    node.componentDidUpdate({ ...props, uniforms: { x: 0 } })
    node.draw()
    expect(setUniforms).toHaveBeenCalledWith(props.uniforms)
    node.componentDidUpdate({ ...props, zIndex: 1 })
    expect(redraw).toHaveBeenCalledTimes(2)
    expect(update).toHaveBeenCalledTimes(1)

    node.componentDidUpdate({ ...props, buffer: [3] })
    expect(update).toHaveBeenCalledTimes(2)
    expect(update).toHaveBeenLastCalledWith(props.buffer)
    expect(redraw).toHaveBeenCalledTimes(3)
  })

  it("should redraw without the node after it is unmounted", () => {
    const renderer = new Renderer({} as WebGL2RenderingContext)
    const removeObject = vi.spyOn(renderer, "removeObject")
    const setNeedsDisplay = vi
      .spyOn(renderer, "setNeedsDisplay")
      .mockImplementation(() => {})

    const node = new GLNodeInternal({
      createNode: () =>
        new RenderNode({ setUniforms() {}, draw() {} }, { update() {} }),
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
