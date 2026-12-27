import { rectangleVertex } from "../../../GLNode/Rectangles/rectangleGLSL"
import { Attrib } from "../../Shader/Attrib"
import { Shader } from "../../Shader/Shader"
import {
  uniformFloat,
  uniformPixelRatio,
  uniformMat4,
  uniformVec4,
} from "../../Shader/Uniform"
import { RectangleBuffer } from "./RectangleBuffer"

export const SolidRectangleShader = (gl: WebGLRenderingContext) =>
  new Shader(
    gl,
    `
      precision highp float;
      attribute vec2 position;
      attribute vec4 bounds;
      ${rectangleVertex}
      void main() {
        vec2 size;
        gl_Position = rectanglePosition(position, bounds, size);
      }
    `,
    `
      precision mediump float;
      uniform vec4 color;
      void main() {
        gl_FragColor = color;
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
      color: uniformVec4(gl, program, "color"),
    }),
    (gl) => new RectangleBuffer(gl),
  )
