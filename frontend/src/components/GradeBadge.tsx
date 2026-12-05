import { getGradeLabel } from '../api'

interface Props {
  grade: string
}

export default function GradeBadge({ grade }: Props) {
  const gradeClass = `grade-${grade.toLowerCase()}`
  
  return (
    <span 
      className={gradeClass}
      style={{
        display: 'inline-block',
        padding: '0.25rem 0.5rem',
        borderRadius: '4px',
        fontSize: '0.85rem',
        fontWeight: 600,
      }}
    >
      {grade} - {getGradeLabel(grade)}
    </span>
  )
}
