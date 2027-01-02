// StrengthVerify homepage. Keep targets distinct from measured results.
export function researchQuestions(ui, de) {
  const t = (en, german) => de ? german : en;
  const h = (tag, props, ...children) => ui.jsxs(tag, {...props, children});
  const rows = [
    [t("What clinical problem are we solving?", "Welches klinische Problem wollen wir lösen?"),
     t("After a stroke, someone may release a cup with robotic help. The movement alone cannot tell a therapist how much the person contributed. We want to track changes in independent finger and wrist function across sessions.",
       "Nach einem Schlaganfall kann eine Person mit Roboterhilfe eine Tasse loslassen. Die Bewegung allein zeigt der Therapeutin oder dem Therapeuten noch nicht, wie viel die Person selbst geleistet hat. Wir wollen die Eigenleistung von Fingern und Handgelenk über mehrere Sitzungen erfassen.")],
    [t("How will we separate voluntary effort from robotic assistance?", "Wie wollen wir Eigenleistung und Roboterhilfe unterscheiden?"),
     t("For an independent assessment, we plan to disconnect the motor mechanically and record force and movement at the hand. During assisted movement, we plan to compare those signals with a separate measurement of robotic input.",
       "Für die Messung der Eigenleistung wollen wir den Motor mechanisch abkoppeln und Kraft und Bewegung direkt an der Hand erfassen. Bei unterstützten Bewegungen wollen wir diese Signale mit der separat gemessenen Roboterhilfe vergleichen."),
     t("A force reading alone cannot prove intention. We need to account for friction, passive stiffness and involuntary contractions, and flag readings when the contributions cannot be separated reliably.",
       "Eine Kraftmessung allein belegt keine Bewegungsabsicht. Wir müssen Reibung, passive Steifigkeit und unwillkürliche Muskelaktivität berücksichtigen und unsichere Messungen kennzeichnen.")],
    [t("What have we physically demonstrated?", "Was haben wir bereits am Prüfstand gezeigt?"),
     t("We have defined the system architecture and built digital demonstrations. Our first physical test rig, covering one finger and the wrist, is still planned. We have no verified physical performance results or clinical outcomes to report.",
       "Die Systemarchitektur ist definiert und digitale Demonstrationen sind verfügbar. Der erste Prüfstand für einen Finger und das Handgelenk ist in Planung. Verifizierte Messergebnisse am Prüfstand und klinische Ergebnisse liegen noch nicht vor.")],
    [t("How will we validate measurement accuracy?", "Wie prüfen wir die Messgenauigkeit?"),
     t("Before testing, we will define pass and fail criteria. We will apply calibrated loads in both directions, measure residual force with the motor disconnected and introduce known levels of assistance. Repeated trials will check drift, hysteresis and interference between sensors.",
       "Vor den Tests legen wir fest, wann ein Versuch als bestanden gilt. Wir wollen kalibrierte Lasten in beiden Richtungen anlegen, Restkräfte bei abgekoppeltem Motor messen und definierte Unterstützung zuschalten. Wiederholungen prüfen Drift, Hysterese und Übersprechen."),
     h("strong",{},t("Engineering targets · No measured results yet","Technische Ziele · Noch keine Messergebnisse")),
     h("ul",{},...[
       t("Absolute force error ≤ 0.05 N over 0–10 N and ≤ 0.5 N over 0–100 N","Absoluter Kraftfehler ≤ 0,05 N bei 0–10 N und ≤ 0,5 N bei 0–100 N"),
       t("Joint angle error ≤ 0.5° and torque error ≤ 2%","Gelenkwinkelfehler ≤ 0,5° und Drehmomentfehler ≤ 2 %"),
       t("Repeatability target (ICC) ≥ 0.95","Ziel für die Wiederholbarkeit (ICC) ≥ 0,95")
     ].map((text,key)=>ui.jsx("li",{children:text},key))),
     h("a",{href:de?"/research.html?lang=de":"/research.html"},t("Explore the validation plan","Zum Validierungsplan")," ↗")],
    [t("Who is developing StrengthVerify?", "Wer entwickelt StrengthVerify?"),
     t("Rahil is responsible for electronics. Bhavithra Andavar works on data acquisition and system integration. Laura Armando designs the wearable mechanics and test fixtures. Justin Schneller advises on physiotherapy and functional assessment. Co-founder Rahul Arora leads product strategy, fundraising and partnerships.",
       "Rahil ist für die Elektronik zuständig. Bhavithra Andavar arbeitet an der Datenerfassung und Systemintegration. Laura Armando konstruiert die tragbare Mechanik und die Prüfvorrichtungen. Justin Schneller berät zu Physiotherapie und Funktionsprüfung. Mitgründer Rahul Arora leitet Produktstrategie, Finanzierung und Partnerschaften."),
     h("a",{href:"#company"},t("Meet the team","Zum Team")," ↓")]
  ];
  return h("section",{id:"questions","aria-labelledby":"svq-title"},
    h("div",{},h("small",{},t("Research in progress","Laufende Forschung")),
      h("h2",{id:"svq-title"},t("How much work does the hand do?","Wie viel leistet die Hand selbst?")),
      h("p",{},t("Our first milestone is a bench test of one finger and the wrist. The simulations show the concept. Clinical validation is still ahead.",
        "Unser erstes Ziel ist ein Prüfstand für einen Finger und das Handgelenk. Die Simulationen zeigen das Konzept. Die klinische Validierung steht noch aus.")),
      h("a",{href:"#investors"},t("For investors","Für Investoren")," ↓")),
    h("div",{},...rows.map(([question,...answers],index)=>ui.jsxs("details",{open:index===0,children:[
      h("summary",{},h("span",{"aria-hidden":true},"0"+(index+1)),question),
      h("div",{},...answers.map((answer,key)=>typeof answer==="string"?ui.jsx("p",{children:answer},key):answer))
    ]},index))));
}
