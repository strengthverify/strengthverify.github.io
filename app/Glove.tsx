'use client'
import React,{useEffect,useRef,useState,lazy,Suspense} from 'react'
import {RotateCcw,RotateCw,Play,Pause} from 'lucide-react'
const Model=lazy(()=>import('./Model'))
class Safe extends React.Component<{children:React.ReactNode,fallback:React.ReactNode}>{
state={failed:false}
static getDerivedStateFromError(){return {failed:true}}
render(){return this.state.failed?this.props.fallback:this.props.children}}
export default function Glove({step,de,fallback}:{step:number,de:boolean,fallback:React.ReactNode}){
const ref=useRef<HTMLDivElement>(null),[ready,S]=useState(false),[turn,R]=useState(0)
const spin=useRef(0)
const [playing,play]=useState(false)
const [resetView,reset]=useState(0)
useEffect(()=>{
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const sync=()=>play(!motion.matches)
 sync()
 motion.addEventListener('change',sync)
 return ()=>motion.removeEventListener('change',sync)
},[])
function rotate(delta:number){
 play(false)
 R(value=>value+delta)
}
function restore(){
 play(false)
 spin.current=0
 R(0)
 reset(value=>value+1)
}
useEffect(()=>{const gl=document.createElement('canvas').getContext('webgl2');if(!gl)return
gl.getExtension('WEBGL_lose_context')?.loseContext()
const observer=new IntersectionObserver(([e])=>S(e.isIntersecting))
observer.observe(ref.current!);return()=>observer.disconnect()},[])
return <div><div className="fitStage" ref={ref}><Safe fallback={fallback}>{ready?<Suspense fallback={fallback}><Model fit={step} spin={spin} spinning={playing} resetView={resetView} onDrag={()=>play(false)} rot={turn} zoom={1}/></Suspense>:fallback}</Safe></div>
{ready&&<div className="tools"><button onClick={()=>rotate(-.55)} aria-label={de?'Links drehen':'Rotate left'}><RotateCcw size={17}/></button><button onClick={()=>play(value=>!value)} aria-label={playing?(de?'Drehung pausieren':'Pause rotation'):(de?'Drehung starten':'Start rotation')}>
 {playing?<Pause size={17}/>:<Play size={17}/>}
</button><button onClick={restore}>{de?'Ansicht zurücksetzen':'Reset view'}</button><button onClick={()=>rotate(.55)} aria-label={de?'Rechts drehen':'Rotate right'}><RotateCw size={17}/></button></div>}</div>}

