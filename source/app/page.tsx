'use client'
import {ResearchQuestions} from './ResearchQuestions'
import './research-questions.css'
import { supports3D, ExpandView, SceneGuard } from './display'
import {Share} from "./Share"
import {Evidence,Market} from './Planning'
import Theme from './Theme'
import {Core} from './Core'
import Patient from './Patient'
import {Counter} from './Counter'
import {Germany,Europe} from './Context'
import {Recovery} from './Recovery'
import {Palm} from './Palm'
import Studio from './Studio'
import {Case,Balance,Fit} from './Business'
import {Reference,Care,Lens} from './Atlas'
import React,{useEffect,useState,useRef,lazy,Suspense} from 'react'
import {ArrowUpRight,ArrowRight,ArrowDown,Menu,X,Pause,Play,RotateCcw,RotateCw,Plus,Minus,Globe,Layers} from 'lucide-react'
import {AreaChart,Area,ResponsiveContainer,Tooltip,XAxis} from 'recharts'
const Model=lazy(()=>import('./Model'))
const ids=['product','technology','science','applications','company','investors']
const peers=[
 ['Tyromotion AMADEO','https://tyromotion.com/wp-content/uploads/2025/01/23_02_Factsheet-AMADEO_V12_en_screen_Einzelseiten.pdf',
 'Individual fingers and thumb|Measures isometric force in both directions for each digit and reports total grip force.|How closely does measured work match a reference load as the finger moves?',
 'Einzelne Finger und Daumen|Misst die isometrische Kraft jedes Fingers in beide Richtungen und die gesamte Griffkraft.|Wie genau stimmt die Arbeit bei bewegtem Finger mit dem Referenzwert überein?'],
 ['Hocoma ArmeoPower','https://www.hocoma.com/us/solutions/armeo-power/intended-use-indications/',
 'Arm and hand training|Provides motor support as needed and assesses joint motion, isometric torque and movement quality.|How much force remains in the drive path after mechanical disengagement?',
 'Arm- und Handtraining|Unterstützt nach Bedarf und erfasst Gelenkbewegung, isometrisches Drehmoment und Bewegungsqualität.|Wie viel Kraft überträgt der Antrieb nach dem mechanischen Auskuppeln noch?'],
 ['Gloreha R-Touch Elite','https://www.gloreha.com/r-touch-elite-sinfonia-plus/',
 'Robotic glove and upper limb training|Detects a movement the patient starts and adds motor assistance when needed.|Can the system distinguish the work of opening a finger from the work supplied by the motor?',
 'Roboterhandschuh und Training der oberen Extremität|Erkennt eine selbst begonnene Bewegung und unterstützt bei Bedarf motorisch.|Lässt sich die Eigenarbeit beim Öffnen eines Fingers von der Motorarbeit trennen?'],
 ['LIME AnyHand','https://lime-medical.de/wp-content/uploads/2021/10/LM1_DEV_D_100-Gebrauchsanweisung_08_DE.pdf',
 'Motorised finger therapy|Offers passive and active-assisted movement with adjustable speed and range.|Can repeated tests reliably detect small changes in independent finger force?',
 'Motorisierte Fingertherapie|Bietet passive und aktiv unterstützte Bewegung mit einstellbarer Geschwindigkeit und Bewegungsweite.|Erkennen wiederholte Tests kleine Änderungen der eigenen Fingerkraft zuverlässig?']
]
function Hand({bend=0,sel=-1}:{bend?:number,sel?:number}){
return <svg viewBox="0 0 220 205" width="100%" height="190" aria-hidden><g transform={'rotate('+(sel===5?bend*25:0)+' 110 175)'} stroke="currentColor" fill="none" strokeWidth="14" strokeLinecap="round" opacity=".8"><path d="M92 186L74 112Q105 98 151 110L133 186M95 170H130M84 133H144M90 151H140"/>{[52,80,92,81,63].map((l,i)=><g key={i} style={{transition:'transform .5s',transformOrigin:(i?53+i*24:78)+'px '+(i?110:145)+'px',transform:'rotate('+(i?(i-2.5)*7:-55)+'deg) scaleY('+(sel===-1||sel===i?1-bend*.65:1)+')'}}><path stroke={sel===i?'#00bcaa':'currentColor'} strokeDasharray="22 17" d={'M'+(i?53+i*24:78)+' '+(i?110:145)+'v-'+l}/></g>)}</g></svg>}
function Graph({data}:{data:number[]}){return <div style={{height:170}}><ResponsiveContainer><AreaChart data={data.map((v,i)=>({i:i+1,value:+v.toFixed(3)}))}><XAxis stroke="var(--chartText)" dataKey="i" fontSize={10}/><Tooltip contentStyle={{backgroundColor:"var(--tip)",color:"var(--chartText)",borderColor:"#72929d"}} itemStyle={{color:"var(--chartText)"}}/><Area dataKey="value" stroke="#00ac9e" strokeWidth={3} fill="#00b8a522" type="monotone"/></AreaChart></ResponsiveContainer></div>}
function HandCycle({de,explode,rot,zoom,children}:{de:boolean,explode:boolean,rot:number,zoom:number,children:React.ReactNode}){
 const ref=useRef<HTMLDivElement>(null)
 const [visible,show]=useState(false),[playing,play]=useState(true),[time,seek]=useState(0)
 useEffect(()=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)play(false)
  const io=new IntersectionObserver(([entry])=>show(entry.isIntersecting))
  io.observe(ref.current!)
  return()=>io.disconnect()
 },[])
 useEffect(()=>{
  if(!visible||!playing)return
  let frame=0,last=performance.now()
  function tick(now:number){
   const delta=now-last
   if(delta>0){
    last=now
    seek(t=>(t+Math.min(100,delta)/1000)%6)
   }
   frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
  return()=>cancelAnimationFrame(frame)
 },[visible,playing])
 const pose=(1-Math.cos(time*Math.PI/3))/2
 return <div ref={ref}>
 <div className="stage"><View auto={false} pose={pose} explode={explode} rot={rot} zoom={zoom}/>{children}</div>
 <div className="tabs">
 <button onClick={()=>play(v=>!v)}>{playing?<Pause size={16}/>:<Play size={16}/>}{playing?'Pause':de?'Start':'Play'}</button>
 <button onClick={()=>{play(false);seek(0)}}>{de?'Hand öffnen':'Open hand'}</button>
 <button onClick={()=>{play(false);seek(3)}}>{de?'Hand schließen':'Close hand'}</button>
 </div>
 <label>{de?'Bewegungszyklus':'Motion cycle'} · {time.toFixed(1)} / 6 s<input type="range" min="0" max="6" step=".01" value={time} onChange={event=>{play(false);seek(Number(event.target.value))}}/></label>
 </div>
}
function View({pose=-1,de=false,core=undefined as number|undefined,fault=false,hero=false,layer=0,point=0,explode=false,auto=true,rot=0,zoom=1}){
let [ready,set]=useState(false),[active,show]=useState(false),ref=useRef<HTMLDivElement>(null)
useEffect(()=>{set(supports3D());let io=new IntersectionObserver(([e])=>show(e.isIntersecting));io.observe(ref.current!);return()=>io.disconnect()},[])
const fallback=core!==undefined?<Diagram i={core}/>:hero?<img className="armPhoto" alt="Reference · Shoulder, arm and hand support" src="/references/2584.webp"/>:<Hand bend={pose<0?0:pose}/>
return <div className="view" ref={ref}>{ready&&active?<SceneGuard fallback={fallback}><Suspense fallback={fallback}><Model de={de} key={core} {...{core,fault,hero,layer,explode,auto,rot,zoom,selected:pose>=0?6:-1,angle:pose<0?0:pose*1.32,pose}}/></Suspense>{hero && <ExpandView de={de}/>}</SceneGuard>:fallback}</div>}
function Diagram({i}:{i:number}){
 return <svg className="mechDiagram" viewBox="0 0 280 122" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
 {i===0?<g><path d="M119 110Q105 98 97 82L78 61Q78 48 90 53L108 68V24a7 7 0 0 1 14 0v30h4V14a7 7 0 0 1 14 0v40h4V21a7 7 0 0 1 14 0v36h4V36a7 7 0 0 1 14 0v42l-12 32Z"/>{[115,133,151,169].map((x,n)=><circle key={x} cx={x} cy={n===3?49:37} r="4" fill="#00b6a8"/>)}<path stroke="#00b6a8" d="M120 81h9l5-12 8 24 6-12h13M183 43h43m-43 12h26M64 82h27"/></g>:i===1?<g transform="translate(137 61)"><path d="M-112 0H112"/>{[-72,-41,41,72].map(x=><ellipse key={x} cx={x} rx="13" ry="38"/>)}{[-24,-16,-8,0,8,16,24].map(x=><ellipse key={x} cx={x} rx="16" ry="46" stroke="#d28239"/>)}<path stroke="#00b6a8" d="M-100 -18q-15 18 0 36l-11 -3m11 3 2-11M90 -19l16 19-16 19zM107 -19v38"/></g>:<g><rect x="106" y="21" width="70" height="80" rx="8"/>{[38,82].map((y,j)=><g key={y} stroke={j?'#0c9cd1':'#00b6a8'}><path transform={'translate(0 '+y+')'} d="M24 0h17l6-12 10 24 8-12h41m70 0h70"/><circle cx="87" cy={y} r="4" fill="currentColor"/></g>)}<path d="M128 55h26m-26 12h26"/></g>}
 </svg>
}
function Mechanisms({de,core,set}:{de:boolean,core:number,set:(n:number)=>void}){
 const t=(a:string,b:string)=>de?b:a
 const [fault,F]=useState(false),[auto,A]=useState(true),[rot,R]=useState(0)
 useEffect(()=>A(!matchMedia('(prefers-reduced-motion: reduce)').matches),[])
 useEffect(()=>{F(false);R(0)},[core])
 const steps=[
 [t('Force & motion sensing','Kraft- und Bewegungssensorik'),t('How hard did the hand work?','Wie viel Arbeit hat die Hand geleistet?'),t('The glove would record force, finger travel and wrist angle together. Palm pressure would show shifts in contact. A therapist could compare effort across repetitions with the same range of motion.','Der Handschuh soll Kraft, Fingerweg und Handgelenkwinkel synchron erfassen. Handflächendruck zeigt Kontaktänderungen. So ließe sich der Aufwand bei gleichem Bewegungsumfang vergleichen.'),t('Constant force × travel','Konstante Kraft × Weg'),'10 N × 0.04 m = 0.40 J'],
 ['Passive Energy Lock',t('Can the mechanism move the hand?','Kann der Mechanismus die Hand bewegen?'),t('The hand turns a generator against resistance. A one-way electrical path is designed to block power flowing back to drive the hand. Fault tests must confirm that isolation.','Die Hand dreht einen Generator gegen Widerstand. Ein elektrischer Einwegpfad soll verhindern, dass Strom zurückfließt und die Hand antreibt. Fehlertests müssen diese Trennung bestätigen.'),t('Generator output + estimated losses','Generatorenergie + geschätzte Verluste'),'0.32 J + 0.08 J = 0.40 J'],
 ['NeuroWork',t('Do the readings agree?','Stimmen die Messungen überein?'),t('Compare work at the glove with independently measured electrical output plus estimated losses. A gap prompts a sensor and fit check. Agreement alone cannot establish voluntary muscle activation.','Die Arbeit am Handschuh wird mit separat gemessener elektrischer Energie plus geschätzten Verlusten verglichen. Bei Abweichung Sensoren und Sitz prüfen. Übereinstimmung allein belegt keine willkürliche Muskelaktivität.'),t('Glove / generator with losses','Handschuh / Generator mit Verlusten'),fault?t('0.40 J / 0.28 J · Review','0,40 J / 0,28 J · Prüfen'):t('0.40 J / 0.40 J · Match','0,40 J / 0,40 J · Gleich')]
 ]
 const [,title,desc,label,reading]=steps[core]
 return <div id="core-3d" tabIndex={-1} className="mech dark">
 <small>{t('Core technologies · 3D concept','Kerntechnologien · 3D-Konzept')}</small>
 <div className="mechTabs">{steps.map(([name],i)=><button key={i} aria-pressed={core===i} onClick={()=>{set(i);F(false);R(0)}}>0{i+1}　{name}</button>)}</div>
 <div className="mechGrid"><div><div className="machine"><View {...{core,fault,auto,rot}}/></div>
 <div className="stageLegend">{[t('Joint sensors · Rotate to see palm pads','Gelenksensoren · Drehen für Handflächenpolster'),t('Copper coils · Rotating magnetic core','Kupferspulen · Magnetrotor'),t('Top · Glove work / Bottom · Adjusted generator output','Oben · Arbeit am Handschuh / Unten · Korrigierte Generatorenergie')][core]}</div><div className="mechBtns">{core===0&&<button onClick={()=>R(rot===0?Math.PI:0)}>{rot===0?t('Show palm','Handfläche'):t('Reset view','Zurücksetzen')}</button>}{[RotateCcw,auto?Pause:Play,RotateCw].map((Icon,i)=><button key={i} aria-label={[t('Rotate left','Links drehen'),auto?t('Pause','Pause'):t('Play','Abspielen'),t('Rotate right','Rechts drehen')][i]} onClick={()=>i===1?A(!auto):R(rot+(i-1)*.52)}><Icon size={18}/></button>)}</div></div>
 <div aria-live="polite"><h3>{title}</h3><p>{desc}</p><div className="readout"><span>{label}</span><strong style={{color:fault?'#ffb56a':'#32e5cb'}}>{de?reading.replaceAll('.',','):reading}</strong></div>
 {core===2&&<button className="inject" onClick={()=>F(!fault)}>{fault?t('Restore reading','Messwert zurücksetzen'):t('Simulate a 0.12 J signal loss','Signalverlust von 0,12 J simulieren')}</button>}
 </div></div>
 <div className="mechNote">{t('Simulated values for one resisted stroke. The example assumes no net change in stored energy. All three technologies require validation.','Simulierte Werte für eine Bewegung gegen Widerstand bei unveränderter gespeicherter Energie. Alle drei Technologien müssen validiert werden.')}</div></div>
}
export default function Page(){
const [choice,choose]=useState(0)
const [layer,Layer]=useState(0),[de,D]=useState(false),[menu,M]=useState(false),[scroll,S]=useState(false),[auto,A]=useState(true),[point,P]=useState(0),[rot,R]=useState(0),[zoom,Z]=useState(1),[ex,E]=useState(false),[period,T]=useState(0),[region,W]=useState(0),[interest,I]=useState('Clinical'),[status,H]=useState(''),[legal,L]=useState(0),[row,Q]=useState(0)
let t=(a:string,b:string)=>de?b:a,ls=(a:string,b:string)=>t(a,b).split('|')
useEffect(()=>{
 const id=location.hash.slice(1)
 if(id && id!=='install') document.getElementById(id)?.scrollIntoView({behavior:'instant'})
},[])
useEffect(()=>{document.documentElement.lang=de?'de':'en'},[de])
useEffect(()=>{
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 function slide(event:MouseEvent){
  if(motion.matches || !(event.target instanceof Element))return
  const next=event.target.closest<HTMLElement>('.tabs > button, .coreNav > button, .mechTabs > button')
  const prev=next?.parentElement?.querySelector<HTMLElement>('button[aria-pressed=true]')
  if(!next || !prev || next===prev)return
  const from=prev.getBoundingClientRect()
  requestAnimationFrame(()=>{
   if(!next.isConnected || next.getAttribute('aria-pressed')!=='true')return
   const to=next.getBoundingClientRect()
   if(!to.width || !to.height)return
   const dx=from.left-to.left+(from.width-to.width)/2
   const start=Math.abs(from.top-to.top)<6
    ? 'translateX('+dx+'px) scaleX('+from.width/to.width+')'
    : 'scale(.94)'
   next.animate([{transform:start},{transform:'none'}],{
    duration:410,easing:'cubic-bezier(.2,.85,.23,1)',pseudoElement:'::before'
   })
  })
 }
 document.addEventListener('click',slide,true)
 return ()=>document.removeEventListener('click',slide,true)
},[])
useEffect(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const updateHeader=()=>S(scrollY>40)
 updateHeader()
 addEventListener('scroll',updateHeader,{passive:true})
 if(reduced.matches)A(false)
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue
   observer.unobserve(entry.target)
   if(reduced.matches || entry.boundingClientRect.top<60)continue
   entry.target.animate([
    {opacity:.25,transform:'translateY(15px)'},
    {opacity:1,transform:'translateY(0)'}
   ],{duration:620,easing:'cubic-bezier(.22,.75,.22,1)'})
  }
 },{rootMargin:'0px 0px 24px 0px'})
 document.querySelectorAll('section > h2, section > .story, .germanData > article, .patientLab, .ageTrend, .paired .scenePad').forEach(el=>observer.observe(el))
 return()=>{observer.disconnect();removeEventListener('scroll',updateHeader)}
},[])
let nav=ls('Product|Technology|Science|Applications|Company|Investors','Produkt|Technologie|Forschung|Anwendungen|Team|Investoren'),sim=t('Illustrative simulation · No patient data','Simulation · Keine Patientendaten'),partner=t('Partner With Us','Partner werden'),privacy=t('Privacy','Datenschutz')
let tabs=(labels:string[],val:number,fn:(i:number)=>void)=><div className="tabs">{labels.map((label,i)=><button key={i} aria-pressed={val===i} onClick={()=>fn(i)}>{label}</button>)}</div>
let metrics=(labels:string[],vals:any[])=><dl>{labels.map((l,i)=><div key={i}><dt>{l}</dt><dd>{vals[i]}</dd></div>)}</dl>
let parts=ls('Finger mechanisms|Wrist support|Force sensing|Joint encoders|Resistance cartridge|Energy verification|Processing electronics|Emergency release|Adjustable interface|Control module','Fingermechanik|Handgelenkstütze|Kraftsensorik|Gelenkgeber|Widerstandsmodul|Energieprüfung|Elektronik|Schnellöffnung|Passform|Steuergerät')
let desc=ls('Separate links follow each finger through flexion and extension.|The cuff provides a stable reference as the wrist moves.|A sensor at the hand interface would capture interaction force before transmission losses.|Joint angles provide a second description of the finger path.|An external generator would oppose movement through a removable cartridge.|Compare interface work with electrical output after accounting for losses.|A shared clock would align force, position and electrical samples.|A manual disconnect should release the load even during a power failure.|Adjustable straps and guides would accommodate different hand sizes.|An external unit would set resistance and record each trial.','Getrennte Glieder folgen jedem Finger beim Beugen und Strecken.|Die Manschette stabilisiert den Bezugspunkt am Handgelenk.|Ein Sensor an der Hand soll die Kraft vor Übertragungsverlusten erfassen.|Gelenkwinkel beschreiben zusätzlich den Fingerweg.|Ein externer Generator soll der Bewegung über eine Wechselkartusche entgegenwirken.|Mechanische Arbeit und elektrische Energie nach Verlustkorrektur vergleichen.|Eine gemeinsame Uhr synchronisiert Kraft, Position und elektrische Signale.|Eine manuelle Trennung soll die Last auch bei Stromausfall lösen.|Verstellbare Gurte und Führungen passen sich der Handgröße an.|Ein externes Gerät soll den Widerstand einstellen und Versuche aufzeichnen.')
let countries=ls('Germany|WHO European Region|Global','Deutschland|WHO-Region Europa|Weltweit')
let links=['https://www.schlaganfall-hilfe.de/fileadmin/files/SDSH/Presse/Downloads/2025_welt_schlaganfalltag_pressemeldung_spastik.pdf','https://www.who.int/europe/de/news/item/06-12-2022-nearly-400-million-people-across-europe-and-central-asia-need-rehabilitation-care-for-health-conditions-but-most-aren-t-getting-it--warns-who-europe','https://www.who.int/news-room/fact-sheets/detail/rehabilitation']
let logo=<a href="#home" className="logo" onClick={()=>M(false)}><svg width="37" height="36" viewBox="0 0 38 36" stroke="#27e2c9" strokeWidth="4" strokeLinecap="round">{[7,17,28,17,7].map((h,i)=><path key={i} d={'M'+(4+7*i)+' '+(18-h/2)+'v'+h}/>)}</svg>StrengthVerify</a>
return <><header className={scroll||menu?'solid':''}>{logo}<nav id="primary-nav" className={menu?'open':''}>{ls('Product|Demand|Solution|Investors|Science|Company','Produkt|Bedarf|Lösung|Investoren|Forschung|Team').map((l,i)=><a key={i} href={'#'+['product','demand','problem','investors','science','company'][i]} onClick={()=>M(false)}>{l}</a>)}</nav><div className="flex items-center gap-4"><Theme de={de}/><button className="lang" onClick={()=>D(!de)}><Globe size={16}/>{de?'EN':'DE'}</button><a className="btn small" href="#contact" onClick={()=>M(false)}>{partner}<ArrowUpRight size={17}/></a><button className="menu" aria-label={t("Menu","Menü")} aria-controls="primary-nav" aria-expanded={menu} onClick={()=>M(!menu)}>{menu?<X/>:<Menu/>}</button><span className="flag" role="img" aria-label={t("Germany","Deutschland")}/></div></header>
<main><div id="home" className="hero"><div className="visual"><div className="orbit"/><View hero de={de} layer={layer} auto={auto}/><div className="armCaption">{tabs(ls('Exoskeleton|Skin|Muscles & veins','Exoskelett|Haut|Muskeln & Venen'),layer,Layer)}<span>{layer===2?t('Muscle action & venous flow · Simulation','Muskelaktivität & Venenfluss · Simulation'):t('Full-arm concept · Drag to rotate','Armkonzept · Zum Drehen ziehen')}</span></div></div>
<div className="intro"><small><i/>{t('Deep tech · Hand & wrist robotics','Deep Tech · Hand- und Handgelenkrobotik')}</small>
<div className="origin"><b>{t("Made in Germany","Hergestellt in Deutschland")}</b><span>{t("Manufacturing target","Fertigungsziel")}</span></div><h1>{de?<>Genesung<br/>messbar machen.<br/><em>Statt vermuten.</em></>:<>Recovery should<br/>be measured.<br/><em>Not assumed.</em></>}</h1>
<p>{t('StrengthVerify is developing a hand and wrist rehabilitation glove to measure how much work patients do on their own.','StrengthVerify entwickelt ein tragbares Reha-System für Hand und Handgelenk. Es soll messen, wie viel Arbeit eine Person während der Therapie selbst leistet.')}</p>
<div className="vision"><strong>{t('Our vision','Unsere Vision')}</strong>{t('Help people regain independent use of their whole hand, from opening their fingers to holding and releasing a cup.','Menschen dabei helfen, ihre ganze Hand wieder selbstständig zu nutzen – vom Öffnen der Finger bis zum Greifen und Loslassen einer Tasse.')}</div>
<div className="actions"><a className="btn" href="#product">{t('Explore the product','Produkt entdecken')}<ArrowRight size={18}/></a><a href="#contact" className="btn outline" onClick={()=>I('Clinical')}>{t('Become a Clinical Partner','Klinikpartner werden')}<ArrowUpRight size={17}/></a></div></div>
<div className="foot"><a href="#product"><ArrowDown size={16}/>{t('Scroll to explore','Weiter scrollen')}</a><span>{t('Product concept  /  Currently in development','Produktkonzept  /  In Entwicklung')}<button aria-label={auto?'Pause':'Play'} onClick={()=>A(!auto)}>{auto?<Pause size={15}/>:<Play size={15}/>}</button></span></div></div>
<section className="dark" id="product"><div className="story flip"><div><small>01 / {nav[0]}</small><h2>{t('A rehabilitation glove for fingers, palm and wrist.','Ein Reha-Handschuh für Finger, Handfläche und Handgelenk.')}</h2><p>{t('The design combines finger motion, wrist support and proposed palm pressure sensing to study how a person grasps and releases objects.','Der Entwurf kombiniert Fingerbewegung, Handgelenkstütze und geplante Druckmessung an der Handfläche, um Greifen und Loslassen zu untersuchen.')}</p><a className="source" href="#questions">{t('Five questions about StrengthVerify ↓','Fünf Fragen zu StrengthVerify ↓')}</a><br/><a className="source" href={de?"/research.html?lang=de":"/research.html"}>{t("Research & validation","Forschung & Validierung")} ↗</a><br/><a className="source" href="#sensors">{t("Explore sensors and innovation","Sensoren und Innovation entdecken")} ↓</a><br/><a className="source" href="#fit">{t("3D fitting guide","3D-Anlegehilfe")} ↓</a><br/><a className="source" href="#recovery">{t("How strength training could work","So könnte Krafttraining funktionieren")} ↓</a><br/><a className="source" href="#palm">{t('Explore palm sensing','Handflächensensorik erkunden')} ↓</a></div><Reference de={de} pic={0}/></div><Fit de={de}/><h3 className="mt-12">{t("Explore the 4D hand","4D-Hand erkunden")}</h3>
<div className="grid2"><div>
<HandCycle de={de} explode={ex} rot={rot} zoom={zoom}>{parts.map((n,i)=><button key={i} className={point===i?'chosen':''} style={{left:[47,50,29,60,78,84,66,33,19,88][i]+'%',top:[11,82,28,24,80,66,46,74,55,92][i]+'%'}} title={n} onClick={()=>P(i)}>{i+1}</button>)}</HandCycle>
<div className="tabs">{[RotateCcw,RotateCw,Minus,Plus,Layers].map((Icon,i)=><button key={i} aria-label={['↶','↷','−','+',t('Explode','Zerlegen')][i]} onClick={()=>[()=>R(rot-.5),()=>R(rot+.5),()=>Z(Math.max(.55,zoom-.2)),()=>Z(Math.min(2,zoom+.2)),()=>E(!ex)][i]()}><Icon size={18}/>{i===4&&(ex?t('Assemble','Montieren'):t('Explode','Zerlegen'))}</button>)}</div></div>
<div><small>{t('Proposed architecture · schematic index','Entwurf · schematische Übersicht')}</small>{parts.map((n,i)=><div key={i} className="line"><button onClick={()=>P(i)} aria-expanded={point===i}>{String(i+1).padStart(2,'0')}　{n}<span>{i===point?'−':'+'}</span></button>{point===i&&<p>{desc[i]}</p>}</div>)}</div></div></section>
<section id="demand"><small>02 / {t('Demand','Bedarf')}</small><h2>{t('Rehabilitation demand in context.','Rehabilitationsbedarf im Überblick.')}</h2>{tabs(countries,region,W)}{region===0?<Germany de={de}/>:<>
<article><div className="regionTransition" key={region}><h2><Counter value={ls('≈270,000|394 million|2.4 billion','≈270.000|394 Millionen|2,4 Milliarden')[region]}/></h2><p>{ls('people experience stroke each year in Germany, including recurrent events.|people in the WHO European Region live with a condition requiring rehabilitation.|people live with a condition that may benefit from rehabilitation.','Menschen erleiden jährlich einen Schlaganfall in Deutschland, einschließlich erneuter Ereignisse.|Menschen in der WHO-Region Europa leben mit einer Erkrankung, die Rehabilitation erfordert.|Menschen könnten aufgrund ihrer Erkrankung von Rehabilitation profitieren.')[region]}</p><a className="source" href={links[region]}>{['Stiftung Deutsche Schlaganfall-Hilfe · 2025','WHO Europe · 2022','WHO · 2024'][region]} ↗</a></div></article>
</>}<p>{t('These populations overlap. The addressable robotics market depends on upper-limb impairment, eligibility and clinic purchasing decisions. Ageing and workforce shortages motivate research into supervised home use.','Diese Gruppen überschneiden sich. Der Robotikmarkt hängt von Armfunktion, Eignung und Beschaffung ab. Alterung und Fachkräftemangel motivieren Forschung zur betreuten Heimanwendung.')}</p>
</section>
<Care de={de}/><section id="problem"><small>03 / {t('Solution','Lösung')}</small><h2>{t('Measure the work behind the movement.','Die Arbeit hinter der Bewegung messen.')}</h2><Mechanisms de={de} core={choice} set={choose}/><p>{t('Compare an independent reach with a simulated reach assisted by a full arm robot. The moving labels follow the proposed sensors. Greater assisted movement alone does not demonstrate recovery.','Vergleichen Sie in der Simulation eine eigene Bewegung mit einer Bewegung mit Armroboter. Die Markierungen folgen den geplanten Sensoren. Mehr Bewegung mit Unterstützung allein belegt keine Erholung.')}</p>
<Patient de={de} Hand={Hand}/><p className="simNote">{t("Illustrative model with a constant 10 N load. Assistance comes from a separate simulated source. The contribution split is an input, not a clinical measurement.","Beispiel mit einer konstanten Last von 10 N. Die Hilfe stammt aus einer separaten simulierten Quelle. Die Anteile sind vorgegebene Simulationswerte.")}</p><a className="source" href="#technology">{t('What makes StrengthVerify different?','Was unterscheidet StrengthVerify?')} ↓</a></section>
<section id="technology"><small>{t('Proposed innovation','Geplante Innovation')}</small><h2>{t('What makes StrengthVerify different?','Was unterscheidet StrengthVerify?')}</h2>
<p>{t('Two repetitions can reach the same angle while the hand does different amounts of work. Our proposed innovation is to measure that work at the glove and check it against energy generated by the resistance mechanism.','Bei gleichem Endwinkel kann die Hand unterschiedlich viel Arbeit leisten. Wir wollen diese Arbeit am Handschuh messen und mit der im Widerstandsmodul erzeugten Energie abgleichen.')}</p>
<div className="story"><div><h3>{t("Where the check has limits","Grenzen der Prüfung")}</h3><p>{t('Matching signals cannot prove voluntary effort. We plan to introduce known sensor errors and compare missed faults and false alarms with a single-sensor setup.','Übereinstimmende Signale belegen keine willentliche Aktivierung. Geplant sind gezielte Sensorfehler und ein Vergleich übersehener Fehler und Fehlalarme mit einem Einzelsensor.')}</p></div><Reference de={de} pic={5}/></div>
<Core de={de}/><div className="grid2"><Balance de={de}/>
<article><h3>{t('Real-time measurement','Echtzeitmessung')}</h3>{ls('Force|Position|Joint motion|Energy|Optional EMG','Kraft|Position|Gelenkbewegung|Energie|Optionales EMG').map((x,i)=><div className="signal" key={x}>{x}<svg viewBox="0 0 220 22"><polyline stroke="#00998f" fill="none" points={Array.from({length:220},(_,k)=>k+','+(11+Math.sin(k*(i+1)*.08)*9*Math.sin(k*.024))).join(' ')}/></svg></div>)}<p>{t('Millisecond sampling could reveal changes in force, consistency and signal quality. Fatigue indicators require validation.','Millisekundenwerte sollen Kraftverlauf, Konstanz und Signalqualität zeigen. Ermüdungsindikatoren müssen validiert werden.')}</p></article></div></section>
<section className="dark" id="twin"><div className="story flip"><div><small>{sim}</small><h2>{t('Every movement tells a story.','Jede Bewegung erzählt eine Geschichte.')}</h2></div><Reference de={de} pic={4}/></div>
<Studio de={de} Hand={Hand}/></section><Palm de={de}/><Recovery de={de}/>
<section id="comparison"><small>{t('Robotic rehabilitation','Robotische Rehabilitation')}</small>
<h2>{t('How much work did the patient do?','Wie viel Arbeit hat der Patient selbst geleistet?')}</h2>
<p>{t('Existing robots already assist movement and measure performance. StrengthVerify aims to quantify the patient’s own work during movement. Our first test will use a wrist and one finger on a bench.','Heutige Roboter unterstützen Bewegungen und erfassen die Leistung. StrengthVerify soll die Eigenarbeit während der Bewegung messen. Der erste Prüfstand umfasst ein Handgelenk und einen Finger.')}</p>
{tabs(peers.map(p=>p[0]),row,Q)}
<article className="peerReview" key={row} aria-live="polite">

