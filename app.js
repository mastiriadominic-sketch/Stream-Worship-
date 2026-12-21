// Stream Worship app.js
const $=id=>document.getElementById(id);
let stream=null,mediaRecorder=null,recordedChunks=[];
let isLive=false,isRecording=false,captionsOn=true;
let currentSource="CAM 1 Pastor",liveSeconds=0,recSeconds=0;
let volumes={mic:75,keys:60,guitar:55,drums:50,play:65,master:80};
let muted={},outputs={Facebook:false,YouTube:false,TikTok:false};
let deferredInstall=null;

// INSTALL
window.addEventListener("beforeinstallprompt",e=>{
  e.preventDefault();deferredInstall=e;
});
$("installBtn").onclick=async()=>{
  if(deferredInstall){
    deferredInstall.prompt();
    await deferredInstall.userChoice;
    deferredInstall=null;
  }else{
    showInstallHelp();
  }
};
function showInstallHelp(){
  document.querySelector("#website .sub").innerHTML=
  "Install help: open this site in <b>Chrome</b>, tap ⋮ menu, tap <b>Install app</b> or <b>Add to Home screen</b>. If no install option, icon files must be named icon-192.png and icon-512.png.";
}
if("serviceWorker" in navigator){
  navigator.serviceWorker.register("sw.js").catch(()=>{});
}

// OPEN / EXIT
function openApp(){
  $("website").classList.add("hidden");
  $("app").classList.remove("hidden");
  window.scrollTo(0,0);
}
function exitApp(){
  stopCamera();
  $("app").classList.add("hidden");
  $("website").classList.remove("hidden");
}
function navTo(name,btn){
  document.querySelectorAll(".bottomNav button").forEach(b=>b.classList.remove("active"));
  if(btn)btn.classList.add("active");
  if(name==="Scenes")document.querySelector(".left").scrollIntoView({behavior:"smooth"});
  if(name==="Studio")document.querySelector(".center").scrollIntoView({behavior:"smooth"});
}

// CLOCK + STATS
setInterval(()=>{
  if(isLive)liveSeconds++;
  const h=String(Math.floor(liveSeconds/3600)).padStart(2,"0");
  const m=String(Math.floor(liveSeconds/60)%60).padStart(2,"0");
  const s=String(liveSeconds%60).padStart(2,"0");
  $("clock").textContent=h+":"+m+":"+s;
  $("cpuStat").textContent=(8+Math.floor(Math.random()*18))+"%";
  $("fpsStat").textContent=stream?60:0;
  $("bitrate").textContent=isLive?(5+Math.random()*2).toFixed(1)+" Mbps":"0 Mbps";
  animateMeters();
},1000);
function animateMeters(){
  const map={meterMic:"mic",meterKeys:"keys",meterGuitar:"guitar",meterDrums:"drums",meterPlay:"play",meterMaster:"master"};
  for(const id in map){
    const key=map[id],el=$(id);
    if(!el)continue;
    el.style.width=(muted[key]?0:Math.random()*volumes[key])+"%";
  }
}

// OUTPUTS
function toggleOutput(name,btn){
  outputs[name]=!outputs[name];
  btn.classList.toggle("on",outputs[name]);
  const dot={Facebook:"dotFb",YouTube:"dotYt",TikTok:"dotTt"}[name];
  $(dot).style.opacity=outputs[name]?1:.25;
}
function showAnalytics(){
  showSlide("Analytics","Viewers: "+$("viewerStat").textContent+"\nFacebook / YouTube / TikTok stats connect with server.","");
}

