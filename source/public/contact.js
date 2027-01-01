// Public website intake. Never put a server key in this file.
window.submitStrengthVerify = async (event, report, translate) => {
  event.preventDefault()
  const form = event.currentTarget
  if (form.dataset.busy) return
  const fields = new FormData(form)
  const payload = Object.fromEntries(fields)
  payload.consent = fields.has('consent')
  if (!payload.consent || payload.website) return
  const button = form.querySelector('button.btn')
  form.dataset.busy = '1'
  button.disabled = true
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 12000)
  try {
    report(translate('Sending…','Wird gesendet…'))
    const response = await fetch('https://paejtdnsfthuhwwzwcbf.supabase.co/rest/v1/rpc/sv_submit_web_enquiry', {
      method:'POST', credentials:'omit', cache:'no-store', redirect:'error',
      headers:{'Content-Type':'application/json', apikey:'sb_publishable_em1dzcOT4CLZ7bFQXTUv8A_co77CFaR'},
      body:JSON.stringify({payload}), signal:controller.signal
    })
    if (!response.ok) throw new Error('Unavailable')
    const result = await response.json()
    if (result === 'received') {
      form.reset()
      report(translate('Enquiry received. Thank you.','Anfrage eingegangen. Vielen Dank.'))
    } else if (result === 'limited') {
      report(translate('Too many requests. Please try again later.','Zu viele Anfragen. Bitte später erneut versuchen.'))
    } else if (result === 'invalid') {
      report(translate('Please check your entries and consent.','Bitte Angaben und Einwilligung prüfen.'))
    } else throw new Error('Unexpected response')
  } catch {
    report(translate('Receipt unconfirmed. Please retry or use the email link.','Eingang unbestätigt. Bitte erneut versuchen oder per E-Mail schreiben.'))
  } finally {
    clearTimeout(timer)
    delete form.dataset.busy
    button.disabled = false
  }
}
