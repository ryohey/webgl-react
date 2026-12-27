import { usePixelRatio } from "../../GLCanvas/pixelRatio"
import { vec4 } from "gl-matrix"
import { FC, useMemo } from "react"
import { IRect } from "../../helpers/geometry"
import { useTransform } from "../../hooks/useTransform"
import { BorderedRectangleShader as LegacyBorderedRectangleShader } from "../../legacy/GLNode/BorderedRectangles/BorderedRectangleShader"
import { GLNode } from "../GLNode"
import { BorderedRectangleShader } from "./BorderedRectangleShader"

export interface BorderedRectanglesProps {
  rects: IRect[]
  fillColor: vec4
  strokeColor: vec4
  pixelSnap?: boolean
  strokeWidth?: number
  zIndex?: number
}

export const BorderedRectangles: FC<BorderedRectanglesProps> = ({
  rects,
  fillColor,
  strokeColor,
  pixelSnap = false,
  strokeWidth = 1,
  zIndex,
}) => {
  const transform = useTransform()
  const pixelRatio = usePixelRatio()
  const uniforms = useMemo(
    () => ({
      transform,
      fillColor,
      strokeColor,
      pixelRatio,
      pixelSnap: Number(pixelSnap),
      borderWidth: strokeWidth,
    }),
    [transform, fillColor, strokeColor, pixelRatio, pixelSnap, strokeWidth],
  )

  return (
    <GLNode
      shader={BorderedRectangleShader}
      shaderFallback={LegacyBorderedRectangleShader}
      uniforms={uniforms}
      buffer={rects}
      zIndex={zIndex}
    />
  )
}
