interface CampaignStripProps {
  currentLevel: number
}

const LEVELS: ReadonlyArray<{ id: number; name: string }> = [
  { id: 1, name: 'Brine Tank' },
  { id: 2, name: 'Sulfite Pump' },
  { id: 3, name: 'Carbonic' },
  { id: 4, name: 'Cold DA' },
  { id: 5, name: 'Priming' },
  { id: 6, name: 'Hardness' },
  { id: 7, name: 'Lying Sensor' },
  { id: 8, name: '10 vs 40' },
  { id: 9, name: 'Drift' },
  { id: 10, name: 'Perfect Storm' },
]

export function CampaignStrip({ currentLevel }: CampaignStripProps) {
  return (
    <div className="border-t border-dim px-6 py-4">
      <div className="flex items-center gap-3 overflow-x-auto pb-1">
        <span className="bp-label text-dim text-[9px] mr-2 flex-shrink-0">
          LEVELS
        </span>

        {LEVELS.map((level) => {
          const isComplete = level.id < currentLevel
          const isCurrent = level.id === currentLevel
          const isLocked = level.id > currentLevel

          const borderStyle = isCurrent
            ? '2px solid var(--color-copper)'
            : isComplete
              ? '1px solid var(--color-steel)'
              : '1px solid var(--color-dim)'

          const nameColor = isCurrent
            ? 'var(--color-copper)'
            : isComplete
              ? 'var(--color-cream)'
              : 'var(--color-dim)'

          return (
            <div
              key={level.id}
              className={`relative flex-shrink-0 w-24 h-16 p-2.5 flex flex-col justify-between transition-all duration-200 ${
                isLocked ? 'opacity-35' : ''
              }`}
              style={{ border: borderStyle }}
            >
              <span
                className="bp-label text-[9px]"
                style={{
                  color: isCurrent ? 'var(--color-copper)' : 'var(--color-dim)',
                }}
              >
                {String(level.id).padStart(2, '0')}
              </span>
              <span
                className="bp-numeral text-[13px] truncate"
                style={{ color: nameColor }}
              >
                {level.name}
              </span>
              {isCurrent && (
                <div className="absolute -bottom-[2px] left-2 right-2 h-[2px] bg-copper" />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
