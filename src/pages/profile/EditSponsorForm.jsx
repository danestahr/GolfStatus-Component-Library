import GSActionBar from '../../gs-lib/components/gs-action-bar'
import GSFormSection from '../../gs-lib/components/gs-form-section'
import GSinput from '../../gs-lib/components/gs-input'
import GSToggle from '../../gs-lib/components/gs-toggle'
import ImageUpload from '../../components/file-upload/ImageUpload.jsx'

const IN_APP_IMAGE_HINT = 'Tap or drag a file to upload. The image ratio is 4:1. Accepted file types are .JPG, .PNG, .GIF'

const textField = (label, key, draft, onChange, extra = {}) => ({
  label,
  isEditable: true,
  customView: true,
  ...extra,
  value: <GSinput placeholder={label} textValue={draft[key]} onChange={e => onChange({ [key]: e.target.value })} />,
})

// The Edit Sponsor screen (Figma "Edit", sponsor): the only sponsor form —
// there's no add or remove. Fully controlled; the page that owns the
// profile's single side panel holds the draft and the Save / Cancel buttons.
// Uploaded images live in the draft only (a File can't be saved to the store).
export default function EditSponsorForm({ draft, onChange }) {
  return (
    <div>
      <GSActionBar type="form-header H2" header="Edit Sponsor" />

      <GSFormSection
        title="Sponsor Information"
        type="vertical xx-large-gap"
        fields={[
          textField('Sponsor Name', 'name', draft, onChange, { required: true }),
          textField('Sponsor Website', 'website', draft, onChange, { hintText: 'e.g. www.sponsorwebsite.com' }),
          {
            label: 'In-App Sponsor Message',
            isEditable: true,
            customView: true,
            hintText: 'This message will be shown in the sponsor details section of GolfStatus app.',
            value: <GSinput type="text-area" rows={4} placeholder="In-App Sponsor Message" textValue={draft.message} onChange={e => onChange({ message: e.target.value })} />,
          },
        ]}
      />

      <GSFormSection
        title="Sponsor Images"
        type="vertical xx-large-gap"
        fields={[
          {
            label: 'Sponsor Image',
            required: true,
            isEditable: true,
            customView: true,
            value: <ImageUpload image={draft.image} onChange={image => onChange({ image })} />,
          },
          {
            label: 'In-App Sponsor Image',
            required: true,
            isEditable: true,
            customView: true,
            value: <ImageUpload image={draft.appImage} onChange={appImage => onChange({ appImage })} enforceRatio={false} hint={IN_APP_IMAGE_HINT} />,
          },
        ]}
      />

      <GSFormSection
        title="Sponsor Contact"
        type="vertical xx-large-gap"
        fields={[
          textField('Full Name', 'contactName', draft, onChange, { required: true }),
          textField('Email Address', 'contactEmail', draft, onChange, { required: true }),
          textField('Phone Number', 'contactPhone', draft, onChange),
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
