export const clamp = (value: number, min: number, max: number): number => {
  return Math.max(min, Math.min(max, value))
}

export const lerp = (a: number, b: number, t: number): number => {
  return a + (b - a) * t
}

export const distance = (x1: number, y1: number, x2: number, y2: number): number => {
  return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)
}

export const angle = (x1: number, y1: number, x2: number, y2: number): number => {
  return Math.atan2(y2 - y1, x2 - x1)
}

export const randomRange = (min: number, max: number): number => {
  return Math.random() * (max - min) + min
}

export const degToRad = (deg: number): number => {
  return deg * (Math.PI / 180)
}

export const radToDeg = (rad: number): number => {
  return rad * (180 / Math.PI)
}

export const mapRange = (
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number => {
  return ((value - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin
}

export const getWindDescription = (strength: number, direction: number): string => {
  const windLevel = Math.round(strength)
  const directionText = direction > 0 ? '向右' : direction < 0 ? '向左' : '无风'
  const levelText = ['无风', '微风', '轻风', '中风', '强风', '狂风'][windLevel] || '狂风'
  return windLevel === 0 ? levelText : `${levelText} ${directionText}`
}
