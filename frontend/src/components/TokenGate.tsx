import { useState } from 'react'
import { LogoIcon } from './Icons'

interface Props {
  error: string | null
  onSubmit: (token: string) => void
}

export function TokenGate({ error, onSubmit }: Props) {
  const [value, setValue] = useState('')
  const token = value.trim()

  return (
    <main className="gate">
      <form
        className="gate__card"
        onSubmit={(event) => {
          event.preventDefault()
          if (token) onSubmit(token)
        }}
      >
        <span className="logo logo--lg">
          <LogoIcon />
        </span>
        <h1 className="gate__title">Reach</h1>
        <p className="gate__lead">Les activités autour de toi, même hors ligne.</p>

        <label className="field">
          <span className="field__label">Token d'accès</span>
          <input
            className="field__input"
            type="password"
            autoComplete="current-password"
            autoFocus
            value={value}
            onChange={(event) => setValue(event.target.value)}
            aria-invalid={error ? true : undefined}
          />
        </label>
        {error && <p className="gate__error">{error}</p>}

        <button className="btn btn--primary" type="submit" disabled={!token}>
          Déverrouiller
        </button>
        <p className="gate__hint">Le token reste uniquement sur cet appareil.</p>
      </form>
    </main>
  )
}
