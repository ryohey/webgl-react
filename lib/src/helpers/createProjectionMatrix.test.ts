import { vec3 } from "gl-matrix"
import { expect, it } from "vitest"
import { createProjectionMatrix } from "./createProjectionMatrix"

it("keeps CSS coordinates independent of rounded backing dimensions", () => {
  const canvas = { clientWidth: 131, clientHeight: 97, width: 197, height: 146 }
  const matrix = createProjectionMatrix(canvas)
  const project = (x: number, y: number) =>
    vec3.transformMat4(vec3.create(), [x, y, 0], matrix)
  expect(project(0, 0)).toEqual(vec3.fromValues(-1, 1, -1))
  const corner = project(131, 97)
  expect(corner[0]).toBeCloseTo(1)
  expect(corner[1]).toBeCloseTo(-1)
  const center = project(65.5, 48.5)
  expect(center[0]).toBeCloseTo(0)
  expect(center[1]).toBeCloseTo(0)
})

it("keeps projection finite while the canvas is hidden", () => {
  const matrix = createProjectionMatrix({ clientWidth: 0, clientHeight: 0 })
  expect(Array.from(matrix).every(Number.isFinite)).toBe(true)
})
