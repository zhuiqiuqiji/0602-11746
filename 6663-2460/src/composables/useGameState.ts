import { ref, computed } from 'vue'
import { generateRandomChars, getMorseCode, getMorseCodeForText } from '../utils/morseCode'
import { generateRandomWord, generateRandomQCode } from '../utils/phrases'
import type { GameMode, ContentType } from '../types'

const TOTAL_QUESTIONS = 20

interface Feedback {
  show: boolean
  type: 'correct' | 'wrong'
  correctAnswer: string
  userAnswer: string
}

export function useGameState() {
  const gameStatus = ref<'idle' | 'playing' | 'finished'>('idle')
  const gameMode = ref<GameMode>('send')
  const contentType = ref<ContentType>('char')
  const score = ref(0)
  const currentQuestionIndex = ref(0)
  const correctCount = ref(0)
  const wrongCount = ref(0)
  const currentInput = ref('')
  const questionList = ref<string[]>([])
  const feedback = ref<Feedback>({
    show: false,
    type: 'correct',
    correctAnswer: '',
    userAnswer: ''
  })
  const consecutiveCorrect = ref(0)

  const currentQuestion = computed(() => questionList.value[currentQuestionIndex.value] || '')
  const correctMorseCode = computed(() => {
    if (contentType.value === 'char') {
      return getMorseCode(currentQuestion.value) || ''
    }
    return getMorseCodeForText(currentQuestion.value)
  })
  const remainingQuestions = computed(() => TOTAL_QUESTIONS - currentQuestionIndex.value)
  const accuracy = computed(() => {
    const total = correctCount.value + wrongCount.value
    if (total === 0) return 0
    return Math.round((correctCount.value / total) * 100)
  })

  function generateQuestions(): string[] {
    const result: string[] = []
    let lastQuestion = ''

    for (let i = 0; i < TOTAL_QUESTIONS; i++) {
      let question: string
      do {
        if (contentType.value === 'char') {
          question = generateRandomChars(1)[0]
        } else if (contentType.value === 'word') {
          question = generateRandomWord()
        } else {
          question = generateRandomQCode().code
        }
      } while (question === lastQuestion)
      result.push(question)
      lastQuestion = question
    }
    return result
  }

  function startGame() {
    questionList.value = generateQuestions()
    score.value = 0
    currentQuestionIndex.value = 0
    correctCount.value = 0
    wrongCount.value = 0
    currentInput.value = ''
    consecutiveCorrect.value = 0
    feedback.value = { show: false, type: 'correct', correctAnswer: '', userAnswer: '' }
    gameStatus.value = 'playing'
  }

  function inputDot() {
    if (gameStatus.value !== 'playing') return
    currentInput.value += '.'
  }

  function inputDash() {
    if (gameStatus.value !== 'playing') return
    currentInput.value += '-'
  }

  function deleteInput() {
    if (gameStatus.value !== 'playing') return
    currentInput.value = currentInput.value.slice(0, -1)
  }

  function submitSendModeAnswer() {
    if (gameStatus.value !== 'playing' || !currentInput.value) return

    const isCorrect = currentInput.value === correctMorseCode.value
    processAnswer(isCorrect, correctMorseCode.value, currentInput.value)
  }

  function submitReceiveModeAnswer(answer: string) {
    if (gameStatus.value !== 'playing' || !answer) return

    const isCorrect = answer.toUpperCase() === currentQuestion.value
    processAnswer(isCorrect, currentQuestion.value, answer)
  }

  function processAnswer(isCorrect: boolean, correctAnswer: string, userAnswer: string) {
    if (isCorrect) {
      consecutiveCorrect.value++
      const bonusPoints = consecutiveCorrect.value > 3 ? 5 : 0
      score.value += 10 + bonusPoints
      correctCount.value++
      feedback.value = {
        show: true,
        type: 'correct',
        correctAnswer,
        userAnswer
      }
    } else {
      consecutiveCorrect.value = 0
      wrongCount.value++
      feedback.value = {
        show: true,
        type: 'wrong',
        correctAnswer,
        userAnswer
      }
    }

    setTimeout(() => {
      nextQuestion()
    }, 1200)
  }

  function nextQuestion() {
    feedback.value.show = false
    currentInput.value = ''

    if (currentQuestionIndex.value >= TOTAL_QUESTIONS - 1) {
      gameStatus.value = 'finished'
    } else {
      currentQuestionIndex.value++
    }
  }

  function resetGame() {
    gameStatus.value = 'idle'
    score.value = 0
    currentQuestionIndex.value = 0
    correctCount.value = 0
    wrongCount.value = 0
    currentInput.value = ''
    questionList.value = []
    consecutiveCorrect.value = 0
  }

  function setGameMode(mode: GameMode) {
    if (gameStatus.value === 'idle') {
      gameMode.value = mode
    }
  }

  function setContentType(type: ContentType) {
    if (gameStatus.value === 'idle') {
      contentType.value = type
    }
  }

  return {
    gameStatus,
    gameMode,
    contentType,
    score,
    currentQuestionIndex,
    correctCount,
    wrongCount,
    currentInput,
    questionList,
    feedback,
    consecutiveCorrect,
    currentQuestion,
    correctMorseCode,
    remainingQuestions,
    accuracy,
    TOTAL_QUESTIONS,
    startGame,
    inputDot,
    inputDash,
    deleteInput,
    submitSendModeAnswer,
    submitReceiveModeAnswer,
    resetGame,
    setGameMode,
    setContentType
  }
}
