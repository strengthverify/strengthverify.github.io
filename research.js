const german = new URLSearchParams(location.search).get('lang') === 'de'
const byId = id => document.getElementById(id)
if (german) {
  document.documentElement.lang = 'de'
  document.title = 'Forschung & Validierung | StrengthVerify'
  document.querySelectorAll('[data-de]').forEach(node => {
    node.textContent = node.dataset.de
  })
  Object.assign(byId('language'), {lang:'en', href:'?lang=en', textContent:'English'})
}
const format = new Intl.NumberFormat(document.documentElement.lang, {minimumFractionDigits:1, maximumFractionDigits:1})
function renderForces() {
  const patient = byId('person').valueAsNumber
  const robot = byId('assist').valueAsNumber
  const total = patient + robot
  for (const [id, value] of [['p',patient], ['r',robot], ['total',total]]) {
    byId(id).value = format.format(value) + ' N'
  }
  for (const [name, value] of [['human',patient], ['robot',robot]]) {
    document.querySelector('.track .' + name).style.width = (total ? 100 * value / total : 0) + '%'
  }
}
document.querySelectorAll('input').forEach(input => input.addEventListener('input', renderForces))
renderForces()
