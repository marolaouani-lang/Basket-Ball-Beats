// BASKET SOUND DJ - commandes personnalisées des boutons
function readSavedObject(key,fallback){try{return JSON.parse(localStorage.getItem(key)||fallback)}catch(e){return JSON.parse(fallback)}}
const buttonPrefs=readSavedObject('basketButtonPrefs','{}');
// Ne jamais laisser un ancien réglage local masquer les boutons de base.
const hiddenButtons=new Set();
const buttonAudio=new Map();
function persistButtonSettings(){localStorage.setItem('basketButtonPrefs',JSON.stringify(buttonPrefs));localStorage.setItem('basketHiddenButtons',JSON.stringify([...hiddenButtons]));}
function buttonId(tab,label){return tab+'::'+label;}
function shownLabel(tab,label){return buttonPrefs[buttonId(tab,label)]||label;}
function updatePlayback(message,active=true){state.classList.toggle('active',active);state.innerHTML='<span class="pulse"></span> '+message;}
function isAirballException(label){const name=String(label||'').toLowerCase().replace(/\.mp3$/,'').replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim();return name==='airhorn airball sound effect'||name==='air horn airball sound effect';}
function stopTrackedAudio(audio,button){try{audio.pause();audio.currentTime=0;}catch(e){}activeAudios=activeAudios.filter(a=>a!==audio);if(button){buttonAudio.delete(button);button.classList.remove('playing','paused');}}
function playTracked(url,button,label){
  const special=isAirballException(label);
  const existing=buttonAudio.get(button);
  if(existing&&!existing.ended)return;
  // Les sons classiques ne se superposent jamais. L'airhorn airball est l'unique exception.
  for(const [otherButton,audio] of [...buttonAudio.entries()]){
    const otherSpecial=isAirballException(otherButton.dataset.soundLabel);
    if(!special&&!otherSpecial)stopTrackedAudio(audio,otherButton);
  }
  const audio=new Audio(url);audio.volume=masterVolume;audio.preload='auto';audio.loop=false;
  activeAudios.push(audio);buttonAudio.set(button,audio);
  const cleanup=()=>{activeAudios=activeAudios.filter(a=>a!==audio);if(buttonAudio.get(button)===audio)buttonAudio.delete(button);button.classList.remove('playing','paused');if(!activeAudios.length)updatePlayback('Aucun son en lecture',false);};
  audio.addEventListener('ended',cleanup,{once:true});
  audio.addEventListener('error',()=>{cleanup();updatePlayback('Son indisponible — vérifie ta connexion',false);},{once:true});
  audio.play().then(()=>{button.classList.add('playing');updatePlayback(special?'Airhorn Airball en lecture — superposition autorisée':'Son en lecture');}).catch(()=>{cleanup();updatePlayback('Appuie à nouveau pour autoriser le son',false);});
}
playRealSound=function(key,button,label){const url=realSounds[key];if(!url){updatePlayback('Son réel bientôt disponible',false);return;}playTracked(offlineSoundSources[url]||url,button,label);};
playPersonalSound=function(url,button,label){playTracked(url,button,label);};
pauseOrResumeButton=function(button){const audio=buttonAudio.get(button);if(!audio)return;const control=button.querySelector('.sound-pause');if(audio.paused){audio.play().then(()=>{button.classList.remove('paused');button.classList.add('playing');if(control)control.innerHTML='<span class="pause-symbol">Ⅱ</span>';updatePlayback('Son repris');}).catch(()=>updatePlayback('Impossible de reprendre le son',false));}else{audio.pause();button.classList.remove('playing');button.classList.add('paused');if(control)control.innerHTML='<span class="play-symbol">▶</span>';updatePlayback('Son en pause');}};
manageSoundButton=function(tab,item){const key=buttonId(tab,item[0]);const choice=prompt('Options du bouton :\n1 = Renommer\n2 = Supprimer\n\nEntre 1 ou 2');if(choice==='1'){const name=prompt('Nouveau nom :',shownLabel(tab,item[0]));if(name&&name.trim()){buttonPrefs[key]=name.trim();persistButtonSettings();render();}}else if(choice==='2'&&confirm('Masquer ce bouton sur cet appareil ? Le fichier MP3 original restera sur GitHub.')){hiddenButtons.add(key);persistButtonSettings();render();}};
render=function(){
 const data=categories[currentTab];title.textContent=data.title;eyebrow.textContent=data.eyebrow;
 const items=data.items.filter(item=>!hiddenButtons.has(buttonId(currentTab,item[0])));
 count.textContent=items.length+' sons';grid.innerHTML='';
 if(!items.length){const personal=currentTab==='mes-sons';grid.innerHTML='<div class="empty-state"><div>'+(personal?'⭐':'🏀')+'</div><h3>'+(personal?'TES SONS PERSONNELS':'ONGLET VIDE')+'</h3><p>'+(personal?'Aucun son personnel disponible pour le moment.':'Les sons de cet onglet ont été retirés. Utilise « Mes sons » pour lancer ta bibliothèque audio.')+'</p></div>';return;}
 items.forEach(item=>{
  const tile=document.createElement('div');tile.className='sound-button '+item[3];tile.dataset.soundLabel=item[0];
  const main=document.createElement('button');main.type='button';main.className='sound-main';main.setAttribute('aria-label','Jouer '+shownLabel(currentTab,item[0]));
  main.innerHTML='<span class="sound-icon">'+item[1]+'</span><span class="sound-name"></span><span class="sound-type"></span>';
  main.querySelector('.sound-name').textContent=shownLabel(currentTab,item[0]);main.querySelector('.sound-type').textContent=item[2];
  const pause=document.createElement('button');pause.type='button';pause.className='sound-pause';pause.setAttribute('aria-label','Mettre en pause ou reprendre');pause.innerHTML='<span class="pause-symbol">Ⅱ</span>';pause.addEventListener('click',e=>{e.stopPropagation();pauseOrResumeButton(tile);});
  const menu=document.createElement('button');menu.type='button';menu.className='sound-menu';menu.textContent='⋯';menu.setAttribute('aria-label','Options du son');menu.addEventListener('click',e=>{e.stopPropagation();manageSoundButton(currentTab,item);});
  main.addEventListener('click',()=>{const current=buttonAudio.get(tile);if(current&&!current.ended){if(current.paused)pauseOrResumeButton(tile);return;}if(item[0]==='SILENCE...'){document.getElementById('stopAll').click();return;}if(item[4])playPersonalSound(item[4],tile,item[0]);else playRealSound(soundForLabel[item[0]],tile,item[0]);});
  tile.append(main,pause,menu);grid.appendChild(tile);
 });
};
render();
document.getElementById('stopAll').addEventListener('click',()=>{for(const [button,audio] of [...buttonAudio.entries()])stopTrackedAudio(audio,button);buttonAudio.clear();},true);
