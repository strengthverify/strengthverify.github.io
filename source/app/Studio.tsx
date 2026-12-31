'use client'
import React,{useEffect,useRef,useState,useCallback,lazy,Suspense} from 'react'
import {RotateCw,RotateCcw,Play,Pause,Repeat2} from 'lucide-react'
const Model=lazy(()=>import('./Model'))
class Guard extends React.Component<{children:React.ReactNode,fallback:React.ReactNode}>{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?this.props.fallback:this.props.children}
}
export default function Studio({de,Hand}:{de:boolean,Hand:React.ComponentType<{sel:number,bend:number}>}){
 const t=(a:string,b:string)=>de?b:a
 const names=t('Thumb|Index|Middle|Ring|Little|Wrist|Full hand','Daumen|Zeigefinger|Mittelfinger|Ringfinger|Kleiner Finger|Handgelenk|Ganze Hand').split('|')
 const modes=t('Assisted movement|Independent movement|Resistance training|Measurement discrepancy','Unterstützt|Eigenständig|Widerstand|Messabweichung').split('|')
 const [digit,D]=useState(1),[mode,M]=useState(0),[effort,E]=useState(35),[assist,A]=useState(55),[rot,R]=useState(-.49),[phase,P]=useState(1),[running,B]=useState(false),[active,S]=useState(false),[webgl,W]=useState(false),[run,K]=useState(0)
 const stage=useRef<HTMLDivElement>(null),progress=useRef(1),reduce=useRef(false)
 useEffect(()=>{
 reduce.current=matchMedia('(prefers-reduced-motion: reduce)').matches
 const gl=document.createElement('canvas').getContext('webgl2')
 W(!!gl);gl?.getExtension('WEBGL_lose_context')?.loseContext()
 const observer=new IntersectionObserver(([entry])=>S(entry.isIntersecting),{rootMargin:'240px'})
 observer.observe(stage.current!)
 return()=>observer.disconnect()
 },[])
 const seek=useCallback((x:number)=>{progress.current=x;P(x)},[])
 const replay=useCallback(()=>{seek(reduce.current?1:0);B(!reduce.current);K(x=>x+1)},[seek])
 const choose=useCallback((i:number)=>{D(i);replay()},[replay])
 useEffect(()=>{
 if(!running||!active)return
 const initial=progress.current,start=performance.now(),duration=mode===2?3100:2200
 let id=0,last=0
 function tick(time:number){
 const p=Math.max(0,Math.min(1,initial+(time-start)/duration))
 if(time-last>32||p===1){seek(p);last=time}
 if(p<1)id=requestAnimationFrame(tick);else B(false)
 }
 id=requestAnimationFrame(tick)
 return()=>cancelAnimationFrame(id)
 },[running,active,run,mode,seek])
 const total=effort+assist, travel=Math.min(1,total/(mode===2?130:100)),peak=[48,65,68,64,52,40,65][digit]*travel
 const angle=peak*phase, distance=peak*.0008, workFraction=(1-Math.cos(phase*Math.PI))/2
 const input=total*.12*distance*workFraction,independent=effort*.12*distance*workFraction,out=input*(mode===3?.46:.76),loss=input*.24
 const fmt=(v:number,n=3)=>v.toFixed(n).replace('.',de?',':'.')
 const force=(p:number)=>effort*.12*Math.PI/2*Math.sin(Math.PI*p)
 const line=Array.from({length:101},(_,i)=>i*4+','+(108-force(i/100)*5)).join(' ')
 const fallback=<div className="still" style={{transform:"perspective(600px) rotateY("+rot+"rad)"}}><Hand sel={digit===6?-1:digit} bend={travel*phase}/><small>{t('Interactive diagram','Interaktives Schema')}</small></div>
 const slider=(name:string,value:number,set:(n:number)=>void)=><label>{name}<b>{value}%</b><input type="range" min="0" max="100" value={value} onChange={e=>{B(false);seek(1);set(+e.target.value)}}/></label>
 return <div className="studio">
 <div className="tabs">{modes.map((x,i)=><button key={x} aria-pressed={mode===i} onClick={()=>{M(i);E([35,90,80,65][i]);A([55,0,0,25][i]);replay()}}>{x}</button>)}</div>
 <div className="grid2"><article>
 <small>{names[digit]} · {fmt(angle,1)}°</small>
 <div className="simstage" ref={stage}><Guard fallback={fallback}>{webgl&&active?<Suspense fallback={fallback}><Model selected={digit} angle={peak*Math.PI/180} rot={rot} zoom={1.04} progress={progress} onPick={choose} mode={mode}/></Suspense>:fallback}</Guard></div>
 <div className="tools"><button aria-label={t('Rotate left','Links drehen')} onClick={()=>R(rot-.55)}><RotateCcw size={17}/></button>
 <button onClick={()=>{if(running)B(false);else if(phase===1)replay();else B(true)}}>{running?<Pause size={17}/>:<Play size={17}/>}{running?'Pause':phase===1?t('Replay','Wiederholen'):t('Play','Start')}</button>
 <button onClick={replay} aria-label={t('Restart','Neu starten')}><Repeat2 size={17}/></button>
 <button aria-label={t('Rotate right','Rechts drehen')} onClick={()=>R(rot+.55)}><RotateCw size={17}/></button></div>
 <input type="range" aria-label={t('Movement progress','Bewegungsfortschritt')} min="0" max="100" value={Math.round(phase*100)} onChange={e=>{B(false);seek(+e.target.value/100)}}/>
 <div className="tabs">{names.map((n,i)=><button key={n} aria-pressed={digit===i} onClick={()=>choose(i)}>{n}</button>)}</div>
 <p>{t('Select a finger or wrist to replay its movement. Drag horizontally to turn the model.','Finger oder Handgelenk wählen, um die Bewegung zu starten. Zum Drehen horizontal ziehen.')}</p>
 </article>
 <article><small>{t('Simulation · Patient force','Simulation · Eigenkraft')}</small>
 <h3>{fmt(force(phase),1)} N</h3>
 <svg viewBox="0 0 400 126" width="100%" aria-label={t('Force across the movement','Kraft im Bewegungsverlauf')}>
 {[8,58,108].map(y=><path key={y} stroke="#325263" d={'M0 '+y+'h400'}/>)}
 <polyline points={line} fill="none" stroke="#28e9cf" strokeWidth="3"/>
 <path stroke="white" strokeDasharray="3 4" d={'M'+phase*400+' 0v115'}/>
 <circle cx={phase*400} cy={108-force(phase)*5} r="5" fill="#fff"/></svg>
 <div className="readout"><span>{t('Peak','Spitze')} {fmt(force(.5),1)} N</span><span>{Math.round(phase*100)}%</span></div>
 {slider(t('Patient effort','Eigenleistung'),effort,E)}
 {slider(t('External assistance','Externe Hilfe'),assist,v=>{A(v);if(v&&[1,2].includes(mode))M(0);if(!v&&mode===0)M(1)})}
 <dl>{t('Patient work|Total work|Electrical output|Estimated losses','Eigenarbeit|Gesamtarbeit|Elektrischer Ertrag|Verluste').split('|').map((x,i)=><div key={i}><dt>{x}</dt><dd>{fmt([independent,input,out,loss][i])} J</dd></div>)}</dl>
 <div className={'balance '+(mode===3&&input?'warn':'')}>{input?mode===3?t('Mismatch','Abweichung'):t('Balanced','Ausgeglichen'):t('No work yet','Noch keine Arbeit')} · Δ {fmt(Math.abs(input-out-loss))} J</div>
 <p>{t('Assistance supplies part of the load.|All simulated work comes from the user.|Higher resistance reduces travel at the same effort.|The electrical reading is reduced to reveal an energy gap.','Externe Hilfe übernimmt einen Teil der Last.|Die simulierte Arbeit stammt allein vom Nutzer.|Höherer Widerstand reduziert den Weg bei gleicher Kraft.|Ein verringerter Messwert erzeugt eine Energielücke.').split('|')[mode]}</p>
 </article></div>
 <p>{t('Illustrative model with constant leverage and 24% assumed losses. The full-hand view uses the index finger as its reference angle. The force curve returns to zero at the end of the movement.','Vereinfachtes Modell mit konstantem Hebel und 24 % angenommenem Verlust. Bei der ganzen Hand dient der Zeigefinger als Referenz. Am Ende der Bewegung sinkt die Kraft auf null.')}</p></div>
}
