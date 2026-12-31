'use client'
import {useState} from 'react'
export function Palm({de}:{de:boolean}){
 const t=(en:string,german:string)=>de?german:en
 const [task,T]=useState(0),[zone,Z]=useState(0),[load,L]=useState(70)
 const areas=t('Thumb pad|Below the fingers|Palm centre|Outer palm|Heel of the hand','Daumenballen|Fingeransatz|Handflächenmitte|Kleinfingerballen|Handwurzel').split('|')
 const coords=[[116,240],[185,186],[183,230],[227,258],[174,289]]
 const levels=[[88,72,26,60,21],[53,15,4,8,2],[9,17,5,11,7]][task].map(v=>Math.round(v*load/100))
 const questions=t('How does contact shift between the thumb pad and the opposite side of the palm as the cup is lifted?|Can the fingers hold a small object with little contact at the palm? The proposed finger sensors would provide additional context.|Does pressure fall across the palm as the fingers open, or does one area remain in contact?','Wie verändert sich der Kontakt zwischen Daumen- und Kleinfingerballen beim Anheben der Tasse?|Können die Finger einen kleinen Gegenstand mit wenig Handflächenkontakt halten? Fingersensoren könnten weitere Hinweise liefern.|Sinkt der Druck beim Öffnen der Finger überall oder bleibt ein Bereich in Kontakt?').split('|')
 return <section id="palm" className="palmDemo"><small>{t('Palm sensing · Research concept','Handflächensensorik · Forschungskonzept')}</small>
 <h2>{t('Where does the hand make contact?','Wo liegt die Hand an?')}</h2>
 <p>{t('Finger angles show how the hand closes. A proposed thin pressure-sensing layer would add a map of where an object touches the palm during grasp, hold and release.','Fingerwinkel zeigen, wie sich die Hand schließt. Eine geplante dünne Sensorschicht soll zeigen, wo ein Gegenstand beim Greifen, Halten und Loslassen die Handfläche berührt.')}</p>
 <div className="grid2"><article className="palmMap"><small>{t('Simulated contact · Palm view','Simulierter Kontakt · Handinnenfläche')}</small>
 <svg viewBox="0 0 330 350" width="100%" style={{maxHeight:420}} role="group" aria-label={t('Select a contact zone','Kontaktzone wählen')}>
 <defs><radialGradient id="warm"><stop stopColor="#ffdc70"/><stop offset=".48" stopColor="#09d7c3"/><stop offset="1" stopColor="#00beaa" stopOpacity="0"/></radialGradient></defs>
 <path d="M124 333L119 307Q108 274 82 239L37 180Q25 157 45 150Q56 145 70 162L108 199L94 65Q92 43 109 40Q127 37 130 58L146 153L145 37Q146 16 164 16Q182 17 182 38L185 153L196 53Q199 32 216 35Q235 38 232 58L224 166L251 97Q259 78 274 84Q290 89 284 109L258 206Q253 267 227 305L227 333Z" fill="#163949" stroke="#90c6d0" strokeWidth="1.5"/>
 <path d="M109 199Q162 218 151 288M140 205Q183 185 238 203M127 125l-22 3M151 109h26M201 115l18 3M242 143l19 7" fill="none" stroke="#72959e"/>
 {coords.map(([x,y],i)=><g key={i} role="button" aria-label={areas[i]} aria-pressed={i===zone} tabIndex={0} style={{cursor:'pointer'}} onClick={()=>Z(i)} onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();Z(i)}}}>
 <circle cx={x} cy={y} r={22+levels[i]*.32} fill="url(#warm)" opacity={Math.sqrt(levels[i]/100)} style={{transition:'opacity .3s,r .3s'}} pointerEvents="none"/>
 <circle cx={x} cy={y} r="20" fill="#04111c" fillOpacity=".53" stroke={zone===i?'white':'#8adfd6'} strokeWidth={zone===i?2.5:1}/><text x={x} y={y+4} pointerEvents="none" fontSize="13" fill="white" textAnchor="middle">{levels[i]}</text></g>)}</svg>
 <div className="palmKey">0 <span/> 100</div><p>{t('Illustrative pressure index. Each zone uses the same scale.','Beispielhafter Druckindex mit einheitlicher Skala.')}</p></article>
 <div><h3>{t('Explore a grip','Griff erkunden')}</h3>
 <div className="tabs">{t('Hold a cup|Pinch a key|Release','Tasse halten|Schlüssel greifen|Loslassen').split('|').map((x,i)=><button key={i} onClick={()=>{T(i);Z([0,1,3][i])}} aria-pressed={task===i}>{x}</button>)}</div>
 <label>{t('Simulated load','Simulierte Last')} · {load}%<input type="range" min="0" max="100" value={load} onChange={e=>L(+e.target.value)}/></label>
 {areas.map((x,i)=><div className="line" key={x}><button aria-pressed={i===zone} onClick={()=>Z(i)}>{x}<b>{levels[i]}</b></button></div>)}
 <p aria-live="polite">{areas[zone]} · {levels[zone]}/100<br/>{questions[task]}</p></div></div>
 <p>{t('These patterns are invented for the demonstration. Pressure alone cannot establish voluntary strength. The next research step would compare each zone against known loads and check how glove fit changes the readings.','Die Muster sind frei gewählte Beispiele. Druck allein belegt keine willentliche Kraft. Geplant ist ein Vergleich mit bekannten Lasten und eine Prüfung des Einflusses der Passform.')}</p></section>
}
