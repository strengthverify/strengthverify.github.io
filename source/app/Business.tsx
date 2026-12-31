'use client'
import {Workflow,systemPrice} from './Planning'
import Glove,{Robot} from './Glove'
import {useEffect,useState} from 'react'
export function Case({de,select}:{de:boolean,select:(s:string)=>void}){
const [daily,D]=useState(6),[days,Y]=useState(220),[years,L]=useState(5),[cost,C]=useState(0),[audience,A]=useState(0)
const t=(a:string,b:string)=>de?b:a
const [benefit,B]=useState(0)
const price=systemPrice,n=daily*days*years,annual=benefit*daily*days-cost
const fmt=(x:number,k=0)=>x.toLocaleString(de?'de-DE':'en-IE',{style:'currency',currency:'EUR',minimumFractionDigits:k,maximumFractionDigits:k})
const range=(title:string,v:number,set:(v:number)=>void,min:number,max:number,step=1)=><label>{title}<b style={{float:'right'}}>{v}</b><input type="range" min={min} max={max} step={step} value={v} onChange={e=>set(+e.target.value)}/></label>
return <section id="investment" className="case">
<small>{t('04 / Pricing · Research and development','04 / Preis · Forschung und Entwicklung')}</small>
<div className="casehead"><h2>{t('What would the system cost?','Was soll das System kosten?')}</h2><div><strong>{fmt(price)}</strong>{t('Proposed price per system','Geplanter Preis pro System')}<span className="vatNote">{t('Includes estimated 19% German VAT','Inkl. voraussichtlich 19 % MwSt.')}<br/>{fmt(price/1.19,2)} {t('net','netto')} + {fmt(price-price/1.19,2)} {t('VAT','MwSt.')}</span></div></div>
<div className="tabs">{[t('Clinic buyer','Klinikeinkauf'),t('Investor','Investor')].map((x,i)=><button key={i} aria-pressed={i===audience} onClick={()=>A(i)}>{x}</button>)}</div>
<div className="grid2"><div>{audience===0?<><Workflow de={de}/>
<a className="source" href="#problem">{t('Compare two movements','Zwei Bewegungen vergleichen')} ↑</a></>:<>
<h3>{t('What could make it hard to copy?','Was könnte die Nachahmung erschweren?')}</h3><p>{t('The engineering bet is that a mechanically isolated resistance cartridge and calibrated energy checks can catch misleading readings that a single sensor misses. The test is whether that advantage survives real use.','Eine mechanisch isolierte Widerstandskartusche und kalibrierte Energieprüfungen sollen Messfehler erkennen, die einem einzelnen Sensor entgehen. Dieser Vorteil muss sich im Alltag bewähren.')}</p>
{[t('Bench evidence · Compare missed faults and false alarms against a single sensor.','Prüfstand · Übersehene Fehler und Fehlalarme mit einem Einzelsensor vergleichen.'),t('Clinical evidence · Test repeatability, setup time and effects on decisions.','Klinik · Wiederholbarkeit, Rüstzeit und Einfluss auf Entscheidungen prüfen.'),t('Commercial evidence · Obtain supplier quotes, validate service costs and test willingness to pay in paid pilots.','Markt · Lieferangebote einholen, Servicekosten prüfen und Zahlungsbereitschaft mit bezahlten Pilotversuchen testen.')].map(x=><div className="line" key={x}>{x}</div>)}
<a className="source" href="#engineering">{t('Inspect the measurement check','Messprüfung ansehen')} ↑</a></>}
<br/><a className="source" href="#investors">{t("Market and business model","Markt und Geschäftsmodell")} ↓</a><br/><a className="btn" href="#contact" onClick={()=>select(audience?'Investor':'Clinical')}>{audience?t('Request investor deck','Präsentation anfragen'):t('Discuss a pilot','Pilotprojekt besprechen')} ↗</a></div>
<article className="economics"><small>{t('Illustrative clinic economics','Beispielrechnung für Kliniken')}</small>
<strong aria-live="polite">{fmt((price+cost*years)/n,2)}</strong>{t(' per session',' pro Sitzung')}
{range(t('Sessions per day','Sitzungen pro Tag'),daily,D,1,16)}
{range(t('Operating days per year','Betriebstage pro Jahr'),days,Y,100,300,5)}
{range(t('Years in use','Nutzungsjahre'),years,L,1,10)}
{range(t('Other annual costs (€)','Weitere jährliche Kosten (€)'),cost,C,0,15000,250)}
<p>{fmt(price)} + {fmt(cost*years)} {t('over','auf')} {n.toLocaleString(de?'de-DE':'en-IE')} {t('sessions','Sitzungen')}</p>
{range(t('Estimated savings per session (€)','Geschätzte Ersparnis je Sitzung (€)'),benefit,B,0,50,0.5)}
<div aria-live="polite">
<p>{t('Annual savings after costs','Jährliche Nettoersparnis')} · {fmt(annual)}</p>
<p>{t('Simple payback','Amortisationszeit')} · {annual>0?(price/annual).toFixed(1).replace('.',de?',':'.')+t(' years',' Jahre'):t('No payback at these inputs','Keine Amortisation bei diesen Werten')}</p>
<p>{t('Estimated return over the selected period','Geschätzte Rendite über die Nutzungsdauer')} · {Math.round(100*(annual*years-price)/price)}%</p>
</div>
<p>{t('Enter only savings your clinic could realise. Include service, software and extra staff time in annual costs. No measured savings are available. This simple model excludes financing, resale and reimbursement.','Nur realisierbare Einsparungen ansetzen. Service, Software und zusätzlichen Personalaufwand als Jahreskosten erfassen. Gemessene Einsparungen liegen noch nicht vor. Finanzierung, Wiederverkauf und Erstattung bleiben unberücksichtigt.')}</p></article></div></section>}
export function Balance({de}:{de:boolean}){
const [fault,F]=useState(0)
const t=(a:string,b:string)=>de?b:a
const joule=(x:number)=>x.toFixed(3).replace('.',de?',':'.')+' J'
return <article id="engineering"><small>{t('NeuroWork · Interactive bench simulation','NeuroWork · Interaktive Prüfstandsimulation')}</small><h3>{t('Can you spot the missing energy?','Wo fehlt Energie?')}</h3>
<p>{t('In this example, a test rig pulls with 10 N over 40 mm. That delivers 0.400 J. Change only the electrical reading and watch the two measurements drift apart.','Im Beispiel zieht ein Prüfstand mit 10 N über 40 mm. Das ergibt 0,400 J. Verändern Sie nur den elektrischen Messwert und beobachten Sie die Abweichung.')}</p>
{[t('Mechanical input','Mechanische Arbeit'),t('Electrical output + estimated losses','Elektrische Energie + geschätzte Verluste')].map((x,i)=><div className="track" key={i}>{x}<b>{joule(i?.4-fault*.004:.4)}</b><div>{i?<><span style={{width:76-fault+'%'}}/><span style={{width:'24%',background:'#66899b'}}/></>:<span style={{width:'100%'}}/>}</div></div>)}
<label>{t('Simulated energy shortfall','Simulierte Energielücke')} · {fault}%<input type="range" min="0" max="60" value={fault} onChange={e=>F(+e.target.value)}/></label>
<div className="tabs"><button onClick={()=>F(30)}>{t('Inject fault','Fehler simulieren')}</button><button onClick={()=>F(0)}>{t('Reset','Zurücksetzen')}</button></div>
<strong aria-live="polite">{fault?t('Review discrepancy','Abweichung prüfen'):t('Balanced','Ausgeglichen')} · Δ {joule(fault*.004)}</strong>
<p>{t('Teal shows measured energy. Grey represents assumed losses of 0.096 J. Real thresholds need calibration. A mismatch alone cannot identify its cause.','Türkis zeigt Messwerte. Grau steht für angenommene Verluste von 0,096 J. Reale Grenzwerte erfordern Kalibrierung. Die Abweichung allein erklärt ihre Ursache nicht.')}</p></article>}
export function Fit({de}:{de:boolean}){
 const [step,S]=useState(0),[future,F]=useState(false)
 const [innovation,I]=useState(false),[scene,view]=useState(0),[fault,setFault]=useState(false)
 useEffect(()=>{
   const showRoadmap=()=>{if(location.hash==='#fit'){F(false);I(false);S(0);view(0)}if(['#roadmap','#full-hand','#sensors'].includes(location.hash)){I(location.hash==='#sensors');view(0);F(true);S(location.hash==='#full-hand'?2:3);document.getElementById('fit')?.scrollIntoView()}}
   showRoadmap()
   window.addEventListener('hashchange',showRoadmap)
   return ()=>window.removeEventListener('hashchange',showRoadmap)
 },[])
 const t=(a:string,b:string)=>de?b:a
 const names=future?t('Wrist + index|Three digits|Full hand|Arm and elbow','Handgelenk + Zeigefinger|Drei Finger|Ganze Hand|Arm und Ellenbogen'):t('Align the frame|Close the wrist cuff|Secure the finger guides|Release the glove','Handposition|Manschette|Fingerführungen|Öffnung')
 const notes=future?t('First isolate the index finger and wrist. Test whether known loads can be measured consistently across different wrist positions.|Add the thumb and middle finger for pinch and release. Measure whether moving one digit distorts another channel.|Extend the design to all five digits and the wrist. Study coordinated opening, grasp and release across different hand sizes.|Study how the elbow bends and the forearm turns as the hand reaches for a cup, lifts it and sets it down.','Zunächst Zeigefinger und Handgelenk isolieren. Bekannte Lasten bei unterschiedlichen Handgelenkstellungen wiederholt messen.|Daumen und Mittelfinger für den Präzisionsgriff ergänzen. Prüfen, ob ein Finger die Messung eines anderen beeinflusst.|Alle fünf Finger und das Handgelenk einbeziehen. Öffnen, Greifen und Loslassen bei unterschiedlichen Handgrößen untersuchen.|Untersuchen, wie sich der Ellenbogen beugt und der Unterarm dreht, wenn eine Person eine Tasse greift, anhebt und wieder abstellt.'):t('The frame would sit on the back of the hand, leaving the palm free for contact with objects.|An adjustable cuff would anchor the frame around the wrist. The proposed fastening point is shown in teal.|Individual sleeves would connect each finger to its guide. The thumb follows a separate angled path.|A release tab would open the cuff and disengage the guides. Release under load and skin pressure still need testing.','Der Rahmen soll auf dem Handrücken liegen. Die Handfläche bleibt für den Kontakt mit Gegenständen frei.|Eine verstellbare Manschette soll den Rahmen am Handgelenk fixieren. Türkis markiert den geplanten Verschluss.|Einzelne Schlaufen sollen die Finger mit den Führungen verbinden. Der Daumen hat eine eigene schräge Führung.|Eine Lasche soll die Manschette öffnen und die Führungen lösen. Entriegelung unter Last und Hautdruck müssen noch geprüft werden.')
 const diagram=<svg viewBox={future?'0 0 480 450':'0 0 360 390'} style={{width:'100%',maxHeight:future?510:420}} role="img" aria-label={(future?t('Bent arm with elbow, forearm, wrist and hand. ','Gebeugter Arm mit Ellenbogen, Unterarm, Handgelenk und Hand. '):'')+names.split('|')[step]}>
 {future&&<>
   <defs><linearGradient id="svArm" x2="95%" y2="30%"><stop stopColor="#43657d"/><stop offset=".46" stopColor="#233e56"/><stop offset="1" stopColor="#375368"/></linearGradient></defs>
   <path d="M37 158 C3 48 109 45 123 119 Q151 196 143 254 L153 310 Q167 290 211 264 L282 180 L326 218 Q299 259 264 304 Q216 370 144 402 Q91 422 81 367 L61 267 Q39 212 37 158Z" fill="url(#svArm)" stroke="#90a5b6" strokeWidth="2"/>
   <g fill="none" stroke="#9ebed3" strokeWidth="2" opacity=".6"><path d="M37 158 Q95 170 123 119 M61 267 Q90 285 143 254 M153 310 Q129 344 104 335 M196 367 Q200 322 282 233"/></g>
   <g stroke="#32e5cb" fill="none" style={{opacity:step===3?1:.22,transition:'opacity .4s'}}>
    <path d="M80 137L122 362L300 200" strokeWidth="3" strokeDasharray="6 6"/>
    <path d="M105 271 A92 92 0 0 1 190 300" strokeWidth="3"/>
    <circle cx="122" cy="362" r="31" strokeWidth="2"/><circle cx="122" cy="362" r="10" fill="#32e5cb"/>
    <circle cx="80" cy="137" r="8"/>
   </g>
 </>}
 <g transform={future?'translate(300 200) rotate(39) scale(.57) translate(-173 -318)':undefined}>
 <path d="M124 375L119 307Q108 274 82 239L37 180Q25 157 45 150Q56 145 70 162L108 199L94 65Q92 43 109 40Q127 37 130 58L146 153L145 37Q146 16 164 16Q182 17 182 38L185 153L196 53Q199 32 216 35Q235 38 232 58L224 166L251 97Q259 78 274 84Q290 89 284 109L258 206Q253 267 227 305L227 375Z" fill="#375368" stroke="#90a5b6" strokeWidth="2"/>
 <g fill="#071421" stroke="#86a4b7"><path d="M113 185L165 158L232 184L213 276L138 277Z"/><rect x="141" y="194" width="65" height="55" rx="14"/></g>
 {[[45,162,112,242],[110,56,133,190],[164,36,167,175],[214,52,202,183],[269,100,225,209]].map(([x,y,u,v],i)=>{
 let on=future?step>=2||i===1||step===1&&i<3:step===2
 return <g key={i} style={{opacity:on?1:.18,transition:'opacity .4s'}} transform={'translate('+x+' '+y+') rotate('+(-Math.atan2(u-x,v-y)*180/Math.PI)+')'}><path stroke="#dce8f1" strokeWidth="11" strokeLinecap="round" d={'M0 5V'+Math.hypot(u-x,v-y)}/>{[20,64].map(k=><g key={k}><rect x="-18" y={k-6} width="36" height="13" rx="5" fill="#21e1c4"/><circle cy={k} r="5" fill="#091928"/></g>)}</g>})}
 <g style={{opacity:future||step>0?1:.2}}><rect x="105" y="294" width="136" height="48" rx="13" fill="#091824" stroke="#37ddc5" strokeWidth="2"/><rect x="115" y="307" width="83" height="22" rx="6" fill="#bdccd6"/><g style={{transform:!future&&step===3?'translateX(42px)':'none',transition:'transform .4s'}}><rect x="190" y="302" width="44" height="32" rx="7" fill="#32e5cb"/><path d="M202 318h19l-7-7m7 7-7 7" fill="none" stroke="#071421" strokeWidth="3"/></g></g>
 <path d="M152 222h9l5-11 7 22 6-11h14" fill="none" stroke="#32e5cb" strokeWidth="3"/></g>
 {future&&<g fontSize="17" fontWeight="600" fill="#e1edf6">
   <path d="M92 180H151 M127 379L168 421H193 M224 319H320 M277 193L241 163H221" fill="none" stroke="#abd2df" strokeWidth="1.5"/>
   {[[334,80,'#ff9973'],[92,180,'#ffc35c'],[224,319,'#36fddd'],[277,193,'#bd9bff'],[344,144,'#bd9bff']].map(([x,y,color])=><g key={x}><circle cx={x} cy={y} r={13} fill="#071624" stroke={String(color)} strokeWidth={3}/><circle cx={x} cy={y} r={5} fill={String(color)}/></g>)}
   <text x="159" y="185">{t('Upper arm','Oberarm')}</text>
   <text x="201" y="427" fill="#32e5cb">{t('Elbow','Ellenbogen')}</text>
   <text x="329" y="325">{t('Forearm','Unterarm')}</text>
   <text x="265" y="151" textAnchor="end">{t('Wrist','Handgelenk')}</text>
 </g>}
 </svg>
 return <article id="fit"><small>{t('Design study · Proposed hardware','Designstudie · Geplante Hardware')}</small><div className="tabs">{[t('3D fitting guide','3D-Anlegehilfe'),t('Full-hand roadmap · 3D','Ganze Hand · 3D'),t('Sensors & innovation','Sensoren & Innovation')].map((x,i)=><button key={i} aria-pressed={i===(innovation?2:+future)} onClick={()=>{I(i===2);view(0);F(!!i);S(i?3:0)}}>{x}</button>)}</div>
 {innovation&&<div className="tabs">{[t('1 · Sensors','1 · Sensoren'),'2 · Passive Energy Lock','3 · NeuroWork'].map((name,i)=><button key={i} aria-pressed={scene===i} onClick={()=>view(i)}>{name}</button>)}</div>}
 <div className="grid2 items-center">{future?<Robot key={scene} scene={scene} fault={fault} step={step} de={de} fallback={scene?<svg viewBox="0 0 360 200" width="100%" role="img" aria-label={scene===1?'Passive Energy Lock':'NeuroWork'}>
 <g fill="none" stroke="#38ebce" strokeWidth="3"><circle cx="180" cy="90" r="52"/><circle cx="180" cy="90" r="41"/><path d="M22 90H120l-13 -9m13 9-13 9M238 90H338l-13 -9m13 9-13 9"/></g>
 <text x="180" y="98" fill="white" textAnchor="middle" fontSize="24">{scene===1?'G':fault?'Δ':'≈'}</text>
 <text x="180" y="176" textAnchor="middle" fill="#b9cad7">{scene===1?'W → G → E':'∫ F dx   ·   ∫ V I dt'}</text></svg>:diagram}/>:<Glove step={step} de={de} fallback={diagram}/> }
 <div>{innovation?<div>
 {scene===0&&<><h3>{t('What did the hand contribute?','Was leistet die Hand selbst?')}</h3>
 <p>{t('The arm sensors show movement and muscle activity. A separate force sensor and a travel encoder would measure work at the finger.','Die Armsensoren zeigen Bewegung und Muskelaktivität. Ein Kraftsensor und ein Weggeber sollen die Arbeit am Finger erfassen.')}</p></>}
 {scene===1&&<><h3>Passive Energy Lock</h3>
 <p>{t('Finger movement turns the generator. The proposed one-way circuit lets energy flow to a load while blocking electrical power from driving the hand through this path. Isolation still needs testing.','Die Fingerbewegung dreht den Generator. Die geplante Schaltung leitet Energie zum Verbraucher und soll den Rückfluss zum Antrieb der Hand sperren. Die Trennung muss noch geprüft werden.')}</p>
 <strong style={{color:'#42ead1'}}>{t('Hand → Generator → Electrical load','Hand → Generator → Verbraucher')}</strong>
 <p>{t('Voltage and current sensors would record the energy delivered to the load.','Spannungs- und Stromsensoren sollen die abgegebene Energie erfassen.')}</p></>}
 {scene===2&&<><h3>NeuroWork</h3>
 <small>{t('Illustrative bench test','Beispiel am Prüfstand')}</small>
 <p>{t('A constant 10 N pull over 40 mm gives 0.40 J of mechanical work. Compare this with generator output plus 0.096 J of assumed losses.','Bei konstant 10 N über 40 mm beträgt die Arbeit 0,40 J. Vergleichen Sie den Generatorertrag plus 0,096 J angenommene Verluste.')}</p>
 {[t('Finger work','Arbeit am Finger'),t('Output + losses','Ertrag + Verluste')].map((name,i)=><div key={name} style={{margin:'18px 0'}}>{name}<strong style={{float:'right'}}>{(i&&fault?'0.28':'0.40').replace('.',de?',':'.')} J</strong><div style={{height:8,background:'#344455',marginTop:8}}><div style={{width:i&&fault?'70%':'100%',height:'100%',background:i&&fault?'#ff9973':'#32e5cb',transition:'width .4s'}}/></div></div>)}
 <div className="tabs"><button aria-pressed={fault} onClick={()=>setFault(!fault)}>{fault?t('Reset reading','Zurücksetzen'):t('Simulate a sensor fault','Sensorfehler simulieren')}</button></div>
 <strong aria-live="polite">{fault?t('0.12 J gap · Flag for review','0,12 J Differenz · Messung prüfen'):t('Readings agree in this example','Messwerte stimmen im Beispiel überein')}</strong>
 <p>{t('Agreement alone cannot prove voluntary effort.','Übereinstimmung allein belegt keine willentliche Bewegung.')}</p></>}
 </div>:<><small>0{step+1} / 04</small><h3>{future?t('From one finger to the whole arm.','Vom einzelnen Finger zum ganzen Arm.'):t('How the glove would fit.','So soll der Handschuh sitzen.')}</h3>
 {names.split('|').map((x,i)=><div className="line" key={x}><button aria-expanded={step===i} onClick={()=>S(i)}>0{i+1}　{x}<span>{step===i?'−':'+'}</span></button>{step===i&&<p>{notes.split('|')[i]}</p>}</div>)}
 </>}
 {future&&!scene&&<aside style={{marginTop:20}}>
 <small>{t('Proposed sensors · simulated motion','Geplante Sensoren · simulierte Bewegung')}</small>
 {[
 ['#ff9973',t('Finger force','Fingerkraft'),t('A load cell at the index finger would measure contact force.','Eine Kraftmesszelle am Zeigefinger soll die Kontaktkraft messen.')],
 ['#ffc35c',t('Arm IMU','Oberarm · IMU'),t('An inertial sensor tracks upper arm orientation.','Ein Inertialsensor erfasst die Ausrichtung des Oberarms.')],
 ['#36fddd',t('Muscle EMG','Muskel · EMG'),t('Surface EMG electrodes detect muscle activity.','Oberflächen-EMG erfasst die Muskelaktivität.')],
 ['#bd9bff',t('Wrist and hand IMUs','Gelenk- und Hand-IMU'),t('Two motion sensors compare hand and forearm orientation to estimate wrist angle.','Zwei Bewegungssensoren vergleichen die Ausrichtung von Hand und Unterarm, um den Gelenkwinkel zu schätzen.')]
 ].map(([color,label,copy])=><div key={label} style={{display:'flex',gap:12,marginTop:13,fontSize:15,lineHeight:1.45}}>
 <span aria-hidden style={{color,fontSize:21}}>●</span><div><strong>{label}</strong><br/>{copy}</div></div>)}
 </aside>}
 {innovation&&<div className="tabs"><button className="chosen" onClick={()=>view((scene+1)%3)}>{[t('See the generator','Generator ansehen'),t('Compare readings','Messwerte vergleichen'),t('Back to sensors','Zurück zu den Sensoren')][scene]} →</button></div>}
 {!future&&<div className="tabs"><button onClick={()=>S((step+3)%4)}>← {t('Back','Zurück')}</button><button className="chosen" onClick={()=>S((step+1)%4)}>{step===3?t('Restart','Neu starten'):t('Next step','Weiter')} →</button></div>}<p>{future?t('Research goals only. Full recovery has not been demonstrated.','Forschungsziele. Eine vollständige Genesung wurde nicht nachgewiesen.'):t('Concept illustration only. Clinical fitting instructions have yet to be validated.','Konzeptskizze. Klinische Anweisungen zur Anpassung sind noch zu validieren.')}</p></div></div></article>}
