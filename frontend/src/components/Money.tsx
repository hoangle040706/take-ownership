import { formatPrice } from '../api'

interface Props {
  amount: number
}

export default function Money({ amount }: Props) {
  return (
    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500 }}>
      {formatPrice(amount)}
    </span>
  )
}
