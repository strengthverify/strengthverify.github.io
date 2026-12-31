(function(){
  if (location.pathname === '/' && location.hash !== '#install') {
    history.scrollRestoration = 'manual'
    function openHome() {
      if (location.hash) history.replaceState(history.state, '', location.pathname + location.search)
      window.scrollTo({top: 0, left: 0, behavior: 'instant'})
    }
    openHome()
    window.addEventListener('pageshow', function(event) {
      if (event.persisted && location.hash !== '#install') openHome()
    })
  }
  var m;try{m=localStorage.getItem('sv-theme')}catch(e){}document.documentElement.dataset.theme=m==='dark'||(m!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light'})();
