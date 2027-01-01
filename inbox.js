'use strict'
if (self !== top) document.body.replaceChildren()
const el = id => document.getElementById(id)
const originURL = 'https://paejtdnsfthuhwwzwcbf.supabase.co'
const apikey = 'sb_publishable_em1dzcOT4CLZ7bFQXTUv8A_co77CFaR'
let token='', factor='', deadline, generation=0
async function api(path, body) {
  const gen=generation
  const headers={apikey,'Content-Type':'application/json'}
  if(token) headers.Authorization='Bearer '+token
  const response=await fetch(originURL+path,{method:body?'POST':'GET',headers,
    body:body?JSON.stringify(body):undefined,credentials:'omit',cache:'no-store',
    redirect:'error',signal:AbortSignal.timeout(12000)})
  if(!response.ok || gen!==generation) throw Error()
  const data=response.status===204?null:await response.json()
  if(gen!==generation) throw Error()
  return data
}
function clearSession(){
  generation++
  clearTimeout(deadline)
  token=factor=''
  for(const id of ['items','setup','health'])el(id).replaceChildren()
  el('credentials').reset()
  el('verify').reset()
  el('tools').hidden=el('mfa').hidden=true
  el('login').hidden=false
  el('status').textContent='Session closed.'
}
function signOut(){
  if(token) api('/auth/v1/logout?scope=local',{}).catch(()=>{})
  clearSession()
}
window.addEventListener('pagehide',clearSession)
el('exit').onclick=signOut
async function run(button, operation){
  button.disabled=true
  el('status').textContent='Checking…'
  try{await operation()}catch{
    el('status').textContent='Request failed. Check your credentials, access and connection.'
  }finally{button.disabled=false}
}
el('credentials').onsubmit=e=>{
  e.preventDefault()
  run(e.submitter,async()=>{
    const email=el('email').value.trim().toLowerCase()
    const password=el('password').value
    el('password').value=''
    if(email!=='rahul.arora111786@gmail.com')throw Error()
    const login=await api('/auth/v1/token?grant_type=password',{email,password})
    if(!login.user.email_confirmed_at || login.user.email!==email)throw Error()
    token=login.access_token
    deadline=setTimeout(signOut, 10*60*1000)
    const factors=login.user.factors||[]
    let current=factors.find(f=>f.factor_type==='totp'&&f.status==='verified')
    if(!current){
      current=await api('/auth/v1/factors',{factor_type:'totp',friendly_name:'Website '+Date.now(),issuer:'StrengthVerify'})
      el('setup').textContent='Add this setup key to your authenticator app. Keep it private.\n'+current.totp.secret
    }
    factor=current.id
    el('login').hidden=true
    el('mfa').hidden=false
    el('status').textContent='Verify your authenticator code.'
  })
}
async function refresh(retry_id=null){
  const data=await api('/rest/v1/rpc/sv_web_inbox',{retry_id})
  const health=el('health')
  const last=data.snapshot?new Date(data.snapshot):null
  const stale=!last||Date.now()-last.getTime()>26*3600000
  health.textContent='Pending events '+data.waiting+' · Failed events '+data.dead+' · Failed scheduled runs in 24h '+data.failed_runs+
    '\nLast checked snapshot '+(last?last.toLocaleString():'none')+(stale?' · OVERDUE':'')
  el('items').replaceChildren()
  for(const item of data.items){
    const row=document.createElement('article')
    const add=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;row.append(n);return n}
    add('small',new Date(item.created_at).toLocaleString()+' · Internal event '+item.state)
    add('h2',item.contact_name+' · '+item.organisation)
    add('p',item.email)
    add('p',item.message)
    if(item.state==='dead'){
      const b=add('button','Retry event')
      b.onclick=()=>run(b,()=>refresh(item.id))
    }
    el('items').append(row)
  }
  el('status').textContent='Showing '+data.items.length+' enquiries (up to 100, failed events first). Session closes after 10 minutes.'
}
el('verify').onsubmit=e=>{
  e.preventDefault()
  run(e.submitter,async()=>{
    const path='/auth/v1/factors/'+encodeURIComponent(factor)
    const code=el('code').value
    el('code').value=''
    const challenge=await api(path+'/challenge',{})
    const result=await api(path+'/verify',{challenge_id:challenge.id,code})
    token=result.access_token
    el('setup').replaceChildren()
    await refresh()
    el('mfa').hidden=true
    el('tools').hidden=false
  })
}
el('refresh').onclick=()=>run(el('refresh'),()=>refresh())
