const previousRequests = new WeakMap()
async function deliver(payload) {
  for (let attempt=0; attempt<3; attempt++) {
    const controller = new AbortController()
    const timer = setTimeout(()=>controller.abort(), 8000)
    try {
      const response = await fetch('https://paejtdnsfthuhwwzwcbf.supabase.co/rest/v1/rpc/sv_submit_web_enquiry', {
      method:'POST', credentials:'omit', cache:'no-store', redirect:'error',
      headers:{'Content-Type':'application/json', apikey:'sb_publishable_em1dzcOT4CLZ7bFQXTUv8A_co77CFaR'},
      body:JSON.stringify({payload}), signal:controller.signal
    })
      if(response.ok) return await response.json()
      if(![408,500,502,503,504].includes(response.status)) return null
    } catch (error) {
      if(attempt===2) throw error
    } finally { clearTimeout(timer) }
    if(attempt<2) await new Promise(done=>setTimeout(done, 500*2**attempt + Math.random()*200))
  }
  return null
}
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
  try {
    const fingerprint = JSON.stringify(payload)
    const previous = previousRequests.get(form)
    payload.request_id = previous?.fingerprint===fingerprint ? previous.id : crypto.randomUUID()
    previousRequests.set(form,{fingerprint,id:payload.request_id})
    report(translate('Sending…','Wird gesendet…'))
    const result = await deliver(payload)
    if (result === 'received') {
      previousRequests.delete(form)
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
    delete form.dataset.busy
    button.disabled = false
  }
}
