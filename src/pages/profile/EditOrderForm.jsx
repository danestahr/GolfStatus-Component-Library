import GSActionBar from '../../gs-lib/components/gs-action-bar'
import GSFormSection from '../../gs-lib/components/gs-form-section'
import GSinput from '../../gs-lib/components/gs-input'
import GSToggle from '../../gs-lib/components/gs-toggle'

const textField = (label, key, draft, onChange, extra = {}) => ({
  label,
  isEditable: true,
  customView: true,
  ...extra,
  value: <GSinput placeholder={label} textValue={draft[key]} onChange={e => onChange({ [key]: e.target.value })} />,
})

// The Edit Order screen (Figma "Edit Order"): the order's contact details.
// Fully controlled — the page that owns the profile's single side panel holds
// the draft and the Save / Cancel buttons.
// Draft: { companyName, firstName, lastName, email, phone, textUpdates }.
export default function EditOrderForm({ draft, onChange }) {
  return (
    <div>
      <GSActionBar type="form-header H3" header="Edit Order" />

      <GSFormSection
        title="Contact Details"
        type="vertical xx-large-gap"
        fields={[
          textField('Company Name', 'companyName', draft, onChange, { hintText: 'Optional' }),
          textField('First Name', 'firstName', draft, onChange, { required: true }),
          textField('Last Name', 'lastName', draft, onChange, { required: true }),
          textField('Email Address', 'email', draft, onChange, { required: true }),
          textField('Phone Number', 'phone', draft, onChange, { required: true }),
          {
            label: 'Text updates',
            description: 'Get tournament updates by text message.',
            isEditable: true,
            customView: true,
            value: (
              <GSToggle
                value={draft.textUpdates}
                onClick={() => onChange({ textUpdates: !draft.textUpdates })}
                trueDescription="On"
                falseDescription="Off"
              />
            ),
          },
        ]}
      />
    </div>
  )
}