// SCENES / SOURCES
function selectSource(name,el){
  currentSource=name;
  document.querySelectorAll(".source").forEach(s=>s.classList.remove("active"));
  if(el)el.classList.add("active");
  $("programTitle").textContent=name;
  if(name.includes("CAM"))startCam();
}
function addScene(){
  const name=prompt("Scene name:","New Scene");
  if(!name)return;
  const div=document.createElement("div");
  div.className="source";
  div.innerHTML="<div class='thumb cam2'>🎬</div><b>"+name+"</b>";
  div.onclick=()=>selectSource(name,div);
  $("sceneList").appendChild(div);
}
function toggleVisible(btn){
  const card=btn.closest(".source");
  card.style.opacity=card.style.opacity==="0.35"?"1":"0.35";
  btn.textContent=card.style.opacity==="0.35"?"🚫":"👁";
}
function lockSource(btn){
  btn.textContent=btn.textContent==="🔒"?"🔓":"🔒";
}
function addSource(){
  $("sourceMenu").classList.remove("hidden");
  $("noCam").classList.add("hidden");
  $("slideText").classList.add("hidden");
}
function closeSourceMenu(){
  $("sourceMenu").classList.add("hidden");
  if(!stream)$("noCam").classList.remove("hidden");
}
function showSlide(title,body,ref){
  closeSourceMenu();
  $("noCam").classList.add("hidden");
  $("slideText").classList.remove("hidden");
  $("slideTitle").textContent=title;
  $("slideBody").textContent=body;
  $("slideRef").textContent=ref||"";
  $("programTitle").textContent=title;
}
function clearOverlay(){
  $("slideText").classList.add("hidden");
  $("lowerThird").classList.add("hidden");
  $("logoOverlay").classList.add("hidden");
  if(!stream)$("noCam").classList.remove("hidden");
}
// APP CHUNK 2 HERE
// CAMERA / SCREEN
async function startCam(){
  closeSourceMenu();
  try{
    stopCamera();
    stream=await navigator.mediaDevices.getUserMedia({
      video:{width:{ideal:1920},height:{ideal:1080},frameRate:{ideal:60}},
      audio:{echoCancellation:true,noiseSuppression:true}
    });
    $("camVideo").srcObject=stream;
    $("camVideo").classList.remove("hidden");
    $("programImage").classList.add("hidden");
    $("programMediaVideo").classList.add("hidden");
    $("noCam").classList.add("hidden");
    $("slideText").classList.add("hidden");
    $("ndiStatus").textContent="Camera Connected";
    $("programTitle").textContent=currentSource;
  }catch(e){
    showSlide("Camera Blocked","Allow camera permission in Chrome site settings, then tap Connect Camera again.\n"+e.message,"");
  }
}
async function startScreenShare(){
  closeSourceMenu();
  try{
    stopCamera();
    stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:true});
    $("camVideo").srcObject=stream;
    $("noCam").classList.add("hidden");
    $("slideText").classList.add("hidden");
    $("programTitle").textContent="Screen Share";
    $("ndiStatus").textContent="Screen Connected";
  }catch(e){
    showSlide("Screen Share","Screen share cancelled or not supported on this phone. Use laptop Chrome.","");
  }
}
function stopCamera(){
  if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}
  $("camVideo").srcObject=null;
  $("ndiStatus").textContent="Cameras Offline";
}
function deviceSetup(){
  showSlide("Device Setup",
  "HDMI Camera: HDMI capture card into laptop/phone, then Connect Camera.\nUSB Camera: plug in, then Connect Camera.\nNDI: laptop bridge app required.\nPhone Camera: tap Connect Camera.",
  "Stream Worship Devices");
}

// IMAGE / VIDEO / AUDIO FILES
function pickFile(accept,handler){
  const input=document.createElement("input");
  input.type="file";input.accept=accept;
  input.onchange=()=>{if(input.files[0])handler(input.files[0]);};
  input.click();
}
function pickImage(){
  pickFile("image/*",file=>{
    closeSourceMenu();
    $("programImage").src=URL.createObjectURL(file);
    $("programImage").classList.remove("hidden");
    $("noCam").classList.add("hidden");
    $("slideText").classList.add("hidden");
    $("programTitle").textContent="Image / Logo";
  });
}
function pickVideo(){
  pickFile("video/*",file=>{
    closeSourceMenu();
    const v=$("programMediaVideo");
    v.src=URL.createObjectURL(file);
    v.classList.remove("hidden");
    $("noCam").classList.add("hidden");
    $("slideText").classList.add("hidden");
    $("programTitle").textContent="Video";
    v.play();
  });
}
function pickAudio(){
  pickFile("audio/*",file=>{
    const audio=new Audio(URL.createObjectURL(file));
    audio.volume=volumes.play/100;
    audio.play();
    showSlide("Audio Playing",file.name,"Playback");
  });
}
function addTextSource(){
  const text=prompt("Text to show:","God is Good");
  if(text)showSlide("",text,"");
}
function addBrowserSource(){
  const url=prompt("Website URL:","https://");
  if(url)showSlide("Browser Source",url,"Browser source needs server proxy for some sites");
}

// LYRICS
const songs=[
 {title:"Amazing Grace",lines:["Amazing grace how sweet the sound","That saved a wretch like me","I once was lost but now am found","Was blind but now I see"]},
 {title:"How Great Thou Art",lines:["Then sings my soul my Saviour God to Thee","How great Thou art","How great Thou art"]}
];
let songIndex=0,lineIndex=0;
function showLyrics(){
  const song=songs[songIndex];
  showSlide(song.title,song.lines[lineIndex]+"\n\nTap Lyrics again for next line","🎵 Lyrics");
  lineIndex++;
  if(lineIndex>=song.lines.length){lineIndex=0;songIndex=(songIndex+1)%songs.length;}
}

