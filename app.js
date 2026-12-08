function sound(label, icon, type, color, filename){
  return [label,icon,type,color,"https://raw.githubusercontent.com/marolaouani-lang/Basket-Ball-Beats/main/sons/"+encodeURIComponent(filename)];
}
const categories = {
  attaque:{title:"ATTAQUE",eyebrow:"FAIRE EXPLOSER LE COMPTEUR",items:[
    sound("2 POINTS","🏀","PANIER RÉUSSI","green","Eleven Labs - 2 points .mp3"),
    sound("2 PTS","🏀","SON BOUTON 2 PTS","green","Son Bouton 2 pts.mp3"),
    sound("3 POINTS","🎯","ELEVENLABS 3 PTS","blue","ElevenLabs - 3 pts.mp3"),
    sound("FROM DOWNTOWN","🔥","TIR À 3 POINTS","orange","ElevenLabs - From Downtown.mp3"),
    sound("NBA 3 POINTS","🎯","ANNONCE / EFFET 3 PTS","blue","NBA 3 points.mp3"),
    sound("APPLAUDISSEMENT","👏","APPLAUSE","purple","Applause - Sound Effect.mp3"),
    sound("CASH REGISTER","💰","EFFET PANIER","orange","Cash_Register_Cha-Ching__Sound_Effect__Kaching_-_Sound_-_HD_1 (trimmed by happyscribe.com).mp3"),
    sound("ANKARA","⚽","MÈME / ACTION","purple","Ankara Mini Messi vs. Getafe CF (Solo Goal Meme).mp3"),
    sound("2 POINTS (MÈME)","🎙️","VERSION HUMOUR","purple","“2 points” #community #funny.mp3")
  ]},
  defense:{title:"DÉFENSE",eyebrow:"FAIRE MONTER LA PRESSION",items:[
    sound("NOT IN MY HOUSE","🛡️","CONTRE / INTIMIDATION","blue","ElevenLabs - Not in My House.mp3"),
    sound("NOT IN MY HOUSE (EDIT)","🚫","CONTRE / INTIMIDATION","blue","Not in my house-edit.mp3"),
    sound("AIRBALL","📢","AIRHORN / RATÉ","orange","Airhorn airball sound effect.mp3"),
    sound("NBA SOUND EFFECTS","🏟️","EFFETS NBA","purple","NBA SOUND EFFECTS 3.mp3")
  ]},
  ambiance:{title:"AMBIANCE",eyebrow:"FAIRE VIBRER LA SALLE",items:[
    sound("ORGAN THEMES","🎹","ORGUE DE SALLE","purple","Famous Organ Themes at Basketball and Baseball games.mp3"),
    sound("ORGANO NBA","🎹","ORGUE NBA","purple","Órgano NBA 🏀 ⛹‍♂️ #piano #nba #pianotutorial.mp3"),
    sound("NBA SOUND","🏟️","AMBIANCE NBA","blue","NBA Sound.mp3"),
    sound("TROMPETTE","🎺","BRUITAGE","orange","Bruitage trompette.mp3"),
    sound("LAKERS SITUATION 1","💜","AMBIANCE / MOMENT FORT","purple","LA Lakers Situation 1 .mp3"),
    sound("LAKERS SITUATION 2","💜","AMBIANCE / MOMENT FORT","purple","LA Lakers Situation 2.mp3"),
    sound("LAKERS SITUATION 3","💜","AMBIANCE / MOMENT FORT","purple","LA Lakers Situation 3.mp3"),
    sound("LAKERS SITUATION 4","💜","AMBIANCE / MOMENT FORT","purple","LA Lakers Situation 4.mp3"),
    sound("FAMILLE ADDAMS","🕸️","MUSIQUE / AMBIANCE","purple","Ge ne rique - La Famille Addams-edit.mp3"),
    sound("IMPERIAL MARCH","🎬","MUSIQUE / ENTRÉE","purple","Star War - The Imperial March.mp3")
  ]},
  match:{title:"MATCH",eyebrow:"LES TEMPS FORTS DE LA RENCONTRE",items:[
    sound("LET'S GET READY","🥊","LANCEMENT DU MATCH","orange","Lets get ready to rumble Sound Effect.mp3"),
    sound("CHANGEMENT","🎺","SIGNAL / TRANSITION","orange","Changement Trompette.mp3"),
    sound("APPLAUDISSEMENT","👏","RÉACTION DU PUBLIC","purple","Applause - Sound Effect.mp3"),
    sound("NBA SOUND EFFECTS","🏟️","EFFETS DE MATCH","blue","NBA SOUND EFFECTS 3.mp3"),
    sound("CHEH","😏","MÈME / MOMENT FORT","purple","CHEH - MASKEY (mp3cut.net).mp3"),
    sound("OMG","😲","MÈME / SURPRISE","purple","OMG (meme) - Sound Effect.mp3"),
    sound("WAIT A MINUTE","🤨","MÈME / SURPRISE","purple","Wait A Minute  Who Are You Meme Sound Effect  HD  -edit.mp3"),
    sound("FAHH","😂","MÈME / HUMOUR","purple","“Fahh” - meme sound effect (mp3cut.net).mp3"),
    sound("NOT TUFF","😂","MÈME / HUMOUR","purple","This_is_not_tuff_memes_funny_shorts (trimmed by happyscribe.com).mp3")
  ]},
  "mes-sons":{title:"MES SONS",eyebrow:"TON ESPACE PERSONNEL",items:[]}
};
const grid=document.getElementById("soundGrid"), title=document.getElementById("sectionTitle"), eyebrow=document.getElementById("sectionEyebrow"), count=document.getElementById("soundCount"), state=document.getElementById("playbackState");
let currentTab="attaque", masterVolume=.8, activeAudios=[];
const offlineSoundSources={};
const realSounds={};
const soundForLabel={};
function playRealSound(key){
  const url=realSounds[key];
  if(!url){state.classList.remove("active");state.innerHTML='<span class="pulse"></span> Son réel bientôt disponible';return}
  const audio=new Audio(offlineSoundSources[url]||url);
  audio.volume=masterVolume;
  audio.preload="auto";
  activeAudios.push(audio);
  audio.addEventListener("ended",()=>{activeAudios=activeAudios.filter(a=>a!==audio);if(!activeAudios.length){state.classList.remove("active");state.innerHTML='<span class="pulse"></span> Aucun son en lecture'}});
  audio.addEventListener("error",()=>{activeAudios=activeAudios.filter(a=>a!==audio);state.classList.remove("active");state.innerHTML='<span class="pulse"></span> Son indisponible — vérifie ta connexion'});
  audio.play().then(()=>{state.classList.add("active");state.innerHTML='<span class="pulse"></span> Son réel en lecture'}).catch(()=>{activeAudios=activeAudios.filter(a=>a!==audio);state.classList.remove("active");state.innerHTML='<span class="pulse"></span> Appuie à nouveau pour autoriser le son'});
}

