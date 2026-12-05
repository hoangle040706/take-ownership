import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App'
import { formatPrice } from '../src/api'
import BatteryBar from '../src/components/BatteryBar'
import GradeBadge from '../src/components/GradeBadge'

describe('App', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders header', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify([]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    )
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByText('Take')).toBeInTheDocument()
    expect(screen.getByText('Ownership')).toBeInTheDocument()
    await screen.findByText(/Không tìm thấy thiết bị phù hợp/)
  })

  it('formats VND prices cleanly', () => {
    expect(formatPrice(190000)).toBe('190.000 ₫')
    expect(formatPrice(14900000)).toBe('14.900.000 ₫')
  })

  it('hides battery bar for null battery and renders percentage otherwise', () => {
    const { rerender } = render(<BatteryBar battery={null} />)
    expect(screen.queryByText(/%/)).not.toBeInTheDocument()

    rerender(<BatteryBar battery={88} />)
    expect(screen.getByText('88%')).toBeInTheDocument()
  })

  it('renders grade badge label', () => {
    render(<GradeBadge grade="Parts" />)
    expect(screen.getByText('Parts - For parts')).toBeInTheDocument()
  })
})