// BIBLE
const verses=[
 {ref:"John 3:16",text:"For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life."},
 {ref:"Psalm 23:1",text:"The LORD is my shepherd; I shall not want."},
 {ref:"Philippians 4:13",text:"I can do all things through Christ which strengtheneth me."},
 {ref:"Isaiah 41:10",text:"Fear thou not; for I am with thee: be not dismayed; for I am thy God."}
];
let verseIndex=0;
function showVerse(){
  const v=verses[verseIndex];
  showSlide("📖 "+v.ref,v.text,"Tap Verse again for next verse");
  verseIndex=(verseIndex+1)%verses.length;
}
function showWelcomeSlide(){
  const church=localStorage.getItem("churchName")||"Stream Worship";
  showSlide("Welcome to "+church,"We are glad you joined us.\nGod bless you.","✝ Sunday Service");
}

// COUNTDOWN / LOWER THIRD / LOGO
let countdownTimer=null;
function showCountdown(){
  closeSourceMenu();
  $("countdown").classList.remove("hidden");
  let sec=300;
  clearInterval(countdownTimer);
  countdownTimer=setInterval(()=>{
    sec--;
    $("countTime").textContent=String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0");
    if(sec<=0){clearInterval(countdownTimer);$("countdown").classList.add("hidden");}
  },1000);
}
function showLowerThird(){
  const name=prompt("Name:","Pastor Name");
  if(!name)return;
  const title=prompt("Title:","Senior Pastor");
  $("lowerName").textContent=name;
  $("lowerTitle").textContent=title||"";
  $("lowerThird").classList.remove("hidden");
  closeSourceMenu();
}
function toggleLowerThird(){$("lowerThird").classList.toggle("hidden");}
function toggleLogo(){$("logoOverlay").classList.toggle("hidden");}
// APP CHUNK 3 HERE
// AUDIO MIXER
function setVolume(key,value){
  volumes[key]=Number(value);
  if(key==="master"&&$("programMediaVideo"))$("programMediaVideo").volume=value/100;
}
function toggleMute(key,btn){
  muted[key]=!muted[key];
  btn.classList.toggle("on",muted[key]);
  btn.textContent=muted[key]?"Unmute":"Mute";
  if(key==="mic"&&stream)stream.getAudioTracks().forEach(t=>t.enabled=!muted[key]);
}
function toggleSolo(btn){btn.classList.toggle("on");}

// TRANSITIONS / PROGRAM TOOLS
$("transitionMs").oninput=e=>$("transitionVal").textContent=e.target.value+"ms";
function doTransition(){
  const type=$("transitionType").value;
  const p=$("program");
  p.classList.remove("fadeIn","slideIn","zoomIn");
  void p.offsetWidth;
  if(type==="Fade")p.classList.add("fadeIn");
  if(type==="Slide")p.classList.add("slideIn");
  if(type==="Zoom")p.classList.add("zoomIn");
}
function studioMode(){
  showSlide("Studio Mode","Preview scene selected on left.\nTap Transition to send to Program.","Studio");
}
function toggleSafeAreas(){$("safeAreas").classList.toggle("hidden");}
function toggleFullscreen(){
  const p=$("program");
  if(document.fullscreenElement)document.exitFullscreen();
  else if(p.requestFullscreen)p.requestFullscreen();
}
function takeScreenshot(){
  const v=$("camVideo");
  if(!stream){showSlide("Screenshot","Connect camera first, then screenshot.","");return;}
  const c=document.createElement("canvas");
  c.width=v.videoWidth||1280;c.height=v.videoHeight||720;
  c.getContext("2d").drawImage(v,0,0,c.width,c.height);
  const a=document.createElement("a");
  a.href=c.toDataURL("image/png");
  a.download="stream-worship.png";
  a.click();
}
function toggleCaptions(){
  captionsOn=!captionsOn;
  $("ccBtn").textContent=captionsOn?"ON":"OFF";
  $("captionBar").classList.toggle("hidden",!captionsOn);
  if(captionsOn)startCaptions();
}
function startCaptions(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){$("captionBar").textContent="Captions need Chrome speech recognition";return;}
  const rec=new SR();
  rec.continuous=true;rec.interimResults=true;rec.lang="en-US";
  rec.onresult=e=>{
    let text="";
    for(const r of e.results)text+=r[0].transcript;
    $("captionBar").textContent=text;
  };
  rec.onend=()=>{if(captionsOn)try{rec.start();}catch(e){}};
  try{rec.start();}catch(e){}
}

