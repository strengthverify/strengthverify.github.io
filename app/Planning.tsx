'use client'
import {useState} from 'react'
export const systemPrice=29000
type Props={de:boolean}
export function Evidence({de}:Props){
 const t=(en:string,ger:string)=>de?ger:en
 const milestones=[
 ['Q1 2027',t('Build the test rig','Prüfstand bauen'),t('Start with the wrist and index finger. Fit a force sensor on the hand side and an independent travel sensor.','Mit Handgelenk und Zeigefinger beginnen. Kraft an der Hand und Weg unabhängig erfassen.')],
 ['Q2 2027',t('Check the readings','Messwerte prüfen'),t('Apply calibrated loads in both directions. Compare ten cycles per setting with the motor connected and disconnected. Record friction, drift and missed faults.','Kalibrierte Lasten in beiden Richtungen anlegen. Je Einstellung zehn Zyklen mit ein- und ausgekuppeltem Motor vergleichen. Reibung, Drift und übersehene Fehler dokumentieren.')],
 ['Q3 2027',t('Test the workflow','Ablauf testen'),t('Ask therapists to fit the device on a model, release it under load and review simulated reports. Time each task.','Therapeuten sollen das Gerät am Modell anlegen, unter Last lösen und simulierte Berichte prüfen. Die Dauer jedes Schritts erfassen.')],
 ['Q4 2027',t('Review readiness for a pilot','Pilotstudie vorbereiten'),t('Review safety results, study design, supplier quotes and regulatory requirements with partners. Patient studies depend on safety checks and approvals.','Mit Partnern Sicherheit, Studienplan, Lieferangebote und regulatorische Anforderungen prüfen. Patientenstudien setzen Sicherheitsprüfungen und Genehmigungen voraus.')]
 ]
 return <div className="svPlan">
 <small>{t('Proposed timeline · subject to funding','Geplanter Zeitrahmen · abhängig von der Finanzierung')}</small>
 {milestones.map(([date,title,text])=><div className="svMilestone" key={date}><strong>{date}</strong><div><h3>{title}</h3><p>{text}</p></div></div>)}
 <div className="grid2">
 <div><h3>{t('First prototype','Erster Prototyp')}</h3><p>{t('Planned configuration: a tabletop motor, external power, a lightweight hand interface and a mechanical release. Weight, dimensions and fitting time will be measured on the first build.','Geplant sind ein Tischantrieb, externe Stromversorgung, eine leichte Handführung und eine mechanische Entriegelung. Gewicht, Maße und Anlegezeit werden am ersten Aufbau ermittelt.')}</p></div>
 <div><h3>{t('Evidence to publish','Geplante Nachweise')}</h3><p>{t('The full arm animation shows a future design. The next evidence will be photographs of the rig, an uncut load test and a calibration report. Target error limits are 0.05 N over 0–10 N and 0.5 N over 0–100 N. Results are pending.','Die Armanimation zeigt einen späteren Entwurf. Geplant sind Fotos des Prüfstands, ein ungeschnittenes Testvideo und ein Kalibrierbericht. Angestrebte Fehlergrenzen sind 0,05 N bei 0–10 N und 0,5 N bei 0–100 N. Ergebnisse stehen aus.')}</p></div>
 </div></div>
}
export function Workflow({de}:Props){
 const t=(en:string,ger:string)=>de?ger:en
 return <><small>{t('Simulated therapy session','Simulierte Therapiesitzung')}</small>
 <h3>{t('Same movement. Less help?','Gleiche Bewegung. Weniger Hilfe?')}</h3>
 <p>{t('Two repetitions both reach 60°. The angle alone leaves the therapist guessing how much help the patient needed.','Zwei Wiederholungen erreichen jeweils 60°. Der Winkel allein zeigt nicht, wie viel Hilfe die Person benötigte.')}</p>
 <table><thead><tr><th>{t('Attempt','Versuch')}</th><th>{t('Hand work','Eigenarbeit')}</th><th>{t('Robot work','Roboterarbeit')}</th></tr></thead><tbody>
 {[[.12,.28],[.24,.16]].map((pair,i)=><tr key={i}><th>{i+1}</th>{pair.map(n=><td key={n}>{n.toFixed(2).replace('.',de?',':'.')} J</td>)}</tr>)}
 </tbody></table>
 <p>{t('The proposed report flags the lower assistance in attempt 2. The therapist checks fit and signal quality, then decides whether to repeat the task or reassess support. The system would draft the session note for review.','Der geplante Bericht markiert die geringere Hilfe im zweiten Versuch. Die Fachkraft prüft Sitz und Signalqualität und entscheidet, ob sie den Versuch wiederholt oder die Unterstützung neu bewertet. Das System soll die Dokumentation vorbereiten.')}</p>
 <p>{t('A pilot would compare setup and documentation time plus the proportion of decisions that change with the report. The work split above is illustrative.','Eine Pilotstudie soll Rüstzeit, Dokumentationszeit und den Anteil geänderter Entscheidungen mit Bericht vergleichen. Die Arbeitsanteile sind simuliert.')}</p></>
}
export function Market({de}:Props){
 const t=(en:string,ger:string)=>de?ger:en
 const [fit,F]=useState(10),[share,S]=useState(5)
 const eligible=Math.round(1053*fit/100),sales=Math.round(eligible*share/100)
 const fmt=(n:number)=>n.toLocaleString(de?'de-DE':'en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0})
 return <div className="grid2 svPlan"><div>
 <small>{t('Germany · Hardware scenario','Deutschland · Hardwareszenario')}</small>
 <h3>{t('How many clinics could we reach?','Wie viele Kliniken könnten wir erreichen?')}</h3>
 <p>{t('Destatis counted 1,053 prevention or rehabilitation facilities in 2025. This model assumes one system per site. The full count includes facilities outside hand therapy.','Destatis zählte 2025 insgesamt 1.053 Vorsorge- oder Rehaeinrichtungen. Das Modell nimmt ein System je Standort an. Viele Einrichtungen bieten keine Handtherapie an.')}</p>
 <a className="source" href="https://genesis.destatis.de/datenbank/online/statistic/231%2A/table/23112-0001">Destatis · 23112-0001 ↗</a>
 <label>{t('Assumed share with suitable services','Angenommener Anteil geeigneter Einrichtungen')} · {fit}%<input type="range" min="0" max="100" value={fit} onChange={e=>F(+e.target.value)}/></label>
 <label>{t('Assumed share buying within three years','Angenommener Käuferanteil in drei Jahren')} · {share}%<input type="range" min="0" max="100" value={share} onChange={e=>S(+e.target.value)}/></label>
 <div aria-live="polite">{[1053,eligible,sales].map((n,i)=><div className="svEstimate" key={i}><span>{[t('TAM · All sites','TAM · Alle Standorte'),t('SAM · Suitable sites','SAM · Geeignete Standorte'),t('SOM · Buyers','SOM · Käufer')][i]} ({n})</span><strong>{fmt(n*systemPrice)}</strong></div>)}</div>
 <p>{t('Illustrative purchase values including estimated VAT. Site counts are rounded. These assumptions do not establish demand or forecast revenue.','Beispielhafte Kaufwerte inklusive geschätzter MwSt. Standorte sind gerundet. Die Annahmen belegen keine Nachfrage und sind keine Umsatzprognose.')}</p>
 </div><div>
 <small>{t('Pre-seed · Proposed use of funds','Pre-Seed · Geplante Mittelverwendung')}</small>
 <h3>{t('What would investment fund?','Was finanziert eine Investition?')}</h3>
 <p>{t('First, machine the wrist and finger assembly and buy reference instruments. Next, fund independent testing, therapist workflow studies and regulatory planning. A repeatable bench result is the first milestone.','Zuerst sollen die Hand- und Fingermechanik gefertigt und Referenzgeräte beschafft werden. Danach folgen unabhängige Tests, Studien zum Therapieablauf und regulatorische Planung. Das erste Ziel sind reproduzierbare Prüfstandsergebnisse.')}</p>
 <h3>{t('Intellectual property','Schutzrechte')}</h3>
 <p>{t('We plan to review prior art on mechanical disengagement and energy checks with patent counsel, then assess filing options and freedom to operate. We make no claim of patent protection.','Mit einer Patentanwaltskanzlei wollen wir den Stand der Technik zur mechanischen Entkopplung und Energieprüfung untersuchen. Anschließend prüfen wir Anmeldemöglichkeiten und Handlungsfreiheit. Wir beanspruchen keinen Patentschutz.')}</p>
 <a className="btn" href="#science">{t('View proposed milestones','Geplante Meilensteine ansehen')} ↑</a>
 </div></div>
}
