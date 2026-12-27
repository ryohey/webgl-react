import {
  borderedVertex,
  borderedFragment,
} from "../../../GLNode/Rectangles/rectangleGLSL"
import { Attrib } from "../../Shader/Attrib"
import { Shader } from "../../Shader/Shader"
import {
  uniformFloat,
  uniformPixelRatio,
  uniformMat4,
  uniformVec4,
} from "../../Shader/Uniform"
import { RectangleBuffer } from "../Rectangles/RectangleBuffer"

export const BorderedRectangleShader = (gl: WebGLRenderingContext) =>
  new Shader(
    gl,
    `
      #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
      #else
      precision mediump float;
      #endif
      attribute vec2 position;
      attribute vec4 bounds;
      varying vec4 vEdges;
      varying float vBorder;
      ${borderedVertex}
    `,
    `
      #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
      #else
      precision mediump float;
      #endif
      varying vec4 vEdges;
      varying float vBorder;
      ${borderedFragment}
      void main() {
        gl_FragColor = rectangleColor();
      }
    `,
    (program) => ({
      position: new Attrib(gl, program, "position", 2),
      bounds: new Attrib(gl, program, "bounds", 4),
    }),
    (program) => ({
      transform: uniformMat4(gl, program, "transform"),
      pixelRatio: uniformPixelRatio(gl, program, "pixelRatio"),
      pixelSnap: uniformFloat(gl, program, "pixelSnap"),
      borderWidth: uniformFloat(gl, program, "borderWidth", 1),
      fillColor: uniformVec4(gl, program, "fillColor"),
      strokeColor: uniformVec4(gl, program, "strokeColor"),
    }),
    (gl) => new RectangleBuffer(gl),
  )