// GO LIVE / RECORD
function toggleLive(){
  if(!isLive){
    const chosen=Object.keys(outputs).filter(k=>outputs[k]);
    if(!chosen.length){showSlide("GO LIVE","Select Facebook, YouTube or TikTok at the top first.","");return;}
    if(!stream){showSlide("GO LIVE","Connect camera first, then GO LIVE.\nReal streaming needs RTMP server + stream keys.","");return;}
    isLive=true;liveSeconds=0;
    $("liveBtn").textContent="■ STOP LIVE";
    $("liveBtn").classList.add("on");
    $("liveBadge").textContent="● LIVE";
    $("liveBadge").classList.add("on","pulse");
    showSlide("You are LIVE","Streaming to: "+chosen.join(", ")+"\nServer connection is next section.","🔴 LIVE");
    setTimeout(()=>$("slideText").classList.add("hidden"),2500);
  }else{
    isLive=false;
    $("liveBtn").textContent="● GO LIVE";
    $("liveBtn").classList.remove("on");
    $("liveBadge").textContent="● PREVIEW";
    $("liveBadge").classList.remove("on","pulse");
    showSlide("Live Ended","Duration: "+$("clock").textContent,"Stream Worship");
  }
}
function toggleRecord(){
  if(!isRecording){
    if(!stream){showSlide("Recording","Connect camera first, then record.","");return;}
    recordedChunks=[];
    mediaRecorder=new MediaRecorder(stream);
    mediaRecorder.ondataavailable=e=>recordedChunks.push(e.data);
    mediaRecorder.onstop=saveRecording;
    mediaRecorder.start();
    isRecording=true;recSeconds=0;
    $("recordBtn").textContent="⏹ Stop Recording";
    $("recBadge").classList.remove("hidden");
    window.recTimer=setInterval(()=>{
      recSeconds++;
      $("recTime").textContent=String(Math.floor(recSeconds/60)).padStart(2,"0")+":"+String(recSeconds%60).padStart(2,"0");
    },1000);
  }else{
    mediaRecorder.stop();
    isRecording=false;
    clearInterval(window.recTimer);
    $("recordBtn").textContent="⏺ Start Recording";
    $("recBadge").classList.add("hidden");
  }
}
function saveRecording(){
  const blob=new Blob(recordedChunks,{type:"video/webm"});
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download="stream-worship-recording.webm";
  a.click();
}
function toggleVirtualCam(){
  showSlide("Virtual Camera","Browser cannot create system virtual camera.\nLaptop bridge app required for Zoom/Meet.","OBS Feature");
}
function toggleReplay(){
  showSlide("Replay Buffer","Replay needs recording buffer server section.\nStart Recording first for now.","Replay");
}

// SETTINGS / PROFILES / COMMENTS
function showPanel(name){
  if(name==="Stream Keys"){
    const fb=prompt("Facebook stream key (saved on this device only):",localStorage.getItem("fbKey")||"");
    if(fb!==null)localStorage.setItem("fbKey",fb);
    const yt=prompt("YouTube stream key:",localStorage.getItem("ytKey")||"");
    if(yt!==null)localStorage.setItem("ytKey",yt);
    showSlide("Stream Keys Saved","Keys saved on this device.\nNever share stream keys.","🔑 Secure");
    return;
  }
  showSlide(name,"Video: 1920x1080 60fps\nAudio: 48kHz Stereo\nEncoder: Browser / Server RTMP\nOutput: Facebook, YouTube, TikTok","Stream Worship");
}
function switchProfile(name){
  $("adminName").textContent=name;
  showSlide("Profile",name+" selected","Profiles");
}
function addProfile(){
  const name=prompt("Profile name:");
  if(name)switchProfile(name);
}
function sendComment(){
  const input=$("commentInput");
  if(!input.value.trim())return;
  const p=document.createElement("p");
  p.innerHTML="<b>You:</b> ";
  p.appendChild(document.createTextNode(input.value));
  $("comments").appendChild(p);
  input.value="";
  $("comments").scrollTop=$("comments").scrollHeight;
}
$("commentInput").addEventListener("keydown",e=>{
  if(e.key==="Enter")sendComment();
});

// START
document.querySelectorAll(".streamTo button")[0].click();
