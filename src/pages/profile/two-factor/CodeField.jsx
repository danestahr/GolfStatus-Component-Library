import { useEffect, useRef } from 'react'
import { faCircleXmark } from '@fortawesome/free-solid-svg-icons'
import GSFormSection from '../../../gs-lib/components/gs-form-section'

// One code input. `clearable` marks it required and adds a clear button. `attempt` counts failed tries: each one remounts the field so
// GSField shows the error straight away, then focus returns to the input.
export default function CodeField({ label, value, onChange, onSubmit, error, attempt, clearable, placeholder }) {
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
            placeholder: label,
            rightIcon: value ? faCircleXmark : undefined,
            rightIconClick: () => {
              onChange('')
              ref.current?.querySelector('input')?.focus()
            },
            rightButtonProps: value ? { isFocusable: true } : undefined,
          }),
          type: 'text',
          inputMode: 'numeric',
          autoComplete: 'one-time-code',
          // Digits only, so a pasted "123 456" works
          onChange: e => onChange(e.target.value.replace(/\D/g, '').slice(0, 6)),
          onSubmit,
          showInitialError: attempt > 0,
          validation: { isValid: () => !error, invalidLabel: error },
        }]}
      />
    </div>
  )
}
