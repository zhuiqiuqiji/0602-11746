export interface ColorPalette {
  id: number
  hex: string
  name: string
  contrastText: string
}

export const DEFAULT_COLORS: ColorPalette[] = [
  { id: 0, hex: '#FAFAFA', name: '空白', contrastText: '#1A1A2E' },
  { id: 1, hex: '#1A1A2E', name: '深灰蓝', contrastText: '#FAFAFA' },
]

export const BW_COLORS: ColorPalette[] = [
  ...DEFAULT_COLORS,
]

export const FULL_COLORS: ColorPalette[] = [
  ...DEFAULT_COLORS,
  { id: 2, hex: '#FF6B6B', name: '红', contrastText: '#FFFFFF' },
  { id: 3, hex: '#4DABF7', name: '蓝', contrastText: '#FFFFFF' },
  { id: 4, hex: '#00D9A6', name: '绿', contrastText: '#1A1A2E' },
  { id: 5, hex: '#FFD43B', name: '黄', contrastText: '#1A1A2E' },
  { id: 6, hex: '#CC5DE8', name: '紫', contrastText: '#FFFFFF' },
  { id: 7, hex: '#FF6B35', name: '橙', contrastText: '#FFFFFF' },
  { id: 8, hex: '#F783AC', name: '粉', contrastText: '#1A1A2E' },
  { id: 9, hex: '#3BC9DB', name: '青', contrastText: '#1A1A2E' },
]

export const COLOR_MAP: Record<number, ColorPalette> = {}
for (const c of FULL_COLORS) {
  COLOR_MAP[c.id] = c
}

export function getColor(id: number): ColorPalette {
  return COLOR_MAP[id] || DEFAULT_COLORS[0]
}

export function getContrastColor(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.5 ? '#1A1A2E' : '#FFFFFF'
}

export function getContrastText(hex: string): string {
  return getContrastColor(hex)
}
