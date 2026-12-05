interface Props {
  battery: number | null
}

export default function BatteryBar({ battery }: Props) {
  if (battery === null) return null
  
  const getColor = () => {
    if (battery >= 80) return 'var(--color-primary)'
    if (battery >= 50) return 'var(--color-secondary)'
    return 'var(--color-highlight)'
  }
  
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500 }}>
        {battery}%
      </span>
      <div style={{
        flex: 1,
        maxWidth: '100px',
        height: '8px',
        backgroundColor: 'rgba(0,0,0,0.1)',
        borderRadius: '4px',
        overflow: 'hidden',
      }}>
        <div style={{
          width: `${battery}%`,
          height: '100%',
          backgroundColor: getColor(),
          borderRadius: '4px',
        }} />
      </div>
    </div>
  )
}
