import { mat4 } from "gl-matrix"

export function createProjectionMatrix(
  canvas: Pick<HTMLCanvasElement, "clientWidth" | "clientHeight">,
) {
  // Both rendering and hit testing use CSS pixels. The viewport handles DPR.
  const { clientWidth, clientHeight } = canvas
  if (!clientWidth || !clientHeight) return mat4.create()
  return mat4.ortho(mat4.create(), 0, clientWidth, clientHeight, 0, 0, 100)
}
