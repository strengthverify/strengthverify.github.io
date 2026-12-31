'use client'
import {useEffect,useState} from 'react'
export function PublicNotice(){
 const [notice,set]=useState('')
 useEffect(()=>{fetch('/api/site-info',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}).then(r=>r.json() as Promise<{notice:string}>).then(d=>set(d.notice)).catch(()=>{})},[])
 return notice?<p>{notice}</p>:null
}
export function Share({de}:{de:boolean}){
 const [copied,set]=useState(false)
 return <button type="button" onClick={async()=>{
 const url=location.origin+'/'
 try{if(navigator.share)return await navigator.share({title:'StrengthVerify',url})
 await navigator.clipboard.writeText(url);set(true);setTimeout(()=>set(false),3000)
 }catch(e){if((e as Error).name!=='AbortError')window.prompt('StrengthVerify',url)}
 }}>{copied?(de?'Link kopiert':'Link copied'):(de?'Website teilen':'Share website')}</button>
}
