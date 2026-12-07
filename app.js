const categories = {
  attaque:{title:"ATTAQUE",eyebrow:"FAIRE EXPLOSER LE COMPTEUR",items:[["2 POINTS","🏀","PANIER RÉUSSI","green","https://raw.githubusercontent.com/marolaouani-lang/Basket-Ball-Beats/main/sons/Eleven%20Labs%20-%202%20points%20.mp3"]]},
  defense:{title:"DÉFENSE",eyebrow:"FAIRE MONTER LA PRESSION",items:[]},
  ambiance:{title:"AMBIANCE",eyebrow:"FAIRE VIBRER LA SALLE",items:[]},
  match:{title:"MATCH",eyebrow:"LES TEMPS FORTS DE LA RENCONTRE",items:[]},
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