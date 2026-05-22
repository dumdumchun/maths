import { describe, expect, it } from 'vitest'
import { generateArithmeticQuestion, generateRankingQuestion, generateRecognitionQuestion } from './generators'

function repeat<T>(make: () => T) {
  return Array.from({ length: 120 }, make)
}

describe('question generators', () => {
  it('builds a sequential forty-number recognition board around the target', () => {
    repeat(() => generateRecognitionQuestion(3)).forEach((question) => {
      expect(question.target).toBeGreaterThanOrEqual(1)
      expect(question.target).toBeLessThanOrEqual(100)
      expect(question.options).toContain(question.target)
      expect(new Set(question.options).size).toBe(question.options.length)
      expect(question.options).toHaveLength(40)
      expect(question.options[39] - question.options[0]).toBe(39)
      question.options.slice(1).forEach((option, index) => {
        expect(option - question.options[index]).toBe(1)
      })
    })
  })

  it('creates four-number ascending and descending ranking answers', () => {
    repeat(() => generateRankingQuestion(3)).forEach((question) => {
      expect(new Set(question.values).size).toBe(question.values.length)
      expect(question.values).toHaveLength(4)
      expect(Math.min(...question.values)).toBeGreaterThanOrEqual(1)
      expect(Math.max(...question.values)).toBeLessThanOrEqual(100)

      if (question.mode === 'ascending') {
        expect(question.answer).toBe([...question.values].sort((a, b) => a - b).join('-'))
      } else {
        expect(question.answer).toBe([...question.values].sort((a, b) => b - a).join('-'))
      }
    })
  })

  it('keeps arithmetic inside ten with non-negative subtraction', () => {
    repeat(() => generateArithmeticQuestion(3)).forEach((question) => {
      expect(question.answer).toBeGreaterThanOrEqual(0)
      expect(question.answer).toBeLessThanOrEqual(10)
      expect(question.options).toContain(question.answer)
      expect(new Set(question.options).size).toBe(question.options.length)
      expect(question.tokens).toEqual([question.first, question.second])

      if (question.operator === '+') {
        expect(question.first + question.second).toBe(question.answer)
      } else {
        expect(question.first - question.second).toBe(question.answer)
      }
    })
  })
})
