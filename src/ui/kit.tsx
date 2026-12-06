import { useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react'
import s from './ui.module.css'
import { useToast } from './toast'

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ')

export function Button({
  variant,
  block,
  className,
  ...p
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'accent' | 'danger' | 'ghost'; block?: boolean }) {
  return <button type="button" {...p} className={cx(s.btn, variant && s[variant], block && s.block, className)} />
}

export function Chip({ tone, children }: { tone?: 'ok' | 'warn'; children: ReactNode }) {
  return <span className={cx(s.chip, tone === 'ok' && s.chipOk, tone === 'warn' && s.chipWarn)}>{children}</span>
}

export function Field({
  label,
  error,
  hint,
  textarea,
  ...p
}: { label: string; error?: string; hint?: string; textarea?: boolean } & InputHTMLAttributes<HTMLInputElement> &
  Record<string, unknown>) {
  const id = useId()
  const props = { id, ...p, 'aria-invalid': !!error, className: cx(s.input, !!error && s.invalid) }
  return (
    <div className={s.field}>
      <label htmlFor={id} className={s.label}>
        {label}
      </label>
      {textarea ? <textarea {...(props as object)} /> : <input {...props} />}
      {error ? (
        <span className={s.error} role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className={s.hint}>{hint}</span>
      ) : null}
    </div>
  )
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className={s.backdrop} onClick={onClose}>
      <div className={s.sheet} role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className={cx(s.row, s.between)}>
          <h2 style={{ fontSize: 22, fontWeight: 800 }}>{title}</h2>
          <button className={s.icon} aria-label="Zamknij" onClick={onClose}>
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Confirm({
  title,
  text,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  title: string
  text: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <Sheet title={title} onClose={onCancel}>
      <p style={{ margin: 0 }}>{text}</p>
      <Button variant="danger" block onClick={onConfirm}>
        {confirmLabel}
      </Button>
      <Button block onClick={onCancel}>
        Anuluj
      </Button>
    </Sheet>
  )
}

export function Toast() {
  const m = useToast()
  return m ? (
    <div className={s.toast} role="status">
      {m}
    </div>
  ) : null
}

export function Spinner() {
  return <p className={s.muted}>Ładuję…</p>
}
export { s as ui, cx }
