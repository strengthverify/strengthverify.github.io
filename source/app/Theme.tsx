'use client'
import {Moon,Sun} from 'lucide-react'
import {useEffect,useState} from 'react'

export default function Theme({de}:{de:boolean}){
 const [dark,setDark]=useState(false)
 useEffect(()=>{
   const media=window.matchMedia('(prefers-color-scheme: dark)')
   function sync(){
     let mode:string|null=null
     try{mode=localStorage.getItem('sv-theme')}catch{}
     const night=mode==='dark'||(mode!=='light'&&media.matches)
     document.documentElement.dataset.theme=night?'dark':'light'
     setDark(night)
   }
   sync()
   media.addListener(sync)
   window.addEventListener('storage',sync)
   return ()=>{media.removeListener(sync);window.removeEventListener('storage',sync)}
 },[])
 function toggle(){
   const mode=dark?'light':'dark'
   document.documentElement.dataset.theme=mode
   setDark(!dark)
   try{localStorage.setItem('sv-theme',mode)}catch{}
 }
 const label=dark?(de?'Hellen Modus aktivieren':'Switch to light mode'):(de?'Dunklen Modus aktivieren':'Switch to dark mode')
 return <button type="button" className="themeSwitch" onClick={toggle} aria-label={label} title={label}>
   <Sun size={18} aria-hidden="true"/><Moon size={18} aria-hidden="true"/>
 </button>
}
