import {useEffect,useRef,useState} from 'react'
function PopulationBars({de}:{de:boolean}){
 const ref=useRef<HTMLElement>(null)
 const [run,replay]=useState(0)
 const [progress,set]=useState(1)
 useEffect(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let frame=0
  const observer=new IntersectionObserver(([entry])=>{
   cancelAnimationFrame(frame)
   if(reduced.matches){set(1);return}
   if(!entry.isIntersecting){set(0);return}
   observer.disconnect()
   const start=performance.now()
   function tick(now:number){
    const t=Math.min(1,Math.max(0,(now-start)/3300))
    set(t)
    if(t<1)frame=requestAnimationFrame(tick)
   }
   frame=requestAnimationFrame(tick)
  },{threshold:.18})
  const sync=()=>{if(reduced.matches){cancelAnimationFrame(frame);observer.disconnect();set(1)}}
  reduced.addEventListener("change",sync)
  observer.observe(ref.current!)
  return()=>{observer.disconnect();cancelAnimationFrame(frame);reduced.removeEventListener("change",sync)}
 },[run])
 return <figure className="populationBars" ref={ref}>
 <div className="populationPlot">
 {[12,19.3].map((total,i)=>{
 const t=Math.min(1,Math.max(0,(progress*3300-i*750)/(i?2550:1750)))
 const rise=t*t*t*(10+t*(-15+6*t))
 const value=total*rise
 const unit=de?' Mio.':' million'
 const format=(n:number)=>n.toFixed(1).replace('.',de?',':'.')+unit
 return <div key={i} aria-label={(i?'2025':'1991')+' · '+format(total)} role="img">
 <div className="populationColumn" style={{height:(total*5)+'%',transform:'scaleY('+rise+')'}}/>
 <strong style={{bottom:'calc('+(value*5)+'% + 6px)'}}>{format(value)}</strong>
 <b>{i?2025:1991}</b></div>
 })}
 </div>
 <figcaption><span>{de?'+7,3 Millionen seit 1991':'+7.3 million since 1991'}</span>
 <button onClick={()=>replay(v=>v+1)}>{de?'↻ Wiederholen':'↻ Replay'}</button></figcaption>
 </figure>
}
import {Counter} from './Counter'
export function Germany({de}:{de:boolean}){
 const t=(a:string,b:string)=>de?b:a
 const items=[
 [t('≈270,000','≈270.000'),t('Strokes per year','Schlaganfälle pro Jahr'),t('Estimated annual total in Germany, including recurrent strokes.','Geschätzte jährliche Zahl in Deutschland einschließlich erneuter Schlaganfälle.'),'Stiftung Deutsche Schlaganfall-Hilfe · 2025','https://www.schlaganfall-hilfe.de/fileadmin/files/SDSH/Presse/Downloads/2025_welt_schlaganfalltag_pressemeldung_spastik.pdf'],
 [t('1,840,666','1.840.666'),t('Injury and poisoning hospital cases','Klinikfälle bei Verletzungen und Vergiftungen'),t('Inpatient cases in 2025, including other effects of external causes (S00–T98). Repeat admissions may count more than once.','Stationäre Fälle 2025 einschließlich weiterer Folgen äußerer Ursachen (S00–T98). Mehrfachaufnahmen sind möglich.'),'Destatis · 2026','https://www.destatis.de/DE/Themen/Gesellschaft-Umwelt/Gesundheit/Krankenhauser/Tabellen/diagnose-kapitel-geschlecht-krankenhaeuser.html'],
 [t('214,049','214.049'),t('Hand injuries at work','Handverletzungen bei der Arbeit'),t('Reportable workplace accidents involving the hand in 2025. This excludes injuries outside work.','Meldepflichtige Arbeitsunfälle im Betrieb mit Handverletzungen im Jahr 2025. Freizeitunfälle sind ausgeschlossen.'),'DGUV · 2026 · Tab. 29','https://publikationen.dguv.de/widgets/pdf/download/article/5307#page=57'],
 [t('3,074','3.074'),t('Partial or complete one-sided paralysis','Teilweise oder vollständige Halbseitenlähmung'),t('Inpatient cases with G81 as the main diagnosis in 2024. The number of people living with partial paralysis alone cannot be inferred.','Stationäre Fälle mit Hauptdiagnose G81 im Jahr 2024. Wie viele Menschen mit einer Teillähmung leben, lässt sich daraus nicht ableiten.'),'Destatis / Statsray · 2026','https://statsray.com/de/statistik/krankenhaus-halbseitenlaehmung/sachsen-anhalt/']]
 return <><div className="grid2 germanData">{[1,2,3,0].map((id)=>{
 const [value,title,details,source,url]=items[id]
 return <article key={title}><h3>{title}</h3><strong><Counter value={value}/></strong><p>{details}</p><a className="source" href={url}>{source} ↗</a></article>
 })}</div>
 <div className="ageTrend"><h3>{t('Germany’s growing population aged 65+','Immer mehr Menschen ab 65 in Deutschland')}</h3>
 <PopulationBars de={de}/>
 <a className="source" href="https://www.destatis.de/DE/Themen/Querschnitt/Demografischer-Wandel/Aeltere-Menschen/bevoelkerung-ab-65-j.html">Destatis · {t('Population aged 65+','Bevölkerung ab 65')} · 2026 ↗</a></div></>
}
export function Europe({de}:{de:boolean}){
 const t=(a:string,b:string)=>de?b:a
 return <section id="eu"><small>{t('European Union · Development plan','Europäische Union · Entwicklungsplan')}</small><h2>{t('EU requirements guiding our design.','EU-Vorgaben für unsere Entwicklung.')}</h2>
 <p>{t('StrengthVerify is a research concept. The steps below describe our regulatory plan. Conformity has yet to be demonstrated and the device has no CE marking.','StrengthVerify ist ein Forschungskonzept. Die folgenden Schritte beschreiben unseren regulatorischen Plan. Der Konformitätsnachweis und die CE-Kennzeichnung stehen noch aus.')}</p>
 <div className="grid2"><article><h3>{t('Medical device safety','Medizinproduktesicherheit')}</h3><p>{t('Define the intended purpose and risk classification. Document pressure, joint loading and release risks, verify the controls and evaluate clinical evidence. Complete the applicable conformity assessment before CE marking.','Zweckbestimmung und Risikoklasse festlegen. Druck, Gelenkbelastung und Entriegelungsrisiken dokumentieren, Schutzmaßnahmen prüfen und klinische Evidenz bewerten. Vor der CE-Kennzeichnung das zutreffende Konformitätsbewertungsverfahren abschließen.')}</p><a className="source" href={'https://eur-lex.europa.eu/eli/reg/2017/745/oj/'+(de?'deu':'eng')}>EU MDR 2017/745 ↗</a></article>
 <article><h3>{t('Health data protection','Schutz von Gesundheitsdaten')}</h3><p>{t('The demos use simulated values. Before processing real patient data, identify a lawful basis and a valid condition for processing health data, minimise collection and define access controls and retention periods.','Die Demos nutzen simulierte Werte. Vor der Verarbeitung echter Patientendaten sind Rechtsgrundlage und Ausnahmetatbestand für Gesundheitsdaten zu klären, die Datenerhebung zu minimieren und Zugriffsrechte sowie Speicherfristen festzulegen.')}</p><a className="source" href="https://eur-lex.europa.eu/eli/reg/2016/679">{de?'DSGVO':'GDPR'} 2016/679 ↗</a></article></div></section>
}
