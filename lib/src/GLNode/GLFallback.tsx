import { isWebGL2 } from "../helpers/isWebGL2"
import { useRenderer } from "../hooks/useRenderer"

export type GLFallbackProps<T extends React.PropsWithChildren<object>> = {
  component: React.FC<T>
  fallback: React.FC<T>
} & T

export function GLFallback<T extends React.PropsWithChildren<object>>({
  component: Comp,
  fallback: Fallback,
  ...props
}: GLFallbackProps<T>) {
  const renderer = useRenderer()

  if (!renderer) {
    return null
  }

  return isWebGL2(renderer.gl) ? (
    <Comp {...(props as unknown as T)} />
  ) : (
    <Fallback {...(props as unknown as T)} />
  )
}
