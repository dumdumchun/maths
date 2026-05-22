export type GameId = 'recognition' | 'ranking' | 'arithmetic'
export type CompareMode = 'ascending' | 'descending'
export type Operator = '+' | '-'

export type BaseQuestion = {
  id: string
  game: GameId
  promptZh: string
  promptEn: string
  speech: string
  level: number
  options: number[]
  answer: number | string
}

export type RecognitionQuestion = BaseQuestion & {
  game: 'recognition'
  target: number
}

export type RankingQuestion = BaseQuestion & {
  game: 'ranking'
  mode: CompareMode
  values: number[]
  answer: string
}

export type ArithmeticQuestion = BaseQuestion & {
  game: 'arithmetic'
  operator: Operator
  first: number
  second: number
  tokens: [number, number]
  answer: number
}

export type Question = RecognitionQuestion | RankingQuestion | ArithmeticQuestion

function randomId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function shuffle<T>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5)
}

function uniqueNumbers(count: number, min: number, max: number, seed: number[] = []) {
  const values = new Set(seed)

  while (values.size < count) {
    values.add(randomInt(min, max))
  }

  return shuffle([...values]).slice(0, count)
}

export function rangeForLevel(level: number) {
  if (level <= 1) return 20
  if (level === 2) return 50
  return 100
}

function recognitionBoard(target: number) {
  const decade = Math.floor((target - 1) / 10)
  const boardStart = Math.min(61, Math.max(1, (decade - 2) * 10 + 1))

  return Array.from({ length: 40 }, (_, index) => boardStart + index)
}

export function generateRecognitionQuestion(level: number): RecognitionQuestion {
  const target = randomInt(1, 100)

  return {
    id: randomId(),
    game: 'recognition',
    level,
    target,
    answer: target,
    options: recognitionBoard(target),
    promptZh: '聽清楚，搵返個數字',
    promptEn: 'Listen and find the number',
    speech: `請撳出數字 ${target}`,
  }
}

export function generateRankingQuestion(level: number): RankingQuestion {
  const mode: CompareMode = Math.random() > 0.5 ? 'ascending' : 'descending'
  const values = uniqueNumbers(4, 1, 100)
  const answer = [...values]
    .sort((a, b) => (mode === 'ascending' ? a - b : b - a))
    .join('-')

  return {
    id: randomId(),
    game: 'ranking',
    level,
    mode,
    values,
    answer,
    options: [],
    promptZh:
      mode === 'ascending'
        ? '由細至大排好佢哋'
        : '由大至細排好佢哋',
    promptEn:
      mode === 'ascending'
        ? 'Put them in order, small to big'
        : 'Put them in order, big to small',
    speech:
      mode === 'ascending'
        ? `請由細至大排序 ${values.join('、')}`
        : `請由大至細排序 ${values.join('、')}`,
  }
}

function arithmeticOptions(answer: number) {
  return uniqueNumbers(4, 0, 10, [answer])
}

export function generateArithmeticQuestion(level: number): ArithmeticQuestion {
  const operator: Operator = level >= 2 && Math.random() > 0.45 ? '-' : '+'
  let first = randomInt(1, 9)
  let second = randomInt(0, 10 - first)

  if (operator === '-') {
    first = randomInt(1, 10)
    second = randomInt(0, first)
  }

  const answer = operator === '+' ? first + second : first - second

  return {
    id: randomId(),
    game: 'arithmetic',
    level,
    operator,
    first,
    second,
    tokens: [first, second],
    answer,
    options: arithmeticOptions(answer),
    promptZh: operator === '+' ? '數吓加埋有幾多' : '數吓剩返幾多',
    promptEn: operator === '+' ? 'Count the total' : 'Count what is left',
    speech:
      operator === '+'
        ? `${first} 加 ${second} 等於幾多？`
        : `${first} 減 ${second} 等於幾多？`,
  }
}

export function createQuestion(game: GameId, level: number) {
  if (game === 'recognition') return generateRecognitionQuestion(level)
  if (game === 'ranking') return generateRankingQuestion(level)
  return generateArithmeticQuestion(level)
}
