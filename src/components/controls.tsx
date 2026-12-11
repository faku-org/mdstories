import { Ban, Search } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { ICON_IDS, ICONS } from '../icons'
import { Icon } from './Icon'
import { IconBrowser } from './IconBrowser'

export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 border-b border-border pb-5 last:border-0">
      <h3 className="text-xs font-semibold tracking-wide text-muted uppercase">{title}</h3>
      {children}
    </section>
  )
}

export function Slider(props: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  digits?: number
  onChange: (v: number) => void
}) {
  const id = useId()
  const { label, value, min, max, step = 1, unit = '', digits = 0, onChange } = props
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between text-sm">
        <label htmlFor={id}>{label}</label>
        <span className="font-mono text-xs text-muted tabular-nums">
          {value.toFixed(digits)}
          {unit}
        </span>
      </div>
      <input id={id} type="range" className="w-full" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  )
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  const id = useId()
  return (
    <div className="flex items-start justify-between gap-3">
      <label htmlFor={id} className="text-sm">
        {label}
        {hint && <span className="mt-0.5 block text-xs text-muted">{hint}</span>}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-5 w-9 flex-none rounded-full transition-colors max-md:h-7 max-md:w-12 ${checked ? 'bg-accent' : 'bg-text/15'}`}
      >
        {/* Track 36 - knob 16 - 2 x 2px inset = 16px of travel (translate-x-4). Phones: track 48, knob 24, 20px of travel. */}
        <span
          className={`absolute top-0.5 left-0.5 size-4 rounded-full transition-transform max-md:size-6 ${checked ? 'translate-x-4 bg-on-accent max-md:translate-x-5' : 'translate-x-0 bg-text'}`}
        />
      </button>
    </div>
  )
}

export function Segmented<T extends string>(props: {
  label: string
  value: T
  options: { value: T; label: string; icon?: ReactNode }[]
  onChange: (v: T) => void
}) {
  return (
    <div className="space-y-1">
      <span className="text-sm">{props.label}</span>
      <div role="radiogroup" aria-label={props.label} className="flex rounded-control bg-text/[0.06] p-0.5">
        {props.options.map((o) => {
          const on = o.value === props.value
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              title={o.label}
              onClick={() => props.onChange(o.value)}
              className={`flex h-8 flex-1 items-center justify-center gap-1.5 rounded-control text-xs max-md:h-11 max-md:text-sm transition-colors ${
                on ? 'bg-surface-2 text-text' : 'text-muted hover:text-text'
              }`}
            >
              {o.icon ?? o.label}
              {o.icon && <span className="sr-only">{o.label}</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function Select(props: { label: string; value: string; options: { value: string; label: string; group?: string }[]; onChange: (v: string) => void }) {
  const id = useId()
  const groups = [...new Set(props.options.map((o) => o.group ?? ''))]
  const opt = (o: { value: string; label: string }) => (
    <option key={o.value} value={o.value}>
      {o.label}
    </option>
  )
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-sm">
        {props.label}
      </label>
      <select
        id={id}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        className="h-9 w-full rounded-control border border-border bg-surface-2 px-2 text-sm max-md:h-11 max-md:text-base"
      >
        {groups.map((g) =>
          g ? (
            <optgroup key={g} label={g}>
              {props.options.filter((o) => o.group === g).map(opt)}
            </optgroup>
          ) : (
            props.options.filter((o) => !o.group).map(opt)
          ),
        )}
      </select>
    </div>
  )
}

export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const id = useId()
  return (
    <div className="flex items-center gap-2">
      <input
        id={id}
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="size-8 flex-none cursor-pointer rounded-control max-md:size-11 border border-border bg-transparent p-0.5"
      />
      <label htmlFor={id} className="min-w-0 flex-1 truncate text-sm">
        {label}
      </label>
      <input
        aria-label={`${label} (hex)`}
        value={value}
        onChange={(e) => /^#[0-9a-f]{6}$/i.test(e.target.value) && onChange(e.target.value)}
        className="w-20 rounded-control border border-border bg-surface-2 px-1.5 py-1 font-mono text-xs uppercase max-md:h-11 max-md:w-24 max-md:text-base"
        maxLength={7}
      />
    </div>
  )
}

export function TextField(props: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  const id = useId()
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-sm">
        {props.label}
      </label>
      <input
        id={id}
        value={props.value}
        placeholder={props.placeholder}
        onChange={(e) => props.onChange(e.target.value)}
        className="h-9 w-full rounded-control border border-border bg-surface-2 px-2.5 text-sm placeholder:text-muted/60 max-md:h-11 max-md:text-base"
      />
    </div>
  )
}

/** Icon grid of quick picks plus a searchable browser (any Lucide icon, brand logos). `extra` adds non-icon choices (dot, dash) at the start. */
export function IconPicker(props: {
  label: string
  value: string | null
  onChange: (v: string | null) => void
  allowNone?: boolean
  extra?: { value: string; label: string; node: ReactNode }[]
}) {
  const [browsing, setBrowsing] = useState(false)
  const custom = props.value && !ICONS[props.value] && !props.extra?.some((x) => x.value === props.value) ? props.value : null
  const cell = (on: boolean) =>
    `flex size-9 items-center justify-center rounded-control transition-colors max-md:size-11 ${on ? 'bg-accent text-on-accent' : 'bg-text/[0.06] text-text hover:bg-text/[0.12]'}`
  return (
    <div className="space-y-1.5">
      <span className="text-sm">{props.label}</span>
      <div role="radiogroup" aria-label={props.label} className="grid grid-cols-8 gap-1 max-md:grid-cols-6">
        {props.allowNone && (
          <button
            type="button"
            role="radio"
            aria-checked={props.value === null}
            title="Ninguno"
            className={cell(props.value === null)}
            onClick={() => props.onChange(null)}
          >
            <Ban className="size-4" />
            <span className="sr-only">Ninguno</span>
          </button>
        )}
        {props.extra?.map((x) => (
          <button
            key={x.value}
            type="button"
            role="radio"
            aria-checked={props.value === x.value}
            title={x.label}
            className={cell(props.value === x.value)}
            onClick={() => props.onChange(x.value)}
          >
            {x.node}
            <span className="sr-only">{x.label}</span>
          </button>
        ))}
        {custom && (
          <button type="button" role="radio" aria-checked title={custom} className={cell(true)} onClick={() => setBrowsing(true)}>
            <Icon id={custom} className="size-4" />
            <span className="sr-only">{custom}</span>
          </button>
        )}
        {ICON_IDS.map((id) => {
          const Icon = ICONS[id]
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={props.value === id}
              title={id}
              className={cell(props.value === id)}
              onClick={() => props.onChange(id)}
            >
              <Icon className="size-4" />
              <span className="sr-only">{id}</span>
            </button>
          )
        })}
      </div>
      <Button className="w-full" onClick={() => setBrowsing(true)}>
        <Search className="size-4" /> Buscar más íconos y marcas
      </Button>
      <IconBrowser
        open={browsing}
        value={props.value}
        onClose={() => setBrowsing(false)}
        onPick={(id) => {
          props.onChange(id)
          setBrowsing(false)
        }}
      />
    </div>
  )
}

export function Button({
  children,
  variant = 'ghost',
  className = '',
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'danger' }) {
  const v =
    variant === 'primary'
      ? 'bg-accent text-on-accent hover:brightness-110'
      : variant === 'danger'
        ? 'text-danger hover:bg-danger/10'
        : 'bg-text/[0.06] text-text hover:bg-text/[0.12]'
  return (
    <button
      type="button"
      className={`inline-flex h-9 items-center justify-center gap-2 rounded-control px-3 text-sm max-md:h-11 font-medium transition disabled:opacity-50 motion-safe:active:scale-[0.98] ${v} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}
