import { rectangleVertex } from "./rectangleGLSL"
import { InstancedBuffer, Shader } from "../../Shader/Shader"
import {
  uniformMat4,
  uniformVec4,
  uniformPixelRatio,
  uniformFloat,
} from "../../Shader/Uniform"
import { VertexArray } from "../../Shader/VertexArray"
import { IRect } from "../../helpers/geometry"
import { rectToTriangles } from "../../helpers/polygon"

class RectangleBuffer
  implements InstancedBuffer<IRect[], "position" | "bounds">
{
  private _instanceCount: number = 0

  constructor(readonly vertexArray: VertexArray<"position" | "bounds">) {
    this.vertexArray.updateBuffer(
      "position",
      new Float32Array(rectToTriangles({ x: 0, y: 0, width: 1, height: 1 })),
    )
  }

  update(rects: IRect[]) {
    this.vertexArray.updateBuffer(
      "bounds",
      new Float32Array(rects.flatMap((r) => [r.x, r.y, r.width, r.height])),
    )
    this._instanceCount = rects.length
  }

  get vertexCount() {
    return 6
  }

  get instanceCount() {
    return this._instanceCount
  }
}

export const RectangleShader = (gl: WebGL2RenderingContext) =>
  new Shader(
    gl,
    `#version 300 es
      precision highp float;
      in vec2 position;
      in vec4 bounds;
      ${rectangleVertex}
      void main() {
        vec2 size;
        gl_Position = rectanglePosition(position, bounds, size);
      }
    `,
    `#version 300 es
      precision highp float;
      out vec4 outColor;
      uniform vec4 color;
      void main() {
        outColor = color;
      }
    `,
    {
      position: { size: 2, type: gl.FLOAT },
      bounds: { size: 4, type: gl.FLOAT, divisor: 1 },
    },
    {
      transform: uniformMat4(),
      pixelRatio: uniformPixelRatio(),
      pixelSnap: uniformFloat(),
      color: uniformVec4(),
    },
    (vertexArray) => new RectangleBuffer(vertexArray),
  )
