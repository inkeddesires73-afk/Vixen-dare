(() => {
  const tabs=new Set(['vision','terms','levels','safety','rules']);
  const subs=new Set(['vixen','hotwife','analys']);
  const params=new URLSearchParams(location.search);
  const tab=params.get('view'), sub=params.get('topic');
  if (location.hash!=='#backup-help' && tabs.has(tab)) {
    switchTab(tab,false);
    if(tab==='terms'&&subs.has(sub))switchSubTab(sub);
  }
})();
