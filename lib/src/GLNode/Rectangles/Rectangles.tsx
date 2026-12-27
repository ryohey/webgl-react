import { usePixelRatio } from "../../GLCanvas/pixelRatio"
import { vec4 } from "gl-matrix"
import { FC, useMemo } from "react"
import { IRect } from "../../helpers/geometry"
import { useTransform } from "../../hooks/useTransform"
import { SolidRectangleShader } from "../../legacy/GLNode/Rectangles/SolidRectangleShader"
import { GLNode } from "../GLNode"
import { RectangleShader } from "./RectangleShader"

export interface RectanglesProps {
  rects: IRect[]
  color: vec4
  pixelSnap?: boolean
  zIndex?: number
}

export const Rectangles: FC<RectanglesProps> = ({
  rects,
  color,
  pixelSnap = false,
  zIndex,
}) => {
  const transform = useTransform()
  const pixelRatio = usePixelRatio()
  const uniforms = useMemo(
    () => ({ transform, color, pixelRatio, pixelSnap: Number(pixelSnap) }),
    [transform, color, pixelRatio, pixelSnap],
  )

  return (
    <GLNode
      shader={RectangleShader}
      shaderFallback={SolidRectangleShader}
      uniforms={uniforms}
      buffer={rects}
      zIndex={zIndex}
    />
  )
}
