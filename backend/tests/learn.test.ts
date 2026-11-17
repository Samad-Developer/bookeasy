import { describe, it, expect } from 'vitest'

// A tiny function, written here just for practice
function calculateTotal(pricePerHour: number, hours: number): number {
  if (hours <= 0) {
    throw new Error('Hours must be greater than zero')
  }
  return pricePerHour * hours
}

// describe = a group of related tests
describe('calculateTotal', () => {
  // it = one single test, named like a sentence
  it('multiplies price by hours', () => {
    const result = calculateTotal(5000, 3)

    expect(result).toBe(15000) // expect(actual).toBe(expected)
  })

  it('works with a single hour', () => {
    expect(calculateTotal(5000, 1)).toBe(5000)
  })

  it('throws an error when hours is zero', () => {
    // To test an error, wrap the call in a function
    expect(() => calculateTotal(5000, 0)).toThrow('Hours must be greater than zero')
  })

  it('throws an error when hours is negative', () => {
    expect(() => calculateTotal(5000, -2)).toThrow()
  })
})