import { afterEach, expect, it, vi } from "vitest"
import { subscribePixelRatio } from "./pixelRatio"
import { uniformPixelRatio } from "../Shader/Uniform"

afterEach(() => vi.unstubAllGlobals())

it("rearms resolution queries across multiple changes and cleans up", () => {
  const queries: EventTarget[] = []
  const matchMedia = vi.fn(() => {
    const query = new EventTarget()
    queries.push(query)
    return query
  })
  const display = Object.assign(new EventTarget(), {
    devicePixelRatio: 1,
    matchMedia,
  })
  vi.stubGlobal("window", display)
  const changed = vi.fn()
  const unsubscribe = subscribePixelRatio(changed)
  display.devicePixelRatio = 1.25
  queries[0]!.dispatchEvent(new Event("change"))
  display.devicePixelRatio = 2
  display.dispatchEvent(new Event("resize"))
  expect(matchMedia.mock.calls).toEqual([
    ["(resolution: 1dppx)"],
    ["(resolution: 1.25dppx)"],
    ["(resolution: 2dppx)"],
  ])
  unsubscribe()
  display.devicePixelRatio = 1
  display.dispatchEvent(new Event("resize"))
  for (const query of queries) query.dispatchEvent(new Event("change"))
  expect(changed).toHaveBeenCalledTimes(2)
})

it("uploads the current drawing buffer even if the DPR stays the same", () => {
  const uniform = uniformPixelRatio()
  const gl = {
    drawingBufferWidth: 197,
    drawingBufferHeight: 146,
    uniform3f: vi.fn(),
  }
  const location = {}
  expect(uniform.isEqual(1.5, 1.5)).toBe(false)
  uniform.upload(gl as unknown as WebGL2RenderingContext, location, 1.5)
  expect(gl.uniform3f).toHaveBeenCalledWith(location, 197, 146, 1.5)
})
