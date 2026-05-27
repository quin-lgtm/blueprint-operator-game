interface TopBarProps {
  currentLevel: number
  score: number
  elapsedSeconds: number
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export function TopBar({ currentLevel, score, elapsedSeconds }: TopBarProps) {
  return (
    <div className="h-14 border-b border-dim flex items-center px-6 justify-between">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            className="text-steel"
          >
            <rect
              x="1"
              y="1"
              width="26"
              height="26"
              stroke="currentColor"
              strokeWidth="1"
              fill="none"
            />
            <path
              d="M7 7h14v14H7z"
              stroke="currentColor"
              strokeWidth="1"
              fill="none"
            />
            <path
              d="M14 4v20M4 14h20"
              stroke="currentColor"
              strokeWidth="0.5"
            />
          </svg>
          <span className="bp-label text-cream text-xs">
            Blueprint Operator / Boiler
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {Array.from({ length: 10 }, (_, i) => {
            const level = i + 1
            const isComplete = level < currentLevel
            const isCurrent = level === currentLevel
            const cls = isCurrent
              ? 'w-2.5 h-2.5 border border-copper bg-copper'
              : isComplete
                ? 'w-2.5 h-2.5 border border-steel bg-steel'
                : 'w-2.5 h-2.5 border border-dim opacity-40'
            return <div key={level} className={cls} title={`Level ${level}`} />
          })}
        </div>
      </div>

      <div className="flex items-center gap-8">
        <div className="flex items-center gap-2">
          <span className="bp-label text-dim text-[10px]">Score</span>
          <span className="bp-numeral text-cream text-lg">
            {score.toLocaleString()}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="bp-label text-dim text-[10px]">Time</span>
          <span className="bp-numeral text-cream text-lg font-mono">
            {formatTime(elapsedSeconds)}
          </span>
        </div>
      </div>
    </div>
  )
}
