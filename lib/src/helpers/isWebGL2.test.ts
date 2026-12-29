import { afterEach, describe, expect, it, vi } from "vitest"
import { isWebGL2 } from "./isWebGL2"

class WebGL1 {}
class WebGL2 {}

describe("isWebGL2", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("tells the two versions apart", () => {
    vi.stubGlobal("WebGL2RenderingContext", WebGL2)
    expect(isWebGL2(new WebGL2() as WebGL2RenderingContext)).toBe(true)
    expect(isWebGL2(new WebGL1() as WebGLRenderingContext)).toBe(false)
  })

  it("is false where the browser does not define the class", () => {
    vi.stubGlobal("WebGL2RenderingContext", undefined)
    expect(isWebGL2(new WebGL1() as WebGLRenderingContext)).toBe(false)
  })
})
