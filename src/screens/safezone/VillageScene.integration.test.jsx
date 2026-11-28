import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import SafeZone from '../SafeZone'
import { useGameStore } from '../../store/gameStore'

beforeEach(() => {
  useGameStore.getState().resetGame()
  localStorage.clear()
})
afterEach(cleanup)

describe('Scènes peintes des localités jouables', () => {
  it.each([
    ['greywatch', 'Greywatch village'],
    ['millhaven', 'Millhaven village'],
    ['ironhaven', 'Ironhaven city'],
  ])('%s conserve sa scène, ses horaires et ses commandes', (id, label) => {
    useGameStore.setState((state) => ({
      currentScreen: 'safe_zone',
      world: { ...state.world, currentLocation: id, tickCount: 10 },
    }))
    render(<SafeZone />)
    expect(screen.getByRole('region', { name: label })).toHaveAttribute('data-village', id)
    for (const [hour, lighting] of [
      [10, 'day'],
      [15, 'afternoon'],
      [19, 'dusk'],
      [22, 'night'],
    ]) {
      act(() => useGameStore.setState((state) => ({ world: { ...state.world, tickCount: hour } })))
      expect(screen.getByTestId('village-background')).toHaveAttribute(
        'src',
        `/villages/${id}/background-${lighting}.png`,
      )
    }
    fireEvent.click(screen.getByRole('button', { name: 'The Hearth Inn', exact: true }))
    expect(screen.getByRole('button', { name: /Rest at the Inn/ })).toBeInTheDocument()
  })
})
