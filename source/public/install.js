(()=>{
 if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{})
 let pending,dialog
 const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone
 function show(){
  if(location.hash!=='#install'){dialog?.close();return}
  if(dialog?.open)return
  const de=(document.documentElement.lang||navigator.language).startsWith('de')
  const t=(en,ger)=>de?ger:en
  const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
  dialog=document.createElement('dialog')
  dialog.setAttribute('aria-labelledby','svInstallTitle')
  dialog.style.cssText='width:min(90vw,450px);padding:30px;max-height:88dvh;overflow:auto;text-align:left;background:#061b29;color:white;border:1px solid #264352;border-radius:22px'
  const add=(tag,txt,css)=>{const a=document.createElement(tag);a.textContent=txt;a.style.cssText=css;dialog.append(a);return a}
  const icon=add('img','','width:60px;height:60px;margin:0 0 16px;border-radius:15px')
  icon.src='/sv-192.png';icon.alt=''
  add('h2',t('Install StrengthVerify','StrengthVerify installieren'),'font-size:26px;line-height:1.2;font-weight:750;margin:0 0 18px;letter-spacing:-.7px').id='svInstallTitle'
  const help=add('p','','font-size:16px;line-height:1.58;margin:0 0 20px;color:#d4e4eb')
  const install=add('button',t('Install app','App installieren'),'background:#fff;box-shadow:inset 0 0 0 1px #73828b;border-radius:32px;font-size:16px;padding:14px 22px;font-weight:750;color:#04111c;width:100%')
  const close=add('button',t('Continue to website','Zur Website'),'display:block;width:100%;padding:14px 0 0;font-size:15px;color:#90f4e3')
  dialog.refresh=()=>{
   install.style.display=pending?'block':'none'
   help.textContent=standalone()?t('Already running as an app.','Bereits als App geöffnet.'):pending?t('Add the interactive 3D website to your home screen. An internet connection is required.','Füge die interaktive 3D-Website zum Startbildschirm hinzu. Internetverbindung erforderlich.'):apple?
    t('Open this link in Safari. Tap Share, then Add to Home Screen. Enable Open as Web App if shown, then tap Add.','In Safari auf Teilen und dann auf Zum Home-Bildschirm tippen. Falls verfügbar, Als Web-App öffnen aktivieren und auf Hinzufügen tippen.'):
    /Android/.test(navigator.userAgent)?t('Open this link in Chrome. Tap ⋮ and choose Install and create shortcut or Add to Home screen, then Install. If you already installed StrengthVerify, open its icon.','In Chrome auf ⋮ tippen. Installieren und Verknüpfung erstellen oder Zum Startbildschirm hinzufügen wählen, dann Installieren.'):
    t('Open this link in Chrome or Edge and use the install icon in the address bar. In Safari on Mac, choose File and Add to Dock.','In Chrome oder Edge das Installationssymbol in der Adressleiste wählen. In Safari auf dem Mac unter Ablage zum Dock hinzufügen.')
  }
  install.onclick=async()=>{if(!pending)return;const ev=pending;pending=null;try{await ev.prompt();if((await ev.userChoice).outcome==='accepted'){dialog.close();return}}catch{}dialog.refresh()}
  close.onclick=()=>dialog.close()
  const current=dialog
  dialog.onclose=()=>{current.remove();if(current===dialog&&location.hash==='#install')history.replaceState(history.state,'',location.pathname+location.search)}
  document.body.append(dialog);dialog.refresh();dialog.showModal()
 }
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pending=e;dialog?.refresh()})
 window.addEventListener('appinstalled',()=>{pending=null;dialog?.close()})
 window.addEventListener('hashchange',show)
 if(document.readyState!=='loading')show();else window.addEventListener('DOMContentLoaded',show,{once:true})
})()
