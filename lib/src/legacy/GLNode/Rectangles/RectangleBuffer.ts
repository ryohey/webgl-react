import { IRect } from "../../../helpers/geometry"
import { rectToTriangles } from "../../../helpers/polygon"
import { RectangleBounds } from "../../../helpers/RectangleBounds"
import { ShaderBuffer } from "../../Shader/Shader"

const corners = rectToTriangles({ x: 0, y: 0, width: 1, height: 1 })

export class RectangleBuffer implements ShaderBuffer<"position" | "bounds"> {
  private readonly bounds = new RectangleBounds()
  private capacity = 0
  vertexCount = 0
  readonly buffers: { position: WebGLBuffer; bounds: WebGLBuffer }

  constructor(private readonly gl: WebGLRenderingContext) {
    this.buffers = {
      position: gl.createBuffer()!,
      bounds: gl.createBuffer()!,
    }
  }

  update(rects: IRect[]) {
    const { gl } = this
    this.vertexCount = rects.length * 6
    if (!this.vertexCount) return

    // Every rectangle uses the same unit corners, even as its bounds change.
    if (rects.length > this.capacity) {
      const positions = new Float32Array(rects.length * corners.length)
      for (let i = 0; i < rects.length; i++) {
        positions.set(corners, i * corners.length)
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers.position)
      gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW)
      this.capacity = rects.length
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers.bounds)
    gl.bufferData(gl.ARRAY_BUFFER, this.bounds.pack(rects, 6), gl.DYNAMIC_DRAW)
  }
}
