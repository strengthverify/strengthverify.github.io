'use client'
import React,{useEffect,useRef,useState,lazy,Suspense} from 'react'
import {RotateCcw,RotateCw,Play,Pause} from 'lucide-react'
import {attempt} from './attempt'
const Model=lazy(()=>import('./Model'))
class Guard extends React.Component<{children:React.ReactNode,fallback:React.ReactNode}>{
state={failed:false}
static getDerivedStateFromError(){return {failed:true}}
render(){return this.state.failed?this.props.fallback:this.props.children}}
export default function Patient({de,Hand}:{de:boolean,Hand:React.ComponentType<{bend:number}>}){
const t=(a:string,b:string)=>de?b:a
const [anatomy,X]=useState(true)
const [active,S]=useState(false),[ready,W]=useState(false),[close,C]=useState(false),[rot,R]=useState(0),[help,H]=useState(70),[phase,P]=useState(.45),[playing,B]=useState(false)
const pair=useRef<HTMLDivElement>(null),ref=useRef<HTMLDivElement>(null),progress=useRef(.45),seen=useRef(false)
const seek=(v:number)=>{P(v);progress.current=v}
useEffect(()=>{
 const gl=document.createElement('canvas').getContext('webgl2')
 W(!!gl);gl?.getExtension('WEBGL_lose_context')?.loseContext()
 const observer=new IntersectionObserver(([e])=>{

 if(e.isIntersecting&&!seen.current){
 seen.current=true
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){seek(0);B(true)}else seek(1)
 }
 },{threshold:.18,rootMargin:"50px"})
 const visible=new IntersectionObserver(([e])=>S(e.isIntersecting),{rootMargin:"80px"})
 visible.observe(pair.current!)
 observer.observe(ref.current!)
 return()=>{observer.disconnect();visible.disconnect()}
},[])
useEffect(()=>{
 if(!active||!playing)return
 let id=0,last=0
 function tick(now:number){
 if(!last)last=now
 if(now-last>30){seek(Math.min(1,progress.current+Math.min(now-last,100)/5200));last=now}
 if(progress.current<1)id=requestAnimationFrame(tick);else B(false)
 }
 id=requestAnimationFrame(tick);return()=>cancelAnimationFrame(id)
},[active,playing])
const j=(n:number)=>n.toFixed(3).replace('.',de?',':'.')+' J'
const drive=attempt(phase,false).drive,work=drive*.4
return <div className="caseStudy">
<div className="caseControl"><div className="tabs">{t('Patient view|Glove close-up','Patientenansicht|Hand im Detail').split('|').map((x,i)=><button key={i} aria-pressed={i===+close} onClick={()=>{C(!!i);R(0)}}>{x}</button>)}</div>
<div className="tabs">{t('Skin|Muscles & veins','Haut|Muskeln & Venen').split('|').map((x,i)=><button key={i} aria-pressed={i===+anatomy} onClick={()=>X(!!i)}>{x}</button>)}</div></div>
<div ref={pair} className="paired">
{[true,false].map(limited=>{
const m=attempt(phase,limited)
const fallback=<Hand bend={1-m.drive}/>
const pts=Array.from({length:241},(_,i)=>{const v=phase-(240-i)/360;const amp=v<0?0:attempt(v,limited).activation;return i+','+(23+amp*25*(.5*Math.sin(264*v)+.45*Math.sin(708*v)+.35*Math.cos(417*v)))})
return <div className="scenePad" key={String(limited)}>
<small>{limited?t('01 / Independent attempt','01 / Eigener Versuch'):t('02 / Simulated assistance','02 / Simulierte Unterstützung')}</small>
<h3>{limited?t('Without the robot','Ohne Roboter'):t('With the full arm robot','Mit dem Armroboter')}</h3>
<div ref={limited?undefined:ref} className="patientScene"><Guard fallback={fallback}>{ready&&active?<Suspense fallback={fallback}><Model patient de={de} hero limited={limited} anatomy={anatomy} progress={progress} close={close} rot={rot}/></Suspense>:fallback}</Guard></div>
<div className="motionStats">{t('Elbow|Wrist|Fingers','Ellenbogen|Handgelenk|Finger').split('|').map((x,i)=><div key={i}>{x}<b>{Math.round([m.elbow,m.wrist,m.finger][i])}°</b></div>)}</div>
<div className="emg"><span>{t('Simulated EMG','Simuliertes EMG')}</span><svg viewBox="0 0 240 46" aria-hidden="true"><polyline points={pts.join(' ')} stroke={limited?'#ffc078':'#37e9ce'} fill="none" strokeWidth="1.5"/></svg></div>
<p>{limited?t('The patient tries twice. The elbow straightens a little, the wrist stays bent and the fingers open partway.','Zwei Versuche. Der Ellenbogen streckt sich wenig, das Handgelenk bleibt gebeugt, die Finger öffnen sich teilweise.'):t('The robot helps extend the elbow, straighten the wrist and open the fingers. Motion sensors track the joints. EMG shows muscle activity, and a finger sensor tracks force.','Der Roboter hilft, Ellenbogen und Handgelenk zu strecken und die Finger zu öffnen. Bewegungssensoren erfassen die Gelenkwinkel. Das EMG zeigt die Muskelaktivität, ein Fingersensor die Kraft.')}</p>
</div>})}</div>
<div className="caseControl transport"><div className="tools"><button aria-label={t('Turn left','Links drehen')} onClick={()=>R(rot-.4)}><RotateCcw size={18}/></button><button onClick={()=>{if(phase>=1)seek(0);B(!playing)}}>{playing?<Pause size={18}/>:<Play size={18}/>}{playing?'Pause':phase>=1?t('Replay','Wiederholen'):t('Play','Start')}</button><button aria-label={t('Turn right','Rechts drehen')} onClick={()=>R(rot+.4)}><RotateCw size={18}/></button></div>
<label>{t('Shared timeline','Gemeinsame Zeitachse')} · {Math.round(phase*100)}%<input type="range" min="0" max="100" value={Math.round(phase*100)} onChange={e=>{B(false);seek(+e.target.value/100)}}/></label></div>
<p className="simNote">{t('Angles show change from the starting pose. Muscle contours and amber light follow simulated effort. Blue highlights illustrate venous return toward the shoulder. Both EMG traces are synthetic examples, with no blood-flow measurements or clinical results.','Winkel zeigen die Änderung zur Startposition. Muskelkonturen und gelbes Licht zeigen simulierte Anstrengung. Blau zeigt den venösen Rückfluss zur Schulter. Beide EMG-Kurven sind simuliert. Es liegen weder Blutflussmessungen noch klinische Ergebnisse vor.')}</p>
<div className="patientLab">
<div><small>{t('Inside the glove · Simulation 02','Im Handschuh · Simulation 02')}</small>
<h3>{t('More movement. How much independent work?','Mehr Bewegung. Wie viel Eigenarbeit?')}</h3>
<p>{t('An optional surface EMG channel would show when the forearm muscles activate. Force and travel at the glove would show how much work reaches the device. NeuroWork would cross-check the mechanical reading against generator output.','Ein optionales Oberflächen-EMG soll zeigen, wann Unterarmmuskeln aktiv sind. Kraft und Weg ergeben die am Gerät ankommende Arbeit. NeuroWork soll diesen Wert mit der Generatorenergie abgleichen.')}</p>
<a href="#engineering" className="source">{t('Test a sensor error in the bench simulation','Sensorfehler am Prüfstand simulieren')} ↓</a></div>
<article><h3>{t('Who supplies the work?','Wer leistet die Arbeit?')}</h3>
<div className="tabs">{[70,0].map((v,i)=><button key={v} aria-pressed={help===v} onClick={()=>H(v)}>{i?t('Independent','Eigenständig'):t('Assisted','Unterstützt')}</button>)}</div>
<label>{t('External assistance','Externe Hilfe')} · {help}%<input type="range" value={help} onChange={e=>H(+e.target.value)}/></label>
<div className="splitWork"><span style={{width:100-help+'%'}}/></div>
<div className="workLegend"><span>{t('Patient','Eigenanteil')} {100-help}%</span><span>{t('Assistance','Hilfe')} {help}%</span></div>
<dl>{t('Patient work|External work|Finger travel|Angle change|Patient force|External force','Eigenarbeit|Externe Arbeit|Fingerweg|Winkeländerung|Eigenkraft|Externe Kraft').split('|').map((x,i)=><div key={i}><dt>{x}</dt><dd>{[j(work*(100-help)/100),j(work*help/100),(drive*40).toFixed(1)+' mm',Math.round(drive*60)+'°',((100-help)/10).toFixed(1)+' N',(help/10).toFixed(1)+' N'][i]}</dd></div>)}</dl>
<p>{t('At full opening, the patient supplies','Bei voller Öffnung beträgt die Eigenarbeit')} <b>{j(.4*(100-help)/100)}</b> {t('of 0.400 J. Change the assistance at any point to compare the same movement.','von 0,400 J. Ändern Sie die Hilfe, um dieselbe Bewegung zu vergleichen.')}</p></article>
</div></div>}
