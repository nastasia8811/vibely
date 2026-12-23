const LETTERS = [
  { letter: 'V', offset: 0 },
  { letter: 'i', offset: -0.1 },
  { letter: 'b', offset: -0.16 },
  { letter: 'e', offset: -0.05 },
  { letter: 'l', offset: 0.08 },
  { letter: 'y', offset: 0.05 },
]

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span aria-label='Vibely' role='img' className={`inline-flex font-display ${className}`}>
      {LETTERS.map(({ letter, offset }) => (
        <span key={letter} aria-hidden style={{ transform: `translateY(${offset}em)` }}>
          {letter}
        </span>
      ))}
    </span>
  )
}
