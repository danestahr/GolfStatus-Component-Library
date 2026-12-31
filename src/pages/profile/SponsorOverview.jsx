import { useId } from 'react'
import { faCheck, faFileLines, faPen } from '@fortawesome/free-solid-svg-icons'
import GSButton from '../../gs-lib/components/gs-button'
import FormResponsesSummary from './FormResponsesSummary'
import './SponsorOverview.scss'

// Sponsor Overview screen (Figma "Tournaments (Profile)" → sponsor page): the
// sponsor hero with its edit pen, then the holes it sponsors, round by
// round. Rendered inside the profile's single tournament side panel.
export default function SponsorOverview({ details, onEditSponsor, onSponsorForms, readOnly, formResponses }) {
  const { sponsor } = details
  const websiteUrl = /^https?:/.test(sponsor.website) ? sponsor.website : `https://${sponsor.website}`
  const idPrefix = useId()
  // Only rounds with a hole assigned show; with none, neither does the section.
  const assignedRounds = sponsor.holes.filter(round => round.courses.some(course => course.numbers.length > 0))

  return (
    <div className="spo">
      <div className="spo-hero">
        <div className="spo-hero-top">
          <div className="spo-hero-info">
            <div className="spo-image" role="img" aria-label="Sponsor logo">{sponsor.image && <img src={sponsor.image} alt="" />}</div>
            <div>
              <h2 className="spo-name">{sponsor.name}</h2>
              <div className="spo-muted">{sponsor.type}</div>
            </div>
          </div>
          <div className="spo-hero-actions">
            <GSButton title="Form Responses" ariaLabel="Form Responses" buttonIcon={faFileLines} type="light-grey" isFocusable onClick={onSponsorForms} />
            {!readOnly && <GSButton buttonIcon={faPen} type="light-grey icon" isFocusable onClick={onEditSponsor} />}
          </div>
        </div>
        <hr className="spo-divider" />
        <div className="spo-contact">
          <div>
            <div className="spo-bold">{sponsor.contactName}</div>
            <div className="spo-muted">{sponsor.contactEmail}</div>
            <div className="spo-muted">{sponsor.contactPhone}</div>
          </div>
          <a className="spo-muted spo-website-link" href={websiteUrl} target="_blank" rel="noopener noreferrer">
            {sponsor.website}
            <span className="spo-visually-hidden"> (opens in a new tab)</span>
          </a>
        </div>
        <p className="spo-muted">{sponsor.message}</p>
      </div>

      {assignedRounds.length > 0 && <section className="spo-section">
        <h3 className="spo-section-title">Sponsored Holes</h3>
        {assignedRounds.map(round => (
          <div key={round.round} className="spo-tile">
            <div className="spo-tile-header">
              <div>
                <h4 className="spo-round-name">{round.round}</h4>
                <div className="spo-muted">{round.dates}</div>
              </div>
              {/* The In-App Sponsor Image (4:1) shown on this round's holes in the app. */}
              <div className="spo-app-image" role="img" aria-label={`In-app sponsor image for ${round.round}`}>{sponsor.appImage && <img src={sponsor.appImage} alt="" />}</div>
            </div>
            <div className="spo-courses">
              {round.courses.map((course, i) => {
                const labelId = `${idPrefix}-${round.round}-${i}`.replace(/\s/g, '')
                return (
                  <div key={i} className="spo-course" role="group" aria-labelledby={labelId}>
                    <div id={labelId} className="spo-course-name">{course.name}</div>
                    {/* All nine holes: assigned ones are filled with a check, the rest disabled. */}
                    <ul className="spo-holes">
                      {Array.from({ length: 9 }, (_, k) => k + 1).map(n => {
                        const assigned = course.numbers.includes(n)
                        return (
                          <li key={n} className="spo-hole">
                            <span className="spo-visually-hidden">{assigned ? 'Assigned hole ' : 'Hole '}</span>
                            <GSButton
                              title={String(n)}
                              type={assigned ? 'black' : 'light-grey'}
                              buttonIcon={assigned ? faCheck : undefined}
                              size="secondary"
                              isPill
                              isDisabled={!assigned}
                              onClick={() => {}}
                            />
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </section>}

      <FormResponsesSummary className="spo-section" titleClassName="spo-section-title" responses={formResponses} onView={onSponsorForms} />
    </div>
  )
}
