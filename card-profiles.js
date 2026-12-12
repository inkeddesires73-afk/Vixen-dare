(() => {
 'use strict';
 const profiles=window.VIXEN_CARD_PROFILES||{};
 const axes={
  sv:[['Risk','Social tröskel: hur stort eller känsligt steget är.'],['Exponering','Hur synlig situationen är i den beskrivna miljön. Ett intensivt uppdrag kan vara helt avskilt.'],['Fysiskt','Hur omfattande den fysiska kontakten är.'],['Lekfullhet','Hur mycket uppdraget bygger på retande eller lek.'],['Intensitet','Hur laddat själva uppdraget är.']],
  en:[['Risk','Social stakes: how big or sensitive a step it is.'],['Exposure','How visible the situation is in the setting described. An intense card can still take place in private.'],['Physical','How much physical contact the card involves.'],['Playfulness','How much the card relies on teasing or play.'],['Intensity','How charged the challenge itself is.']]
 };
 const examples=[
  ['vix_n1_032','Exemplet är en lekfull öppning med låg intensitet. Samtalet sker vid baren, så kortet är mer synligt än nivåkurvan antyder.','A playful opening with low intensity. The conversation takes place at the bar, so it is more visible than the level profile suggests.'],
  ['vix_n2_063','Ett litet fysiskt steg utan att släppa det lekfulla. Den mörka loungen håller nere synligheten.','A small step into physical contact that stays playful. The dim lounge keeps it relatively discreet.'],
  ['vix_n3_063','Kontakten är tydligare än på de första nivåerna, men den sker diskret i en mörk lounge.','The contact is more intimate than at the earlier levels, but it stays discreet in the dim lounge.'],
  ['vix_n4_032','Kortet ligger nära nivåns fysiska intensitet. Den låga exponeringen speglar att uppdraget sker ostört.','The card fits the level for physical intensity. Its low exposure reflects the private setting.'],
  ['vix_n5_121','Hög intensitet, låg exponering. Det är ett omfattande uppdrag, men det sker avskilt.','High intensity, low exposure. It is an intense challenge that takes place in private.']
 ];
 const locale=()=>(window.VixenI18n?.lang()||document.documentElement.lang)==='en'?'en':'sv';
 const choose=(sv,en)=>locale()==='en'?en:sv;
 const point=(i,r)=>{const a=-Math.PI/2+Math.PI*2*i/5;return [180+Math.cos(a)*r,138+Math.sin(a)*r];};
 const polygon=values=>values.map((v,i)=>point(i,81*v/10).map(p=>p.toFixed(1)).join(',')).join(' ');
 function svg(values){
  const grid=[2,4,6,8,10].map(v=>'<polygon points="'+polygon(Array(5).fill(v))+'" fill="none"/>').join('');
  const spokes=axes.sv.map((_,i)=>{const [x,y]=point(i,81);return '<line x1="180" y1="138" x2="'+x+'" y2="'+y+'"/>';}).join('');
  const labels=axes[locale()].map(([label],i)=>{
    const [rawX,y]=point(i,107);
    const x=rawX+(i===1?-8:i===4?8:0);
    return '<text class="vixen-profile-axis-label" fill="currentColor" x="'+x+'" y="'+(y+(i===0?-3:4))+'" text-anchor="'+(i===0?'middle':i<3?'start':'end')+'">'
      +label+'<tspan class="vixen-profile-axis-value" x="'+x+'" dy="18">'+values[i]+'/10</tspan></text>';
  }).join('');
  return '<svg viewBox="0 0 360 260" aria-hidden="true" focusable="false"><g class="profile-rings">'+grid+spokes+'</g><polygon points="'+polygon(values)+'" fill="#db858b" fill-opacity=".29" stroke="#cf747d" stroke-width="2.75"/>'+labels+'</svg>';
 }
 function cardMarkup(id, open=false){
  if(!Object.hasOwn(profiles,id))return '';
  const values=profiles[id];
  const list=axes[locale()].map(([label],i)=>'<li>'+label+': <strong>'+values[i]+'/10</strong></li>').join('');
  return '<details class="vixen-card-profile" data-profile-id="'+id+'"'+(open?' open':'')+'><summary>'+choose('Visa kortprofil','View card profile')+'</summary><div class="vixen-profile-content">'+svg(values)+'<ul class="vixen-profile-score-list vixen-profile-sr-only">'+list+'</ul></div></details>';
 }
 function guideUpdate(idx){
  const box=document.getElementById('profile-guide-example');
  const example=examples[idx];
  if(!box||!example||typeof VIXEN_DATABASE==='undefined')return;
  const [id,svWhy,enWhy]=example;
  const card=VIXEN_DATABASE.find(c=>c.id===id);
  if(!card)return;
  const english=locale()==='en'&&window.VIXEN_CARD_EN?.[id];
  document.getElementById('profile-example-context').textContent=english?english[0]:card.context;
  document.getElementById('profile-example-task').textContent=english?english[1]:card.text;
  document.getElementById('profile-example-why').textContent=choose(svWhy,enWhy);
  const values=profiles[id];
  const scores=box.querySelector('.vixen-profile-score-list');
  scores.replaceChildren(...axes[locale()].map(([label],i)=>{
    const li=document.createElement('li');li.textContent=label+': '+values[i]+'/10';return li;
  }));
 }
 function guideAxisNotes(){
  const target=document.getElementById('profile-axis-notes');
  if(!target)return;
  target.replaceChildren(...axes[locale()].map(([label,definition])=>{
   const div=document.createElement('div'),b=document.createElement('strong');
   b.textContent=label+': ';div.append(b,definition);return div;
  }));
 }
 window.VixenProfiles={cardMarkup,guideUpdate,guideAxisNotes,exampleScores:idx=>examples[idx]&&profiles[examples[idx][0]]};
})();
