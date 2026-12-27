import { expect, it, vi } from "vitest"
import { RectangleBuffer as LegacyBuffer } from "../../legacy/GLNode/Rectangles/RectangleBuffer"
import { VertexArray } from "../../Shader/VertexArray"
import { RectangleBuffer } from "./RectangleBuffer"

const first = { x: 0.25, y: -2, width: 10, height: 4 }
const second = { x: 10, y: 12, width: 3, height: 5 }

it("reuses the bounds storage and uploads only live instances", () => {
  const upload = vi.fn()
  const buffer = new RectangleBuffer({
    updateBuffer: upload,
  } as unknown as VertexArray<"position" | "bounds">)
  buffer.update([first, second])
  expect(buffer.instanceCount).toBe(2)
  const full = upload.mock.lastCall![1]
  expect(full).toEqual(new Float32Array([0.25, -2, 10, 4, 10, 12, 3, 5]))

  buffer.update([])
  expect(buffer.instanceCount).toBe(0)
  expect(upload).toHaveBeenCalledTimes(2) // unit corners and initial bounds

  buffer.update([second])
  const partial = upload.mock.lastCall![1]
  expect(partial.buffer).toBe(full.buffer)
  expect(partial).toEqual(new Float32Array([10, 12, 3, 5]))
  expect(buffer.instanceCount).toBe(1)
})

it("expands WebGL 1 bounds per vertex and uploads corners only on growth", () => {
  const gl = {
    createBuffer: () => ({}),
    bindBuffer: vi.fn(),
    bufferData: vi.fn(),
    ARRAY_BUFFER: 1,
    STATIC_DRAW: 2,
    DYNAMIC_DRAW: 3,
  }
  const buffer = new LegacyBuffer(gl as unknown as WebGLRenderingContext)
  buffer.update([first])
  expect(gl.bufferData.mock.calls[0]![1]).toEqual(
    new Float32Array([0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1]),
  )
  expect(gl.bufferData.mock.calls[1]![1]).toEqual(
    new Float32Array(Array(6).fill([0.25, -2, 10, 4]).flat()),
  )
  buffer.update([first, second])
  expect(buffer.vertexCount).toBe(12)
  expect(gl.bufferData.mock.calls[2]![1]).toHaveLength(24)
  const full = gl.bufferData.mock.calls[3]![1]
  expect(full).toHaveLength(48)
  buffer.update([second])
  expect(buffer.vertexCount).toBe(6)
  expect(gl.bufferData).toHaveBeenCalledTimes(5)
  const partial = gl.bufferData.mock.lastCall![1]
  expect(partial.buffer).toBe(full.buffer)
  expect(partial).toHaveLength(24)
  buffer.update([])
  expect(buffer.vertexCount).toBe(0)
  expect(gl.bufferData).toHaveBeenCalledTimes(5)
})
