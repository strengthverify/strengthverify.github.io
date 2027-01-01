import test from 'node:test'
import assert from 'node:assert/strict'
import {webcrypto as crypto} from 'node:crypto'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
const code=readFileSync(new URL('./public/contact.js',import.meta.url),'utf8')
function setup(result, consent=true, trap='') {
  const window={}, button={}, calls=[], reports=[]
  const data = new FormData()
  if(consent) data.set('consent','on')
  data.set('website',trap)
  const form={dataset:{},reset(){this.cleared=true},querySelector:()=>button}
  const fetch=async (url,options)=>{
    calls.push({url,options})
    if(result==='offline') throw new Error('offline')
    return {ok:result!=='error',json:async()=>result}
  }
  vm.runInNewContext(code,{window,fetch,crypto,AbortController,setTimeout:(fn,ms)=>ms<3000?queueMicrotask(fn):null,clearTimeout,FormData:function(){return data}})
  const send=()=>window.submitStrengthVerify({preventDefault(){},currentTarget:form},x=>reports.push(x),x=>x)
  return {calls,reports,send,form,button}
}
test('consent and honeypot prevent submission',async()=>{
  for(const sample of [setup('received',false),setup('received',true,'spam')]){
    await sample.send()
    assert.equal(sample.calls.length,0)
  }
})
test('submit once, with a public key and no credentials, then clear',async()=>{
  const {send,calls,reports,form,button}=setup('received')
  await Promise.all([send(),send()])
  assert.equal(calls.length,1)
  const {url,options}=calls[0]
  assert.match(url,/^https:\/\/[a-z]+\.supabase\.co\/rest\/v1\/rpc\/sv_submit_web_enquiry$/)
  assert.equal(options.credentials,'omit')
  assert.match(options.headers.apikey,/^sb_publishable_/)
  assert.equal(JSON.parse(options.body).payload.consent,true)
  assert.equal(options.method,'POST')
  assert.equal(form.cleared,true)
  assert.equal(button.disabled,false)
  assert.match(reports.at(-1),/Enquiry received/)
})
for(const result of ['offline','invalid','limited','error','unknown']){
  test('preserve input after '+result,async()=>{
    const {send,reports,form,button}=setup(result)
    await send()
    assert.equal(form.cleared,undefined)
    assert.equal(button.disabled,false)
    assert.doesNotMatch(reports.at(-1),/Enquiry received/)
  })
}

test('network retries reuse a single idempotency key',async()=>{
  const {send,calls}=setup('offline')
  await send()
  assert.equal(calls.length,3)
  const ids=calls.map(c=>JSON.parse(c.options.body).payload.request_id)
  assert.equal(new Set(ids).size,1)
  assert.match(ids[0],/^[a-f0-9-]{36}$/)
})