export function Robot({step,de,fallback,scene=0,fault=false}:{step:number,de:boolean,fallback:React.ReactNode,scene?:number,fault?:boolean}){
 const ref=useRef<HTMLDivElement>(null)
 const time=useRef(0)
 const [tissue,showTissue]=useState(step===2)
 const [visible,show]=useState(false),[playing,play]=useState(false)
 const [pose,setPose]=useState([96,0,20]),[reset,setReset]=useState(0)
 const t=(en:string,ger:string)=>de?ger:en
 useEffect(()=>{
   const gl=document.createElement('canvas').getContext('webgl2')
   if(!gl)return
   gl.getExtension('WEBGL_lose_context')?.loseContext()
   play(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   const observer=new IntersectionObserver(([entry])=>show(entry.isIntersecting))
   observer.observe(ref.current!)
   return ()=>observer.disconnect()
 },[])
 useEffect(()=>{
   showTissue(step===2)
   setPose([96,0,20])
   play(!matchMedia('(prefers-reduced-motion: reduce)').matches)
 },[step])
 useEffect(()=>{
   if(scene||!visible||!playing)return
   const start=performance.now()-time.current
   let frame=0,last=-100
   const tick=(now:number)=>{
     if(now-last>48){
       time.current=now-start
       const t=time.current*.001
       const cycle=(offset:number)=>.5-.5*Math.cos(t*1.04+offset)
       setPose([Math.round(75+38*cycle(-1.35)),Math.round(22*Math.sin(t*1.04)),Math.round(88*cycle(.82))])
       last=now
     }
     frame=requestAnimationFrame(tick)
   }
   frame=requestAnimationFrame(tick)
   return ()=>cancelAnimationFrame(frame)
 },[visible,playing,step,scene])
 const controls=useRef({step,pose,phase:0})
 useEffect(()=>{controls.current={step,pose,phase:time.current*.001}},[step,pose])
 const labels=[t('Elbow','Ellenbogen'),t('Wrist','Handgelenk'),[t('Index finger','Zeigefinger'),t('Three fingers','Drei Finger'),t('Grip','Greifen'),t('Grip','Greifen')][step]]
 return <div ref={ref} style={{minWidth:0}}>
 {!scene&&step>=2&&visible&&<div className="tabs" style={{justifyContent:'center',flexWrap:'wrap'}}>
 <button aria-pressed={tissue} onClick={()=>showTissue(true)}>{t('Muscles & veins','Muskeln & Venen')}</button>
 <button aria-pressed={!tissue} onClick={()=>showTissue(false)}>{t('Robot','Roboter')}</button>
 </div>}
 <div className="fitStage" style={{minHeight:240,height:'clamp(245px,32vw,455px)'}}>
 <Safe fallback={fallback}>{visible?<Suspense fallback={fallback}>{scene?<Model key={scene} core={scene} auto={playing} fault={fault} rot={reset*.55}/>:<Model de={de} layer={step>=2&&tissue?2:0} robot={controls} reset={reset} rot={0}/>}</Suspense>:fallback}</Safe>
 </div>
 {visible&&<>
 {!scene&&<div style={{textAlign:'center',marginBottom:12,color:'#79f5e1',fontVariantNumeric:'tabular-nums'}}>
 {pose[1]>0?t('Wrist up · extension','Hand nach oben · Streckung'):pose[1]<0?t('Wrist down · flexion','Hand nach unten · Beugung'):t('Wrist neutral','Handgelenk neutral')} {Math.abs(pose[1])}°
 </div>}
 <div className="tools">
 <button onClick={()=>setReset(r=>r-1)} aria-label={t('Rotate left','Links drehen')}><RotateCcw size={17}/></button>
 <button onClick={()=>play(v=>!v)}>{playing?t('Pause','Pause'):t('Play motion','Abspielen')}</button>
 <button onClick={()=>setReset(r=>r+1)} aria-label={t('Rotate right','Rechts drehen')}><RotateCw size={17}/></button>
 {!scene&&<button onClick={()=>{setReset(0);setPose([96,0,0]);play(false);controls.current={step,pose:[96,0,0],phase:0};window.dispatchEvent(new Event('sv-reset-view'))}}>{t('Reset','Zurücksetzen')}</button>}
 </div>
 {!scene&&<div style={{margin:'18px auto 0',maxWidth:470}}>
 {labels.map((label,i)=>i===0&&step!==3?null:<label key={i} style={{display:'grid',gridTemplateColumns:'minmax(90px,auto) 1fr 50px',gap:8,alignItems:'center',fontSize:14,minHeight:38}}>
 {label}<input type="range" min={[70,-30,0][i]} max={[115,30,100][i]} value={pose[i]} aria-label={label} style={{width:'100%',minWidth:0,accentColor:'#32e5cb',height:30}} onChange={e=>{play(false);setPose(p=>p.map((v,k)=>k===i?Number(e.target.value):v))}}/>
 <span style={{textAlign:'right',fontVariantNumeric:'tabular-nums'}}>{pose[i]}{i===2?'%':'°'}</span></label>)}
 </div>}
 {!scene&&step>=2&&<div className="tabs" style={{justifyContent:'center',flexWrap:'wrap',marginTop:10}}>
 {[-25,0,25].map((angle,i)=><button key={angle} aria-pressed={!playing&&pose[1]===angle} onClick={()=>{play(false);setPose(p=>[p[0],angle,p[2]])}}>
 {[t('↓ Bend down','↓ Beugen'),t('Neutral','Neutral'),t('↑ Bend up','↑ Strecken')][i]}</button>)}
 </div>}
 <p style={{fontSize:14}}>{scene?t('Drag to rotate the concept model.','Ziehen, um das Modell zu drehen.'):t('Drag to rotate. Move a slider to pause and adjust the simulated motion.','Zum Drehen ziehen. Ein Regler pausiert die Simulation und steuert die Bewegung.')}</p>
 </>}
 </div>
}
