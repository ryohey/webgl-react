import { RectangleBuffer } from "./RectangleBuffer"
import { rectangleVertex } from "./rectangleGLSL"
import { Shader } from "../../Shader/Shader"
import {
  uniformMat4,
  uniformVec4,
  uniformPixelRatio,
  uniformFloat,
} from "../../Shader/Uniform"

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
