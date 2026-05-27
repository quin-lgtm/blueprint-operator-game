interface BriefingStripProps {
  facility: string
  narrative: string
  objective: string
  secondaryObjective?: string
}

export function BriefingStrip({
  facility,
  narrative,
  objective,
  secondaryObjective,
}: BriefingStripProps) {
  return (
    <div className="border-b border-dim flex items-stretch min-h-[80px]">
      <div className="w-2 bg-copper flex-shrink-0" />

      <div className="flex-1 px-5 py-3 flex flex-col justify-center max-w-[66%]">
        <span className="bp-label text-copper text-[9px] tracking-wider mb-1">
          FACILITY:{' '}
          <span className="text-cream/70 normal-case tracking-normal">
            {facility}
          </span>
        </span>
        <p className="text-cream text-[16px] italic leading-[1.4] font-serif line-clamp-2">
          {narrative}
        </p>
      </div>

      <div className="flex items-center gap-4 px-5 py-3 flex-shrink-0 max-w-[34%]">
        <div>
          <span className="bp-label text-copper text-[10px] block mb-1.5">
            OBJECTIVE
          </span>
          <p className="font-mono text-cream text-[13px] uppercase tracking-wide leading-snug">
            {objective}
          </p>
          {secondaryObjective !== undefined && (
            <p className="font-mono text-cream/70 text-[11px] uppercase tracking-wide leading-snug mt-0.5">
              {secondaryObjective}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
