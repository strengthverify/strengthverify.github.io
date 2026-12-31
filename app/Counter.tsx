'use client'
import {useEffect,useRef} from 'react'
export function Counter({value}:{value:string}){
 const ref=useRef<HTMLSpanElement>(null)
 useEffect(()=>{
 const node=ref.current
 if(!node||matchMedia('(prefers-reduced-motion: reduce)').matches||!window.IntersectionObserver)return
 const io=new IntersectionObserver(([entry])=>{
 if(!entry.isIntersecting)return
 node.classList.add('rise')
 io.disconnect()
 },{threshold:.35})
 io.observe(node)
 return()=>io.disconnect()
 },[value])
 return <span className="counter" key={value} ref={ref}><span className="sr-only">{value}</span><span aria-hidden="true">{Array.from(value).map((c,i)=>/\d/.test(c)?<span className="wheel" key={i}><span style={{animationDelay:i*55+'ms'}}>{Array.from({length:11+Number(c)},(_,j)=><span key={j}>{j%10}</span>)}</span></span>:c)}</span></span>
}
