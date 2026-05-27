import { TopBar } from '../components/shell/TopBar'
import { BriefingStrip } from '../components/shell/BriefingStrip'
import { EducationRail } from '../components/shell/EducationRail'
import { ControlsSidebar } from '../components/shell/ControlsSidebar'
import { StatusLine } from '../components/shell/StatusLine'
import { HealthBar } from '../components/shell/HealthBar'
import { CampaignStrip } from '../components/shell/CampaignStrip'
import { GameCanvas } from '../components/canvas/GameCanvas'
import { CanvasErrorBoundary } from '../components/canvas/CanvasErrorBoundary'

/**
 * Phase 1 scaffold. The layout matches v0-source proportions (see
 * docs/v0-audit.md). Content is placeholder; the real scenario, readings,
 * health, and status flow in once the game-layer-architect skill formalizes
 * the store shape and the compute function lands.
 */
export function BoilerGame() {
  return (
    <div className="bp-grid-bg h-screen flex flex-col overflow-hidden">
      <TopBar currentLevel={1} score={0} elapsedSeconds={0} />

      <BriefingStrip
        facility="Phase 1 scaffold, no facility loaded yet"
        narrative="Move the demo slider in the controls panel. The Pixi canvas circle responds because both layers read the same Zustand store. React shell, Pixi rendering, store bridge: all wired."
        objective="Verify the three-layer architecture"
        secondaryObjective="No real boiler chemistry yet"
      />

      <div className="flex-1 flex min-h-0">
        <EducationRail chapter="Ch. 13" section="Phase 1 scaffold" />

        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 min-h-0 overflow-hidden p-3">
            <CanvasErrorBoundary>
              <GameCanvas />
            </CanvasErrorBoundary>
          </div>

          <StatusLine
            boilerState="normal"
            chemistryState="normal"
            tripRisk="low"
            shiftMinutesRemaining={47}
          />

          <HealthBar value={100} />
        </div>

        <ControlsSidebar />
      </div>

      <CampaignStrip currentLevel={1} />
    </div>
  )
}
