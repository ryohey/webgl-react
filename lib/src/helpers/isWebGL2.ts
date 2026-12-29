/**
 * Whether the context is a WebGL 2 one. Browsers where WebGL 2 is turned off,
 * such as Firefox with `webgl.enable-webgl2` set to false, do not define the
 * class at all, so a bare `instanceof` would throw there.
 */
export const isWebGL2 = (
  gl: WebGLRenderingContext | WebGL2RenderingContext,
): gl is WebGL2RenderingContext =>
  typeof WebGL2RenderingContext !== "undefined" &&
  gl instanceof WebGL2RenderingContext
