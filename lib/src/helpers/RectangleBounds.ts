import { IRect } from "./geometry"

// WebGL 2 reads one vec4 per instance. WebGL 1 needs one per vertex.
export class RectangleBounds {
  private data = new Float32Array(0)

  pack(rects: IRect[], copies: number) {
    const length = rects.length * copies * 4
    if (this.data.length < length) {
      this.data = new Float32Array(length)
    }

    const data = this.data
    let offset = 0
    for (const rect of rects) {
      for (let i = 0; i < copies; i++) {
        data[offset++] = rect.x
        data[offset++] = rect.y
        data[offset++] = rect.width
        data[offset++] = rect.height
      }
    }
    return data.subarray(0, length)
  }
}
