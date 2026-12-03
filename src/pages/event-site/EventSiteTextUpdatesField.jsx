import GSToggle from '../../gs-lib/components/gs-toggle'
import { eventSite } from '../../data/mockEventSite.js'

// "Stay in the loop" text-message opt-in that sits right after a Phone Number
// input in the slide-out forms (Figma cl_forms, On/Off variants). Off by
// default; turning it on reveals the consent confirmation.
export default function EventSiteTextUpdatesField({ value, onChange, disabled, tournamentName = eventSite.tournamentName, orgName = eventSite.orgName }) {
  return (
    <div className="es-slide-out-field es-text-updates">
      <label>Stay in the loop</label>
      <span className="hint">Get text reminders and updates about {tournamentName}.</span>
      <GSToggle
        label={null}
        disabled={disabled}
        trueColor="var(--es-el-toggle-on-track, var(--gs-color-primary))"
        falseColor="var(--es-el-toggle-off-track, var(--gs-color-outline))"
        value={!!value}
        trueDescription="Yes"
        falseDescription="No"
        onClick={() => onChange(!value)}
      />
      {value && (
        <span className="hint es-text-updates-consent">
          I confirm that this is my number or I have the owner's permission to sign it up for text messages about {tournamentName} from {orgName} (through GolfStatus).
        </span>
      )}
    </div>
  )
}
