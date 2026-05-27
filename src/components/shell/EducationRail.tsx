import { SLIDER_CONTENT } from '../../content/boiler/education'

/**
 * Phase 1 wiring. Reads the verbatim port of v0-source content from
 * src/content/boiler/education.ts and renders one slider entry
 * (sulfiteFeed) as the default panel so we can see real Connor-voice
 * content on screen. Hover, click, and long-press dispatch wire in a later
 * phase once the EducationContext flows through the store.
 */

interface EducationRailProps {
  chapter: string
  section: string
}

const DEFAULT_SLIDER_ID = 'sulfiteFeed'

export function EducationRail({ chapter, section }: EducationRailProps) {
  const entry = SLIDER_CONTENT[DEFAULT_SLIDER_ID]

  return (
    <div className="w-[18%] min-w-[220px] max-w-[280px] border-r border-dim flex flex-col bg-navy/30">
      <div className="border-b border-dim p-3">
        <span className="bp-label text-copper text-[11px] tracking-wider">
          REFERENCE
        </span>
      </div>

      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {entry ? (
          <>
            <h3 className="bp-label text-steel text-[11px] tracking-wider">
              {entry.title}
            </h3>
            {entry.formula !== undefined && (
              <div className="border border-dim p-3 bg-navy/50">
                <code className="bp-label text-cream text-[12px] leading-relaxed">
                  {entry.formula}
                </code>
              </div>
            )}
            <p className="text-cream text-[16px] leading-[1.5] font-serif italic">
              {entry.explanation}
            </p>
            <div className="border-t border-dim pt-3">
              <span className="bp-label text-copper text-[11px] tracking-wider">
                {entry.chapter}
              </span>
            </div>
          </>
        ) : (
          <p className="text-cream/70 text-[14px] font-serif">
            No content entry found for {DEFAULT_SLIDER_ID}.
          </p>
        )}
      </div>

      <div className="border-t border-dim p-3 flex items-center gap-2">
        <svg
          width="12"
          height="14"
          viewBox="0 0 12 14"
          fill="none"
          className="flex-shrink-0"
        >
          <path
            d="M0 0h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H0V0z"
            fill="none"
            stroke="#C87533"
            strokeWidth="1"
          />
          <line x1="3" y1="3" x2="9" y2="3" stroke="#C87533" strokeWidth="1" />
          <line x1="3" y1="6" x2="9" y2="6" stroke="#C87533" strokeWidth="1" />
          <line x1="3" y1="9" x2="7" y2="9" stroke="#C87533" strokeWidth="1" />
        </svg>
        <div>
          <span className="bp-label text-copper text-[10px]">{chapter}</span>
          <span className="bp-label text-dim text-[10px] ml-1">
            / {section}
          </span>
        </div>
      </div>
    </div>
  )
}
