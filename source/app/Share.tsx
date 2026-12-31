'use client'
import {useState} from 'react'
export function Share({de}:{de:boolean}){
 const [copied,set]=useState(false)
 return <button type="button" onClick={async()=>{
 const url=location.origin+'/'
 try{if(navigator.share)return await navigator.share({title:'StrengthVerify',url})
 await navigator.clipboard.writeText(url);set(true);setTimeout(()=>set(false),3000)
 }catch(e){if((e as Error).name!=='AbortError')window.prompt('StrengthVerify',url)}
 }}>{copied?(de?'Link kopiert':'Link copied'):(de?'Website teilen':'Share website')}</button>
}