{peers[row][de?3:2].split('|').map((value,i)=><div key={i}><b>{ls('Clinical focus|Documented capability|StrengthVerify research question','Einsatzbereich|Dokumentierte Funktion|Forschungsfrage von StrengthVerify')[i]}</b><span>{value}</span></div>)}
<div><b>{t('StrengthVerify test','StrengthVerify-Prüfung')}</b><span>{ls('Compare force × travel against an independent reference over 40 mm.|Measure residual force before and after uncoupling the motor.|Compare load readings with the recorded motor contribution in a controlled bench trial.|Repeat the same loads ten times and report the spread and drift.','Kraft × Weg über 40 mm mit einer unabhängigen Referenz vergleichen.|Restkraft vor und nach dem Auskuppeln des Motors messen.|Lastmessung im Prüfstandversuch mit dem aufgezeichneten Motoranteil vergleichen.|Gleiche Lasten zehnmal wiederholen und Streuung sowie Drift ausweisen.')[row]}</span></div>
<a className="source" href={peers[row][1]} target="_blank" rel="noopener noreferrer">{t('Manufacturer documentation','Herstellerangaben')} ↗</a>
</article>
<p className="simNote">{t('Selected for overlap in hand and arm therapy. StrengthVerify is in development. No head-to-head tests have been conducted.','Auswahl nach Überschneidungen in der Hand- und Armtherapie. StrengthVerify ist in Entwicklung. Direkte Vergleichstests stehen noch aus.')}</p></section>
<section className="mint" id="applications"><div className="story"><div><small>{nav[3]}</small><h2>{t('Designed for the journey back to independence.','Für den Weg zurück zur Selbstständigkeit.')}</h2><p>{t('Open the hand. Pick up a key. Button a shirt. These everyday tasks guide the design. Initial research would focus on people who can still initiate movement after stroke.','Die Hand öffnen, einen Schlüssel aufnehmen, ein Hemd zuknöpfen. Solche Alltagshandlungen prägen den Entwurf. Erste Studien sollen Menschen mit willkürlicher Restbewegung nach Schlaganfall einbeziehen.')}</p></div><Reference de={de} pic={1}/></div>
{ls('Stroke · opening the fingers around a cup|Peripheral nerve injury · turning a key|Hand and wrist injury · writing with a pen|Age-related weakness · holding a bottle|Sports rehabilitation · controlled release','Schlaganfall · Finger um eine Tasse öffnen|Nervenverletzung · Schlüssel drehen|Handverletzung · mit einem Stift schreiben|Altersbedingte Schwäche · Flasche halten|Sportrehabilitation · kontrolliert loslassen').map((x,i)=><div className="line" key={x}>0{i+1}　　 {x}</div>)}</section>
<section><small>{t('Example progress report · Simulated data','Beispielbericht · Simulierte Daten')}</small><h2>{t('Make progress visible.','Fortschritte sichtbar machen.')}</h2>
{tabs(ls('Single session|7 days|30 days|90 days','Einzelsitzung|7 Tage|30 Tage|90 Tage'),period,T)}
<div className="grid2"><article><h3>{t('Research concept · Case A','Forschungsentwurf · Fall A')}</h3><Hand sel={1} bend={.55}/>{metrics(ls('Range|Consistency|Fatigue signal|Signal check','Umfang|Konstanz|Ermüdung|Signalprüfung'),['60°',[94,91,88,84][period]+'%',t('Late force drop','Kraftabfall'),t('Review rep 6','Wdh. 6 prüfen')])}</article><article><h3>{period?t('Work per repetition · J by session','Arbeit pro Wiederholung · J je Sitzung'):t('Force · N by sample','Kraft · N pro Messpunkt')}</h3><Graph data={period?Array.from({length:[1,4,12,32][period]},(_,i)=>.32-.005*([1,4,12,32][period]-i)+.014*Math.sin(i*2)):[0,2,4,6,7,8,7.8,7,6,4,1,0]}/><h3>{t('Session history','Verlauf')}</h3>{metrics(['A · 60°','B · 60°'],['0.18 J','0.32 J'])}<p>{t('Same range, more independent work in B. Check the sensor warning before interpreting this change.','Gleicher Umfang, mehr Eigenarbeit in B. Vor der Interpretation das Sensorsignal prüfen.')}</p></article></div></section>
<section className="dark" id="science"><div className="story flip"><div><small>{nav[2]}</small><h2>{t('What will we test first?','Was prüfen wir zuerst?')}</h2><p>{t('Proposed validation programme. No clinical results are available.','Geplantes Prüfprogramm. Klinische Ergebnisse liegen noch nicht vor.')}</p></div><Reference de={de} pic={3}/></div>
<Evidence de={de}/>
<p>{t('Safety work will examine release under load, joint limits and failure modes. We welcome clinicians to help define meaningful endpoints.','Sicherheitsprüfungen betreffen Entriegelung unter Last, Gelenkgrenzen und Fehlerfälle. Wir suchen klinische Partner für die Definition von Endpunkten.')}</p>
<a className="source" href="https://pubmed.ncbi.nlm.nih.gov/42097872/">{t('Related research · Upper limb use during stroke rehabilitation','Fachliteratur · Armgebrauch in der Schlaganfallrehabilitation')} ↗</a><br/><a href="#contact" className="btn" onClick={()=>I('Research')}>{t('Collaborate on Research','Forschungspartner werden')} ↗</a></section>
<Case de={de} select={I}/><ResearchQuestions de={de}/><section id="investors">
<small>{t("For investors · Pre-seed","Für Investoren · Pre-Seed")}</small><h2>{t("Help us build the first test rig.","Finanzierung für den ersten Prüfstand.")}</h2><p>{t("We’re seeking early-stage investors in rehabilitation robotics. Funding would support a single-finger and wrist demonstrator, calibrated reference equipment and tests of how accurately we can distinguish applied force from robotic assistance.","Wir suchen Frühphaseninvestoren für Rehabilitationsrobotik. Mit der Finanzierung wollen wir den Prüfstand für einen Finger und das Handgelenk bauen, kalibrierte Referenzgeräte beschaffen und prüfen, wie genau sich aufgebrachte Kraft und Roboterhilfe unterscheiden lassen.")}</p>
<div className="sv-invest-links">
<a href="/StrengthVerify-Pitch.pdf">{t("View investor deck (PDF) ↗","Präsentation öffnen (PDF) ↗")}</a>
<a href="#contact" onClick={()=>I("Investor")}>{t("Discuss investing →","Investition besprechen →")}</a>
<a href="#investment">{t("Proposed pricing","Geplante Preise")}</a>
<a href="#questions">{t("Validation FAQ","Fragen zur Validierung")}</a>
</div><small>{t('Proposed business model','Geplantes Geschäftsmodell')}</small><h3>{t('Designed for scalable rehabilitation.','Rehabilitation mit Wachstumsperspektive.')}</h3>
<div className="flow">{ls('Researchers|Hospitals|Rehab centres|Therapists|Patients','Forschung|Kliniken|Reha-Zentren|Therapeuten|Patienten').map((x,i)=><b key={i} style={{animationDelay:i*.45+'s'}}>{x}</b>)}</div>
<p>{t('Start with research partnerships and clinic installations. Device sales could be paired with software subscriptions, maintenance and calibration. Home programmes would follow separate safety and usability studies.','Forschung und Klinikinstallationen stehen am Anfang. Softwareabos, Wartung und Kalibrierung könnten Geräteverkäufe ergänzen. Heimprogramme benötigen eigene Sicherheits- und Gebrauchstests.')}</p><Market de={de}/></section>
<Lens de={de} investor={()=>I("Investor")}/><section id="company" className="mint"><small>Reutlingen · {t('Germany','Deutschland')}</small><h2>{t('Where engineering meets rehabilitation.','Technik trifft Rehabilitation.')}</h2><div className="grid2 expertise">{[
['Bhavithra Andavar',t('Software and systems engineering','Software- und Systemtechnik'),t('Bhavithra focuses on data acquisition software and system integration. Her work connects sensor readings to the software that aligns force and position data for each repetition.','Bhavithra arbeitet an der Messdatenerfassung und Systemintegration. Sie verbindet die Sensorik mit der Software, die Kraft und Position für jede Wiederholung zeitlich abgleicht.'),'bhavithra-andavar-674190263'],
['Laura Armando',t('Mechanical design and prototyping','Mechanische Konstruktion und Prototypenbau'),t('Laura focuses on the wearable mechanics and test fixtures. Her design work addresses how the wrist support and finger guides fit the hand and how to hold components in place for repeatable bench tests.','Laura entwickelt die tragbare Mechanik und Prüfvorrichtungen. Im Mittelpunkt stehen die Passform der Handgelenkstütze und Fingerführungen sowie die reproduzierbare Befestigung von Bauteilen am Prüfstand.'),'laura-armando-1b01942a3'],
['Justin Schneller',t('Physiotherapy and functional assessment','Physiotherapie und Funktionsprüfung'),t('Justin brings a physiotherapy perspective to exercise selection and therapy workflows. He helps define how to compare device measurements with everyday hand tasks such as grasping and releasing a cup.','Justin bringt die physiotherapeutische Perspektive in die Übungsauswahl und die Therapieabläufe ein. Er hilft festzulegen, wie sich Messwerte mit Alltagsaufgaben wie dem Greifen und Loslassen einer Tasse vergleichen lassen.'),'justin-schneller-0998a4329'],
['Rahil',t('Electronics','Elektronik'),t('Rahil is responsible for electronics for the planned finger and wrist demonstrator.','Rahil ist für die Elektronik des geplanten Finger- und Handgelenkprüfstands zuständig.'),''],
['Rahul Arora',t('Co-founder · Business strategy and finance','Mitgründer · Strategie und Finanzen'),t('Rahul leads product strategy with a focus on palm sensing and rehabilitation after nerve, muscle and soft-tissue injuries. He applies his economics and finance background to the business model. He evaluates the proposed price against clinic utilisation, leads fundraising and develops clinical and commercial partnerships.','Rahul leitet die Produktstrategie mit Fokus auf Handflächensensorik und Rehabilitation nach Nerven-, Muskel- und Weichteilverletzungen. Er nutzt seine Kenntnisse in Wirtschaft und Finanzen für das Geschäftsmodell. Er prüft den geplanten Preis anhand der Auslastung in Kliniken, leitet die Finanzierung und baut klinische und wirtschaftliche Partnerschaften auf.'),'rahul-arora-11888b1b1']
].map(([name,role,bio,profile])=><div key={name} className="line"><h3>{name}</h3><strong>{role}</strong><p>{bio}</p>{profile&&<a aria-label={name+' LinkedIn'} href={'https://www.linkedin.com/in/'+profile}>LinkedIn ↗</a>}</div>)}</div><div className="grid2 partnerships">
<div className="line"><small>{t('Academic contacts','Wissenschaftliche Kontakte')}</small><h3><a href="https://www.utn.de/person/prof-dr-simone-kager/">Prof. Dr. Simone Kager ↗</a></h3><p>{t('University of Technology Nuremberg · Assistive and rehabilitation robotics','Technische Universität Nürnberg · Assistenz- und Rehabilitationsrobotik')}</p><a href="https://www.linkedin.com/in/simone-kager-720411193" aria-label="Simone Kager LinkedIn">LinkedIn ↗</a><h3><a href="https://www.reutlingen-university.de/person/gernot-schullerus">Prof. Dr.-Ing. Gernot Schullerus ↗</a></h3><p>{t('Reutlingen University · Professor of Electric Drives and Scientific Director of the Reutlingen Research Institute. His research focuses on electric drive control, power electronics and diagnostics.','Hochschule Reutlingen · Professor für Elektrische Antriebe und wissenschaftlicher Leiter des Reutlingen Research Institute. Seine Forschungsschwerpunkte sind Antriebsregelung, Leistungselektronik und Diagnostik.')}</p><a href={de?'https://www.tec.reutlingen-university.de/personen-detailseite/gernot-schullerus':'https://www.tec.reutlingen-university.de/en/personen-detailseite/gernot-schullerus'}>{t('Research profile','Forschungsprofil')} ↗</a><h3><a href="https://www.tec.reutlingen-university.de/unsere-fakultaet/personenverzeichnis/personen-detailseite/antonio-notholt">Prof. Dr.-Ing. Antonio Notholt ↗</a></h3><p>{t('Reutlingen University · Professor of Control Engineering. His work includes control of mechatronic systems, model-based controller design, adaptive control and energy management.','Hochschule Reutlingen · Professor für Regelungstechnik. Seine Arbeitsgebiete umfassen die Regelung mechatronischer Systeme, modellbasierte Reglerentwicklung, adaptive Regelung und Energiemanagement.')}</p><a href="https://de.linkedin.com/in/profnotholt" aria-label="Antonio Notholt LinkedIn">LinkedIn ↗</a></div>
<div className="line" id="pilot"><small>{t('Clinical pilot · Planning stage','Klinisches Pilotprojekt · Planung')}</small><h3>{t('Help design the first pilot','Die erste Pilotstudie mitgestalten')}</h3>
<p>{t('We aim to interview 15 physiotherapists and 5 rehabilitation physicians across 10 centres, then seek 3–5 letters of intent and 2 development partners. These are outreach targets.','Unser Ziel sind Gespräche mit 15 Physiotherapeuten und 5 Rehaärzten an 10 Zentren. Danach streben wir 3–5 Absichtserklärungen und 2 Entwicklungspartner an.')}</p>
<p>{t('Tell us your clinic type and one hand task you want to assess. We will discuss your workflow, review a simulated report together and agree on a feasibility plan. Please omit patient details.','Nennen Sie die Art Ihrer Einrichtung und eine Handaufgabe. Gemeinsam besprechen wir den Ablauf, prüfen einen simulierten Bericht und planen die Machbarkeitsstudie. Bitte keine Patientendaten angeben.')}</p>
<a className="btn" href="#contact" onClick={()=>I('Clinical')}>{t('Discuss a pilot','Pilotprojekt besprechen')} ↗</a></div>
</div></section>
<section id="contact"><small>{t('Contact','Kontakt')}</small><h2>{t('Help shape the future of measurable recovery.','Gestalten Sie messbare Genesung mit.')}</h2><div className="grid2"><div>{ls('Investor deck|Become a Clinical Partner|Discuss Engineering Collaboration','Investorenpräsentation|Klinikpartner werden|Technische Zusammenarbeit').map((x,i)=><div className="line" key={x}>{i===0?<a className="source" download href="/StrengthVerify-Pitch.pdf">{t('Download investor deck · PDF, 806 KB','Investorenpräsentation herunterladen · PDF, 806 KB')}</a>:<button onClick={()=>I(['Investor','Clinical','Engineering'][i])}>{x} <ArrowRight size={18}/></button>}<p>{ls('Discuss the development plan and commercial opportunity.|Define usability needs and future study endpoints.|Explore sensing, mechanics and embedded systems.','Entwicklung und Marktchancen besprechen.|Bedienbarkeit und Studienziele definieren.|Sensorik, Mechanik und eingebettete Systeme entwickeln.')[i]}</p></div>)}</div>
<form autoComplete="off" onSubmit={e=>(window as any).submitStrengthVerify(e,H,t)}>
<p>{t('Business enquiries only. Please omit patient and health data.','Nur geschäftliche Anfragen. Keine Patienten- oder Gesundheitsdaten.')}</p>
<a className="source" href="mailto:strengthverifyinfo@gmail.com">{t('Email StrengthVerify','StrengthVerify per E-Mail kontaktieren')}</a>
{['name','organisation','email'].map((x,i)=><label key={x}>{ls('Full name|Organisation|Professional email|Country','Vollständiger Name|Organisation|Geschäftliche E-Mail|Land')[i]}<input name={x} type={i===2?'email':'text'} maxLength={i===0?120:150} required/></label>)}<input hidden name="website"/><label>{t('Interest','Interesse')}<select name="interest" value={interest} onChange={e=>I(e.target.value)}>{['Investor','Clinical','Engineering','Research','Demo','Physiotherapy','Careers'].map((s,i)=><option value={s} key={s}>{ls('Investment|Clinical partnership|Engineering|Research|Demo request|Physiotherapy|Careers','Investition|Klinikpartnerschaft|Technik|Forschung|Demo anfragen|Physiotherapie|Karriere')[i]}</option>)}</select></label><label>{t('Message · Please omit health information','Nachricht · Keine Gesundheitsdaten eingeben')}<textarea name="message" required minLength={5} maxLength={1950}/></label><label><input type="checkbox" name="consent" required/> {t('I agree to 90 days of database storage and forwarding to the StrengthVerify Gmail inbox to answer my enquiry.','Ich willige in die Speicherung für 90 Tage in der Datenbank und die Weiterleitung an das Gmail-Postfach von StrengthVerify zur Beantwortung meiner Anfrage ein.')}</label>
<button type="button" className="source" onClick={()=>L(1)}>{privacy}</button><br/><button className="btn">{t('Send enquiry','Anfrage senden')} ↗</button><p role="status">{status}</p></form></div></section>
<Europe de={de}/></main>
<footer><a className="source" href="#install">{t("Install on device","Auf Gerät installieren")}</a>　<Share de={de}/>　<a href="/inbox.html" target="_blank" rel="noopener noreferrer">Admin</a>　<a className="source" href="#eu">{t("EU regulatory plan","EU-Regulierungsplan")} ↑</a><p>{t('StrengthVerify is currently under development. The 3D model and simulations illustrate proposed concepts. Photos and diagrams are external references. Clinical effectiveness and performance have not yet been established.','StrengthVerify befindet sich in Entwicklung. 3D-Modell und Simulationen zeigen Konzepte. Fotos und Diagramme zeigen externe Beispiele. Klinische Wirksamkeit und Leistung sind noch nicht belegt.')}</p><button onClick={()=>L(1)}>{privacy}</button>　<button onClick={()=>L(2)}>Impressum</button></footer>
{legal>0&&<dialog ref={d=>{if(d&&!d.open)d.showModal()}} onClose={()=>L(0)}><button aria-label="Close" onClick={()=>L(0)}><X/></button><h3>{legal===1?privacy:'Impressum'}</h3><p>{legal===1?t('Rahul Arora processes the information you submit to respond to your enquiry with your consent. Business enquiries are processed by an OpenAI automation and forwarded to our shared Gmail inbox. Email copies are separate from database expiry. Supabase stores it in Frankfurt for 90 days, with hourly expiry checks. Encrypted snapshots are rotated after seven days. To withdraw consent or request access, correction or deletion, email strengthverifyinfo@gmail.com. Please omit health data. GitHub Pages hosts this site. It uses Cloudflare Web Analytics and remembers your theme locally.','Rahul Arora verarbeitet Ihre Angaben mit Ihrer Einwilligung zur Beantwortung Ihrer Anfrage. Eine OpenAI-Automatisierung leitet geschäftliche Anfragen an unser gemeinsames Gmail-Postfach weiter. Die Löschfrist der Datenbank gilt nicht für E-Mail-Kopien. Supabase speichert sie in Frankfurt für 90 Tage. Die Löschung wird stündlich geprüft. Verschlüsselte Sicherungen werden nach sieben Tagen ausgetauscht. Für Widerruf, Auskunft, Berichtigung oder Löschung schreiben Sie an strengthverifyinfo@gmail.com. Bitte keine Gesundheitsdaten eingeben. Die Seite nutzt GitHub Pages und Cloudflare Web Analytics und speichert Ihre Designwahl lokal.'):t('StrengthVerify · Research project in Reutlingen, Germany. Provider identity, service address and official contact details are pending confirmation for publication.','StrengthVerify · Forschungsprojekt in Reutlingen. Anbieter, ladungsfähige Anschrift und Kontaktangaben müssen noch bestätigt werden.')}</p></dialog>}</>}
