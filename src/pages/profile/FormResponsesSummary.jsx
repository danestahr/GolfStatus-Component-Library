import { faArrowRight, faFileCircleCheck, faFileCircleExclamation } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import GSButton from '../../gs-lib/components/gs-button'
import { isAnswerMissing } from '../../components/orders/orderUtils.js'
import './FormResponsesSummary.scss'

// One row per form: its name, its questions, and whether every answer to it
// has been filled in.
function summarizeForms(responses) {
  const forms = []
  responses.forEach(entry => {
    let form = forms.find(f => f.name === entry.formName)
    if (!form) {
      form = { name: entry.formName, questions: [], complete: true }
      forms.push(form)
    }
    if (!form.questions.includes(entry.question)) form.questions.push(entry.question)
    if (entry.answers.some(isAnswerMissing)) form.complete = false
  })
  return forms
}

// The Form Responses overview on the order, team and sponsor screens. Renders
// nothing without responses. `className` / `titleClassName` take the host
// screen's section styles.
export default function FormResponsesSummary({ responses = [], onView, className, titleClassName }) {
  const forms = summarizeForms(responses)
  if (forms.length === 0) return null

  return (
    <section className={className}>
      <div className="frs-header">
        <h3 className={titleClassName}>Form Responses</h3>
        <div className="frs-view">
          <GSButton title="View Responses" type="light-grey" rightIcon={faArrowRight} isFocusable onClick={onView} />
        </div>
      </div>
      <div className="frs-forms">
        {forms.map(form => (
          <div key={form.name} className="frs-form">
            <FontAwesomeIcon className={`frs-icon${form.complete ? ' is-complete' : ''}`} icon={form.complete ? faFileCircleCheck : faFileCircleExclamation} />
            <div className="frs-divider" />
            <div>
              <div className="frs-name">{form.name}</div>
              {form.questions.map(q => <div key={q} className="frs-question">{q}</div>)}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
