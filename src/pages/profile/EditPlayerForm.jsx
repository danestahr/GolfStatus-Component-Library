import GSActionBar from '../../gs-lib/components/gs-action-bar'
import GSFormSection from '../../gs-lib/components/gs-form-section'
import GSinput from '../../gs-lib/components/gs-input'
import GSToggle from '../../gs-lib/components/gs-toggle'
import './EditPlayerForm.scss'

// The Add Player / Edit Player screen (Figma "Composite - Create" / "Composite
// - Edit"): the same form either way, only the header and the panel's
// buttons differ (Remove Player exists only when editing). Fully controlled —
// the page that owns the profile's single side panel holds the draft.
// Draft: { firstName, lastName, email, phone, textUpdates, mainContact, ghin, notes }.
export default function EditPlayerForm({ draft, onChange, isNew }) {
  return (
    <div>
      <GSActionBar
        type="form-header H3 epf-header"
        header={isNew ? 'Add Player' : 'Edit Player'}
        pageActions={[{
          actionType: 'toggle',
          pageActionProps: {
            label: 'Main Contact?',
            value: draft.mainContact,
            onClick: () => onChange({ mainContact: !draft.mainContact }),
            trueDescription: 'Yes',
            falseDescription: 'No',
            rowReverse: true,
          },
        }]}
      />

      <GSFormSection
        type="vertical xx-large-gap"
        fields={[
          {
            label: 'First Name',
            required: true,
            isEditable: true,
            customView: true,
            value: <GSinput placeholder="First Name" textValue={draft.firstName} onChange={e => onChange({ firstName: e.target.value })} />,
          },
          {
            label: 'Last Name',
            required: true,
            isEditable: true,
            customView: true,
            value: <GSinput placeholder="Last Name" textValue={draft.lastName} onChange={e => onChange({ lastName: e.target.value })} />,
          },
          {
            label: 'Email Address',
            isEditable: true,
            customView: true,
            value: <GSinput placeholder="Email Address" textValue={draft.email} onChange={e => onChange({ email: e.target.value })} />,
          },
          {
            label: 'Phone Number',
            isEditable: true,
            customView: true,
            value: <GSinput placeholder="Phone Number" textValue={draft.phone} onChange={e => onChange({ phone: e.target.value })} />,
          },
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

      <GSFormSection
        title="Additional Information"
        type="vertical xx-large-gap"
        fields={[
          {
            label: 'GHIN Number',
            isEditable: true,
            customView: true,
            hintText: 'Enter GHIN number without dashes.',
            value: <GSinput placeholder="01234567" textValue={draft.ghin} onChange={e => onChange({ ghin: e.target.value })} />,
          },
          {
            label: 'Player Notes',
            isEditable: true,
            customView: true,
            value: <GSinput type="text-area" rows={8} placeholder="Player Notes" textValue={draft.notes} onChange={e => onChange({ notes: e.target.value })} />,
          },
        ]}
      />
    </div>
  )
}
