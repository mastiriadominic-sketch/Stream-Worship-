let installPrompt=null;
const installBtn=document.getElementById('installBtn');
window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();
  installPrompt=e;
});
installBtn.onclick=async()=>{
  if(installPrompt){
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt=null;
  }else{
    alert('Tap browser menu ⋮ then Install App or Add to Home Screen. Then open Stream Worship icon.');
  }
};
const isApp=window.matchMedia('(display-mode: standalone)').matches;
if(isApp){
  document.getElementById('installPage').hidden=true;
  document.getElementById('app').hidden=false;
  setTimeout(()=>{
    document.querySelector('#splash h1').innerHTML='Slide Studio<br><small>Create slides or connect cameras</small>';
  },2500);
}
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('service-worker.js');
}
