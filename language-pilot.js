(() => {
  'use strict';
  const key = 'vixen_language_pilot';
  const labels = window.VIXEN_LABELS;
  let lang = 'sv';
  try { lang = localStorage.getItem(key) === 'en' ? 'en' : 'sv'; } catch {}
  const source = new WeakMap();
  const attrs = new WeakMap();
  const normalize = s => s.replace(/\s+/gu,' ').trim();
  const dynamics = [
    [/^Klarade: (\d+) \| Vilande: (\d+)$/u, 'Completed: $1 | Set aside: $2'],
    [/^Nivå (\d+)(.*)$/u, 'Level $1$2'],
    [/^N(\d)(?=\s|$)/u, 'L$1'],
    [/^(.+) · Vilande$/u, '$1 · Set aside'],
    [/^(\d+) av (\d+) uppdrag genomförda\. Din historik stannar på den här enheten\.$/u, '$1 of $2 challenges complete. Your history is stored on this device.'],
    [/^Det finns inga fler passande uppdrag på nivå (\d+) i den valda miljön\.$/u, 'No more Level $1 challenges match this setting.'],
    [/^Automatisk backup sparas i (.+)\.$/u, 'Automatic backup will be saved to $1.'],
    [/^Senast sparad: (.*)$/u, 'Last saved: $1'],
    [/^ÅTERSTÄLL VERSION FRÅN (.*)$/u, 'RESTORE VERSION FROM $1']
  ];
  const en = x => {
    const normalized = normalize(x);
    if (!normalized) return x;
    let v = labels[normalized];
    if (!v) {
      v = normalized;
      for (const [pattern, replacement] of dynamics) v = v.replace(pattern, replacement);
      if (v === normalized) return x;
    }
    return x.replace(/^\s*[\s\S]*?\s*$/u, () => (x.match(/^\s*/u)?.[0] || '')+v+(x.match(/\s*$/u)?.[0] || ''));
  };
  const tr = x => lang === 'en' && typeof x === 'string' ? en(x) : x;
  const watch = new MutationObserver(() => update());
  const options = {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:['title','aria-label','alt','placeholder']};
  function update() {
    if (!document.body) return;
    watch.disconnect();
    try {
      document.documentElement.lang = lang;
      for (const btn of document.querySelectorAll('[data-vixen-toggle]')) {
        btn.setAttribute('aria-pressed',String(lang==='en'));
        btn.setAttribute('aria-label',lang==='en'?'Switch to Swedish':'Byt till engelska');
        for (const option of btn.querySelectorAll('[data-language-option]')) option.toggleAttribute('data-selected',option.dataset.languageOption===lang);
      }
      const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
      while(walker.nextNode()){
        const n=walker.currentNode;
        if(n.parentElement?.closest('style,script,textarea,.task-context,#active-list article > p,#skipped-list article > p,.history-context,.history-text,[data-no-ui-translation]')) continue;
        const old=source.get(n);
        const sv=old&&old.out===n.data?old.sv:n.data;
        const out=tr(sv);
        source.set(n,{sv,out});
        if(n.data!==out)n.data=out;
      }
      for(const node of document.querySelectorAll('[title],[aria-label],[alt],[placeholder]')){
        if(node.hasAttribute('data-vixen-toggle'))continue;
        let saved=attrs.get(node)||{};
        for(const name of ['title','aria-label','alt','placeholder']){
          if(!node.hasAttribute(name))continue;
          const val=node.getAttribute(name);
          const old=saved[name];
          const sv=old&&old.out===val?old.sv:val;
          const out=tr(sv);
          saved[name]={sv,out};
          if(val!==out)node.setAttribute(name,out);
        }
        attrs.set(node,saved);
      }
      for(const link of document.querySelectorAll('[data-vixen-guide]')) link.href=(lang==='en'?'guide-en.html':'guide.html')+link.dataset.vixenGuide;
    }finally{watch.observe(document.body, options);}
  }
  function card(row) {
    const a=lang==='en'&&window.VIXEN_CARD_EN?.[row.id];
    return {context:a?a[0]:row.context,text:a?a[1]:row.text};
  }
  function history(snapshot) {
    if(typeof VIXEN_DATABASE==='undefined')return snapshot;
    const base=VIXEN_DATABASE.find(task=>task.id===snapshot.id);
    const english=window.VIXEN_CARD_EN?.[snapshot.id];
    if(!base||!english)return snapshot;
    const isCurrentSv=snapshot.context===base.context&&snapshot.text===base.text;
    const isCurrentEn=snapshot.context===english[0]&&snapshot.text===english[1];
    // Preserve historical wording if that card was edited after completion.
    return isCurrentSv||isCurrentEn?card(base):snapshot;
  }
  function setLang(code) {
    lang=code==='en'?'en':'sv';
    try{localStorage.setItem(key,lang);}catch{}
    window.dispatchEvent(new Event('vixen-language-change'));
    update();
  }
  window.VixenI18n={tr,card,history,lang:()=>lang,setLang};
  const alertOrig=window.alert.bind(window),confirmOrig=window.confirm.bind(window);
  window.alert=message=>alertOrig(tr(message));window.confirm=message=>confirmOrig(tr(message));
  document.addEventListener('DOMContentLoaded',()=>{
    for(const button of document.querySelectorAll('[data-vixen-toggle]')) button.addEventListener('click',()=>setLang(lang==='sv'?'en':'sv'));
    document.getElementById('vixen-sample')?.addEventListener('change',renderSample);
    update();
  });
})();