function playPersonalSound(url){const audio=new Audio(url);audio.volume=masterVolume;audio.preload="auto";activeAudios.push(audio);audio.addEventListener("ended",()=>{activeAudios=activeAudios.filter(a=>a!==audio);document.querySelectorAll(".sound-button.playing").forEach(x=>x.classList.remove("playing"));if(!activeAudios.length){state.classList.remove("active");state.innerHTML='<span class="pulse"></span> Aucun son en lecture'}});audio.addEventListener("error",()=>{activeAudios=activeAudios.filter(a=>a!==audio);state.classList.remove("active");state.innerHTML='<span class="pulse"></span> Impossible de lire ce MP3'});audio.play().then(()=>{state.classList.add("active");state.innerHTML='<span class="pulse"></span> Son personnel en lecture'}).catch(()=>{activeAudios=activeAudios.filter(a=>a!==audio);state.classList.remove("active");state.innerHTML='<span class="pulse"></span> Appuie à nouveau pour lancer le son'})}
async function loadPersonalSounds(){try{const response=await fetch("https://api.github.com/repos/marolaouani-lang/Basket-Ball-Beats/contents/sons?ref=main&t="+Date.now(),{cache:"no-store"});if(!response.ok)throw new Error("Bibliothèque inaccessible");const files=await response.json();categories["mes-sons"].items=files.filter(file=>file.type==="file"&&file.name.toLowerCase().endsWith(".mp3")).map(file=>{const label=file.name.replace(/\.mp3$/i,"").replace(/[_-]+/g," ").replace(/\s+/g," ").trim();const url="https://raw.githubusercontent.com/marolaouani-lang/Basket-Ball-Beats/main/sons/"+encodeURIComponent(file.name);return[label,"🎵","MP3","purple",url]});if(currentTab==="mes-sons")render();}catch(error){if(currentTab==="mes-sons"){grid.innerHTML='<div class="empty-state"><div>⚠️</div><h3>SONS NON CHARGÉS</h3><p>Vérifie ta connexion puis actualise l’application.</p></div>';count.textContent="Erreur de chargement"}}}
function render(){const data=categories[currentTab];title.textContent=data.title;eyebrow.textContent=data.eyebrow;count.textContent=data.items.length?data.items.length+" sons":(currentTab==="mes-sons"?"Chargement…":"Bientôt disponible");grid.innerHTML="";if(!data.items.length){grid.innerHTML='<div class="empty-state"><div>⭐</div><h3>TES SONS PERSONNELS</h3><p>'+(currentTab==="mes-sons"?"Chargement de tes fichiers MP3…":"Aucun son disponible pour le moment.")+'</p></div>';return}data.items.forEach((item,i)=>{const b=document.createElement("button");b.className="sound-button "+item[3];b.innerHTML='<span class="sound-icon">'+item[1]+'</span><span class="sound-name">'+item[0]+'</span><span class="sound-type">'+item[2]+'</span>';b.addEventListener("click",()=>{if(item[0]==="SILENCE..."){document.getElementById("stopAll").click();return}document.querySelectorAll(".sound-button.playing").forEach(x=>x.classList.remove("playing"));b.classList.add("playing");if(item[4])playPersonalSound(item[4]);else playRealSound(soundForLabel[item[0]])});grid.appendChild(b)})}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{document.querySelector(".tab.active")?.classList.remove("active");b.classList.add("active");currentTab=b.dataset.tab;render();if(currentTab==="mes-sons")loadPersonalSounds()}));
document.getElementById("masterVolume").addEventListener("input",e=>{masterVolume=Number(e.target.value)/100;document.getElementById("volumeValue").value=e.target.value+"%";activeAudios.forEach(a=>a.volume=masterVolume)});
document.getElementById("stopAll").addEventListener("click",()=>{activeAudios.forEach(a=>{try{a.pause();a.currentTime=0}catch(e){}});activeAudios=[];document.querySelectorAll(".sound-button.playing").forEach(x=>x.classList.remove("playing"));state.classList.remove("active");state.innerHTML='<span class="pulse"></span> Lecture arrêtée'});
document.getElementById("themeToggle").addEventListener("click",()=>document.body.classList.toggle("light"));
if("serviceWorker"in navigator&&location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
render();
loadPersonalSounds();