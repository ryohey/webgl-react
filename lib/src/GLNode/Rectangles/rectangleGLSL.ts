import { pixelCoordinates } from "../../helpers/pixels"

// Both backends supply unit corners and the original rectangle bounds.
export const rectangleVertex = `
  ${pixelCoordinates}
  uniform mat4 transform;
  uniform float pixelSnap;

  bool snapToPixels() {
    return pixelSnap > 0.0 && transform[0].y == 0.0 && transform[1].x == 0.0;
  }

  vec4 rectanglePosition(vec2 corner, vec4 rect, out vec2 size) {
    size = rect.zw;
    vec4 clip = transform * vec4(rect.xy + corner * size, 0.0, 1.0);
    if (snapToPixels()) {
      vec2 origin = toPixels(transform * vec4(rect.xy, 0.0, 1.0));
      // Round the extent independently. Rounding both endpoints would
      // alternate a 1.5-pixel line between one and two pixels as it moves.
      vec2 delta = vec2(transform[0].x, -transform[1].y) * size * pixelRatio.xy * 0.5;
      // The float32 projection can put a half-pixel tie just below 1.5.
      size = max(abs(sign(delta)), floor(abs(delta) + 0.500001));
      clip.xy = toClip(floor(origin + 0.5) + corner * sign(delta) * size);
    }
    return clip;
  }
`

export const borderedVertex = `
  ${rectangleVertex}
  uniform float borderWidth;

  void main() {
    vec2 size;
    gl_Position = rectanglePosition(position.xy, bounds, size);
    vEdges = vec4(position, 1.0 - position) * size.xyxy;
    vBorder = snapToPixels()
      ? strokeWidth(borderWidth) : borderWidth;
  }
`

export const borderedFragment = `
  uniform vec4 fillColor;
  uniform vec4 strokeColor;

  vec4 rectangleColor() {
    // At pixel centers the rasterizer includes left and bottom edges.
    bool border = vBorder > 0.0 && (
      vEdges.x < vBorder || vEdges.z <= vBorder ||
      vEdges.y <= vBorder || vEdges.w < vBorder
    );
    return border ? strokeColor : fillColor;
  }
`
