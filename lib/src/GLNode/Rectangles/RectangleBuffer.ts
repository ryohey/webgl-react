import { IRect } from "../../helpers/geometry"
import { rectToTriangles } from "../../helpers/polygon"
import { RectangleBounds } from "../../helpers/RectangleBounds"
import { InstancedBuffer } from "../../Shader/Shader"
import { VertexArray } from "../../Shader/VertexArray"

const corners = new Float32Array(
  rectToTriangles({ x: 0, y: 0, width: 1, height: 1 }),
)

export class RectangleBuffer
  implements InstancedBuffer<IRect[], "position" | "bounds">
{
  private readonly bounds = new RectangleBounds()
  readonly vertexCount = 6
  instanceCount = 0

  constructor(readonly vertexArray: VertexArray<"position" | "bounds">) {
    vertexArray.updateBuffer("position", corners)
  }

  update(rects: IRect[]) {
    this.instanceCount = rects.length
    if (!this.instanceCount) return
    this.vertexArray.updateBuffer("bounds", this.bounds.pack(rects, 1))
  }
}
