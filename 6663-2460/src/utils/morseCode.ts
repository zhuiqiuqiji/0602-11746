export const MORSE_CODE_MAP: Record<string, string> = {
  'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.',
  'F': '..-.', 'G': '--.', 'H': '....', 'I': '..', 'J': '.---',
  'K': '-.-', 'L': '.-..', 'M': '--', 'N': '-.', 'O': '---',
  'P': '.--.', 'Q': '--.-', 'R': '.-.', 'S': '...', 'T': '-',
  'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-', 'Y': '-.--',
  'Z': '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--',
  '4': '....-', '5': '.....', '6': '-....', '7': '--...',
  '8': '---..', '9': '----.'
}

export const REVERSE_MORSE_MAP: Record<string, string> = Object.entries(MORSE_CODE_MAP)
  .reduce((acc, [char, code]) => {
    acc[code] = char
    return acc
  }, {} as Record<string, string>)

export const LETTERS = Object.keys(MORSE_CODE_MAP).filter(c => /[A-Z]/.test(c))
export const DIGITS = Object.keys(MORSE_CODE_MAP).filter(c => /[0-9]/.test(c))
export const ALL_CHARS = [...LETTERS, ...DIGITS]

export function getMorseCode(char: string): string | undefined {
  return MORSE_CODE_MAP[char.toUpperCase()]
}

export function getMorseCodeForText(text: string): string {
  return text.split('').map(c => getMorseCode(c) || '').join(' ')
}

export function getCharFromMorse(code: string): string | undefined {
  return REVERSE_MORSE_MAP[code]
}

export function generateRandomChars(count: number): string[] {
  const result: string[] = []
  let lastChar = ''
  for (let i = 0; i < count; i++) {
    let char: string
    do {
      char = ALL_CHARS[Math.floor(Math.random() * ALL_CHARS.length)]
    } while (char === lastChar)
    result.push(char)
    lastChar = char
  }
  return result
}

export function isValidMorseInput(input: string): boolean {
  return /^[.-]*$/.test(input)
}
