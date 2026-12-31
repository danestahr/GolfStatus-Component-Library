import { useEffect, useRef } from 'react'
import { faCircleXmark } from '@fortawesome/free-solid-svg-icons'
import GSFormSection from '../../../gs-lib/components/gs-form-section'
import { formatAppCode, formatRecoveryCode } from '../../../data/twoFactorService'

// One code input. `clearable` marks it required and adds a clear button. `attempt` counts failed tries: each one remounts the field so
// GSField shows the error straight away, then focus returns to the input.
export default function CodeField({ label, value, onChange, onSubmit, error, attempt, clearable, placeholder, recovery, switchTo }) {
  const ref = useRef(null)
  useEffect(() => {
    if (attempt) ref.current?.querySelector('input')?.focus()
  }, [attempt])

  return (
    <div className="tfa-field" ref={ref}>
      <GSFormSection
        key={attempt}
        type="vertical"
        fields={[{
          label,
          placeholder,
          value,
          isEditable: true,
          ...(clearable && {
            required: true,
            placeholder: placeholder ?? label,
            rightIcon: value ? faCircleXmark : undefined,
            rightIconClick: () => {
              onChange('')
              ref.current?.querySelector('input')?.focus()
            },
            rightButtonProps: value ? { isFocusable: true } : undefined,
          }),
          // A button in the input that changes which kind of code it takes:
          // { label, onClick, isDisabled }. It takes the clear button's place.
          ...(switchTo && {
            rightIcon: undefined,
            rightIconClick: undefined,
            rightButtonProps: { title: switchTo.label, type: 'light-grey', size: 'secondary', isFocusable: true, isDisabled: switchTo.isDisabled, onClick: switchTo.onClick },
          }),
          type: 'text',
          ...(recovery ? { autoComplete: 'off' } : { inputMode: 'numeric', autoComplete: 'one-time-code' }),
          onChange: e => onChange((recovery ? formatRecoveryCode : formatAppCode)(e.target.value)),
          onSubmit,
          showInitialError: attempt > 0,
          validation: { isValid: () => !error, invalidLabel: error },
        }]}
      />
    </div>
  )
}
