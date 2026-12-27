import { borderedVertex, borderedFragment } from "../Rectangles/rectangleGLSL"
import { Shader } from "../../Shader/Shader"
import {
  uniformMat4,
  uniformVec4,
  uniformPixelRatio,
  uniformFloat,
} from "../../Shader/Uniform"
import { BorderedCircleBuffer } from "../BorderedCircles/BorderedCircleShader"

export const BorderedRectangleShader = (gl: WebGL2RenderingContext) =>
  new Shader(
    gl,
    `#version 300 es
      precision highp float;
      in vec2 position;
      in vec4 bounds;
      out vec4 vEdges;
      out float vBorder;
      ${borderedVertex}
    `,
    `#version 300 es
      precision highp float;
      out vec4 outColor;
      in vec4 vEdges;
      in float vBorder;
      ${borderedFragment}
      void main() {
        outColor = rectangleColor();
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
      borderWidth: uniformFloat(1),
      fillColor: uniformVec4(),
      strokeColor: uniformVec4(),
    },
    (vertexArray) => new BorderedCircleBuffer(vertexArray),
  )
