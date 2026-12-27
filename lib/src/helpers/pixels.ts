// A resize can change either buffer dimension without changing the DPR.
export function uploadPixelRatio(
  gl: WebGLRenderingContext,
  location: WebGLUniformLocation,
  ratio: number,
) {
  gl.uniform3f(location, gl.drawingBufferWidth, gl.drawingBufferHeight, ratio)
}

/** GLSL helpers for orthographic transforms with a top-left origin. */
export const pixelCoordinates = `
  uniform vec3 pixelRatio; // drawing buffer width, height, and devicePixelRatio

  vec2 toPixels(vec4 clip) {
    return (clip.xy * vec2(0.5, -0.5) + 0.5) * pixelRatio.xy;
  }

  vec2 toClip(vec2 pixels) {
    return (pixels / pixelRatio.xy - 0.5) * vec2(2.0, -2.0);
  }

  float strokeWidth(float cssWidth) {
    return cssWidth > 0.0 ? max(1.0, floor(cssWidth * pixelRatio.z + 0.5)) : 0.0;
  }
`
