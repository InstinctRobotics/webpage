'use client'

import { useEffect, useRef, useState } from 'react'
import emailjs from '@emailjs/browser'
import type { Dict } from '@/content/it'
import { site } from '@/content/site'

// La barra a tre celle del contatto. Invia con EmailJS (stessi parametri del
// sito precedente); se le variabili mancano apre il programma di posta, così
// un messaggio non sembra mai partito quando non lo è. Senza JavaScript il
// modulo apre comunque il programma di posta (action mailto).

type Status = 'idle' | 'sending' | 'success' | 'error' | 'mailto'

export default function ContactForm({ t, privacyHref, messageLabel, submitLabel }: { t: Dict['contact']; privacyHref: string; messageLabel?: string; submitLabel?: string }) {
  const form = useRef<HTMLFormElement>(null)
  const emailField = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<Status>('idle')

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get('email')
    if (initial && emailField.current && !emailField.current.value) emailField.current.value = initial
  }, [])

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (status === 'sending') return
    const data = new FormData(e.currentTarget)
    const email = String(data.get('email') ?? '')
    const message = String(data.get('message') ?? '')
    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY

    if (!serviceId || !templateId || !publicKey) {
      const body = `${message}\n\n${email}`
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(t.subject)}&body=${encodeURIComponent(body)}`
      setStatus('mailto')
      return
    }

    setStatus('sending')
    try {
      await emailjs.send(
        serviceId,
        templateId,
        { from_email: email, request_type: 'demo', message, to_name: 'Instinct Robotics Team' },
        publicKey,
      )
      setStatus('success')
      form.current?.reset()
    } catch {
      setStatus('error')
    }
  }

  return (
    <form ref={form} onSubmit={onSubmit} action={`mailto:${site.email}`} method="post" encType="text/plain">
      <div className="form">
        <label className="field">
          <span className="cell-label">{t.email}</span>
          <input className="cell" ref={emailField} type="email" name="email" autoComplete="email" required />
        </label>
        <label className="field">
          <span className="cell-label">{messageLabel ?? t.message}</span>
          <input className="cell" type="text" name="message" />
        </label>
        <button className="cell cell--submit" type="submit" aria-disabled={status === 'sending' || undefined}>
          {submitLabel ?? t.submit}
        </button>
      </div>
      <div className="form-small">
        <p>
          {t.small}{' '}
          <a className="link" href={privacyHref}>
            {t.privacy}
          </a>
        </p>
        <p>
          {t.direct}{' '}
          <a className="link" href={`mailto:${site.email}`}>
            {site.email}
          </a>
        </p>
        <p className="form-status" role="status">
          {status === 'sending' && t.sending}
          {status === 'success' && t.success}
          {status === 'mailto' && t.mailto}
          {status === 'error' && t.error}
        </p>
      </div>
    </form>
  )
}
