import { useState } from 'react'
import { CheckCircle2, Mail, MessageCircle, Send } from 'lucide-react'
import PageIntro from '../components/PageIntro'

export default function Contact() {
  const [draft, setDraft] = useState(null)

  function handleSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const subject = `SolarSmart enquiry: ${formData.get('topic')}`
    const body = [
      `Name: ${formData.get('name')}`,
      `Reply-to email: ${formData.get('email')}`,
      `Topic: ${formData.get('topic')}`,
      '',
      String(formData.get('message')),
    ].join('\n')
    setDraft(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`)
  }

  return (
    <>
      <PageIntro
        eyebrow="CONTACT US"
        title={<>Let's make your<br className="desktop-break" /> next step clearer.</>}
        description="Use this form to prepare an enquiry draft. No message is sent or saved by this static demo."
      />
      <section className="container contact-layout section-block section-top">
        <div className="contact-sidebar">
          <span className="eyebrow">WE'RE HERE TO HELP</span>
          <h2>Good questions are always welcome.</h2>
          <p>There is no backend or verified public support address connected to this demonstration site.</p>
          <div className="contact-detail"><span><Mail size={18} /></span><div><small>ENQUIRY DELIVERY</small><strong>Choose a recipient in your email app</strong></div></div>
          <div className="contact-detail"><span><MessageCircle size={18} /></span><div><small>WHAT HAPPENS</small><strong>Your browser prepares a draft only</strong></div></div>
        </div>
        <div className="contact-form-card">
          {draft ? (
            <div className="success-state" role="status">
              <CheckCircle2 size={40} />
              <span className="eyebrow">DRAFT PREPARED</span>
              <h2>Your message is ready to review.</h2>
              <p>Nothing has been sent. Your email application will open with the enquiry details; choose a trusted recipient before sending.</p>
              <a className="button" href={draft}><Send size={15} /> Open email draft</a>
              <button className="button button-outline" onClick={() => setDraft(null)} type="button">Edit enquiry</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="contact-form-heading"><span className="eyebrow">SEND AN ENQUIRY</span><h2>How can we help?</h2><p>All fields are required. The form does not transmit or store your details.</p></div>
              <div className="form-two-col">
                <label className="field-label" htmlFor="name">Your name<input autoComplete="name" id="name" maxLength="100" name="name" placeholder="Your name" required /></label>
                <label className="field-label" htmlFor="email">Email address<input autoComplete="email" id="email" maxLength="254" name="email" placeholder="you@example.com" required type="email" /></label>
              </div>
              <label className="field-label" htmlFor="topic">What can we help with?
                <select id="topic" name="topic"><option>Solar calculator</option><option>Solar awareness</option><option>Government schemes</option><option>Solar services</option><option>Other question</option></select>
              </label>
              <label className="field-label" htmlFor="message">Your message<textarea id="message" maxLength="3000" name="message" placeholder="Tell us a little more..." required rows="5" /></label>
              <button className="button" type="submit">Prepare email draft <Send size={15} /></button>
              <p className="form-footnote">We do not store this information. Review the recipient and contents in your email app before sending.</p>
            </form>
          )}
        </div>
      </section>
    </>
  )
}
