const buttonPrefs=JSON.parse(localStorage.getItem("basketButtonPrefs")||"{}");
const hiddenButtons=new Set(JSON.parse(localStorage.getItem("basketHiddenButtons")||"[]"));
const buttonAudio=new Map();
function persistButtonSettings(){localStorage.setItem("basketButtonPrefs",JSON.stringify(buttonPrefs));localStorage.setItem("basketHiddenButtons",JSON.stringify([...hiddenButtons]));}
function buttonId(tab,label){return tab+"::"+label;}
function shownLabel(tab,label){return buttonPrefs[buttonId(tab,label)]||label;}
function updatePlayback(message,active=true){state.classList.toggle("active",active);state.innerHTML='<span class="pulse"></span> '+message;}
function isAirballException(label){return String(label||"").toLowerCase().replace(/\\.mp3$/,"").replace(/\\s+/g," ").trim()==="airhorn airball sound effect";}
function playTracked(url,button,label){
  const special=isAirballException(label);
  const existing=buttonAudio.get(button);
  if(existing&&!existing.ended)return;
  // Tous les sons ordinaires sont exclusifs. Le son Airhorn Airball peut se superposer.
  activeAudios.slice().forEach(audio=>{
    const owner=[...buttonAudio.entries()].find(([,value])=>value===audio);
    const ownerIsSpecial=owner&&isAirballException(owner[0].dataset.soundLabel);
    if(!special&&!ownerIsSpecial){try{audio.pause();audio.currentTime=0;}catch(e){}activeAudios=activeAudios.filter(x=>x!==audio);if(owner){owner[0].classList.remove("playing");buttonAudio.delete(owner[0]);}}
  });
  const audio=new Audio(url);audio.volume=masterVolume;audio.preload="auto";audio.loop=false;
  activeAudios.push(audio);buttonAudio.set(button,audio);
  const cleanup=()=>{activeAudios=activeAudios.filter(x=>x!==audio);buttonAudio.delete(button);button.classList.remove("playing");if(!activeAudios.length)updatePlayback("Aucun son en lecture",false);};
  audio.addEventListener("ended",cleanup,{once:true});
  audio.addEventListener("error",()=>{cleanup();updatePlayback("Son indisponible — vérifie ta connexion",false);},{once:true});
  audio.play().then(()=>{button.classList.add("playing");updatePlayback(special?"Airhorn Airball en lecture — superposition autorisée":"Son en lecture");}).catch(()=>{cleanup();updatePlayback("Appuie à nouveau pour autoriser le son",false);});
}
playRealSound=function(key,button,label){const url=realSounds[key];if(!url){updatePlayback("Son réel bientôt disponible",false);return;}playTracked(offlineSoundSources[url]||url,button,label);};
playPersonalSound=function(url,button,label){playTracked(url,button,label);};
pauseOrResumeButton=function(button){const audio=buttonAudio.get(button);if(!audio)return;const control=button.querySelector(".sound-pause");if(audio.paused){audio.play().then(()=>{button.classList.add("playing");if(control)control.innerHTML="<span class=\\"pause-symbol\\">Ⅱ</span>";updatePlayback("Son repris");});}else{audio.pause();button.classList.remove("playing");if(control)control.innerHTML="<span class=\\"play-symbol\\">▶</span>";updatePlayback("Son en pause");}};
manageSoundButton=function(tab,item){const key=buttonId(tab,item[0]);const choice=prompt("Options du bouton :\n1 = Renommer\n2 = Supprimer\n\nEntre 1 ou 2");if(choice==="1"){const name=prompt("Nouveau nom :",shownLabel(tab,item[0]));if(name&&name.trim()){buttonPrefs[key]=name.trim();persistButtonSettings();render();}}else if(choice==="2"&&confirm("Masquer ce bouton sur cet appareil ? Le fichier MP3 original restera sur GitHub.")){hiddenButtons.add(key);persistButtonSettings();render();}};
render=function(){const data=categories[currentTab];title.textContent=data.title;eyebrow.textContent=data.eyebrow;const items=data.items.filter(item=>!hiddenButtons.has(buttonId(currentTab,item[0])));count.textContent=items.length+" sons";grid.innerHTML="";if(!items.length){grid.innerHTML='<div class="empty-state"><div>⭐</div><h3>TES SONS PERSONNELS</h3><p>Aucun son disponible pour le moment.</p></div>';return;}items.forEach(item=>{const tile=document.createElement("div");tile.className="sound-button "+item[3];tile.dataset.soundLabel=item[0];const main=document.createElement("button");main.type="button";main.className="sound-main";main.innerHTML='<span class="sound-icon">'+item[1]+'</span><span class="sound-name"></span><span class="sound-type"></span>';main.querySelector(".sound-name").textContent=shownLabel(currentTab,item[0]);main.querySelector(".sound-type").textContent=item[2];const pause=document.createElement("button");pause.type="button";pause.className="sound-pause";pause.textContent="";pause.setAttribute("aria-label","Pause ou reprendre");pause.innerHTML="<span class=\"pause-symbol\">Ⅱ</span>";pause.addEventListener("click",()=>pauseOrResumeButton(tile));const menu=document.createElement("button");menu.type="button";menu.className="sound-menu";menu.textContent="⋯";menu.addEventListener("click",()=>manageSoundButton(currentTab,item));main.addEventListener("click",()=>{const current=buttonAudio.get(tile);if(current&&!current.paused&&!current.ended)return;if(item[0]==="SILENCE..."){document.getElementById("stopAll").click();return;}if(item[4])playPersonalSound(item[4],tile,item[0]);else playRealSound(soundForLabel[item[0]],tile,item[0]);});tile.append(main,pause,menu);grid.appendChild(tile);});};
render();

document.getElementById("stopAll").addEventListener("click",()=>{buttonAudio.clear();},true);
