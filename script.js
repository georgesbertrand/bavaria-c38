// Bavaria C38 bilingual website. One HTML page and one shared script.
// Configure the seller's contact address before publishing.
const WEB3FORMS_ACCESS_KEY = 'a95dc749-fd33-46c4-ace5-28c79b18007f';
// Keep image filenames identical in both languages.

const PHOTOS_PERSONNELLES = [
  { fichier:'exterieur.jpg', fr:'Vue extérieure', en:'Exterior view' },

  { fichier:'Télécommande_2_propulseurs.jpg', fr:'Télécommande des deux propulseurs', en:'Remote control for both thrusters' },
	{ fichier:'propulseur_joystick.jpg', fr:'Joystick proportionnel du propulseur', en:'Proportional thruster joystick' },
  { fichier:'propulseur.jpg', fr:'Propulseur de poupe', en:'Stern thruster' },
  { fichier:'propulseur_detail.jpg', fr:'Détail du propulseur de poupe', en:'Stern thruster detail' },
  
  { fichier:'gennaker.jpg', fr:'Spy asymétrique A2', en:'Asymmetrical A2 spinnaker' },
  { fichier:'gennaker_chaussette.jpg', fr:'chaussette de gennaker', en:'gennaker sock' },
  
  { fichier:'radar.jpg', fr:'Radar Halo20+ et Zeus3', en:'Halo20+ Radar and Zeus3' },
  { fichier:'EPIRB1.jpg', fr:'Oceansignal RescueME EPIRB1', en:'Oceansignal RescueME EPIRB1' },
    { fichier:'radeau.jpg', fr:'Plastimo transocean', en:'Plastimo transocean' },
	  
  { fichier:'cabine_avant.jpg', fr:'Cabine avant', en:'Forward cabin' },
  
  { fichier:'cabine_avant_sommier.jpg', fr:'Cabine avant sommier', en:'bed base' },
    { fichier:'chambre3.jpg', fr:'2eme chambre arrière', en:'2nd rear bedroom' },
  { fichier:'carre.jpg', fr:'Carré', en:'Saloon' },

  { fichier:'cockpit.jpg', fr:'Cockpit', en:'Cockpit' }, 
  { fichier:'cuisiniere.jpg', fr:'Cuisinière', en:'Stove' },
  { fichier:'descente.jpg', fr:'Descente', en:'stairs' },

  { fichier:'lavabo.jpg', fr:'Lavabo', en:'Sink' },  
  { fichier:'moteur.jpg', fr:'Moteur Yanmar 3YM30AE', en:'Yanmar 3YM30AE Engine' },

  { fichier:'toilette.jpg', fr:'Toilette et douche', en:'Toilet and shower' },
  { fichier:'vhf.jpg', fr:'VHF B&G V60 AIS', en:'VHF B&G V60 AIS' },


];
let activeLanguage = 'fr';
const strings = {
 fr: { noEmail:"L'adresse e-mail du vendeur n'est pas encore configurée.", ready:'Votre messagerie va s’ouvrir. Envoyez votre message, puis revenez ici pour confirmer.', confirm:'J’ai envoyé mon e-mail', thanks:'Merci ! Vous avez indiqué avoir envoyé votre message. Nous vous répondrons dès que possible.', subject:'Bavaria C38 2022 - demande de renseignements', name:'Nom',email:'E-mail', enlarged:'Photo agrandie',prev:'← Précédente',next:'Suivante →',close:'Fermer ✕',previousLabel:'Photo précédente',nextLabel:'Photo suivante' },
 en: { noEmail:"The seller's email address has not been configured yet.", ready:'Your email app will open. Send your message, then return here to confirm.', confirm:'I have sent my email', thanks:'Thank you! You have confirmed that you sent your email. We will reply as soon as possible.',subject:'Bavaria C38 2022 - information request',name:'Name',email:'Email',enlarged:'Enlarged photograph',prev:'← Previous',next:'Next →',close:'Close ✕',previousLabel:'Previous photograph',nextLabel:'Next photograph' }
};
function renderLanguage(lang) {
 if (!['fr','en'].includes(lang)) lang='fr';
 activeLanguage=lang;
 const root=document.getElementById('site-content');
 root.replaceChildren(document.getElementById('site-'+lang).content.cloneNode(true));
 document.documentElement.lang=lang;
 document.title=lang==='fr'?'Bavaria C38 2022 à vendre | Martigues':'Bavaria C38 2022 for sale | Martigues';
 root.querySelectorAll('.lang-btn').forEach(b => { b.setAttribute('aria-pressed',String(b.dataset.language===lang));b.addEventListener('click',() => {if(b.dataset.language!==activeLanguage){const hash=location.hash;renderLanguage(b.dataset.language);if(hash && document.getElementById(hash.slice(1))) document.getElementById(hash.slice(1)).scrollIntoView();}}); });
 initContact(root);initGallery(root,lang);
}
function initContact(root){
 const form=root.querySelector('#contact-form');
 const status=form.querySelector('#retour');
 const button=form.querySelector('button[type="submit"]');
 form.addEventListener('submit',async function(event){
  event.preventDefault();
  if(!form.reportValidity())return;
  const lang=activeLanguage;
  const text=lang==='fr'?{
   sending:'Envoi en cours…',success:'Merci ! Votre message a été accepté par le service de formulaire. Nous vous répondrons dès que possible.',
   error:'Le message n’a pas pu être envoyé. Veuillez réessayer.',offline:'Impossible de joindre le service. Vérifiez votre connexion et réessayez.'
  }:{
   sending:'Sending…',success:'Thank you! Your message has been accepted by the form service. We will reply as soon as possible.',
   error:'Your message could not be sent. Please try again.',offline:'Could not connect to the form service. Check your connection and try again.'
  };
  button.disabled=true;
  status.classList.remove('sent-acknowledged');
  status.textContent=text.sending;
  const payload={
   access_key:WEB3FORMS_ACCESS_KEY,
   subject:'Bavaria C38 2022 - '+(lang==='fr'?'demande de renseignements':'information request'),
   from_name:'Site Bavaria C38',
   name:form.querySelector('#nom').value.trim(),
   email:form.querySelector('#email').value.trim(),
   message:form.querySelector('#texte').value.trim(),
   botcheck:form.querySelector('[name="botcheck"]').checked?'on':''
  };
  try{
   const response=await fetch('https://api.web3forms.com/submit',{
    method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},
    body:JSON.stringify(payload)
   });
   const result=await response.json();
   if(response.ok && result.success===true){
    status.textContent=text.success;
    status.classList.add('sent-acknowledged');
    form.reset();
   }else{
    status.textContent=text.error+(result.message?' '+result.message:'');
   }
  }catch(error){status.textContent=text.offline;}
  finally{button.disabled=false;}
 });
}
function initGallery(root,lang){
 const target=root.querySelector('#galerie-personnelle'), empty=root.querySelector('#gallery-empty'), t=strings[lang];
 const photos=[];let selected=0;
 empty.hidden=false;
 const dialog=document.createElement('dialog');dialog.className='photo-dialog';dialog.setAttribute('aria-label',t.enlarged);
 const enlarged=document.createElement('img');enlarged.alt='';
 const caption=document.createElement('p');caption.className='dialog-caption';caption.id='photo-dialog-caption';
 const controls=document.createElement('div');controls.className='dialog-controls';
 const pairs=document.createElement('div');
 for(const [id,label,aria] of [['prev','❮',t.previousLabel],['next','❯',t.nextLabel]]){
   const b=document.createElement('button');b.type='button';b.dataset.action=id;b.textContent=label;b.setAttribute('aria-label',aria);pairs.appendChild(b);
 }
 const close=document.createElement('button');close.type='button';close.dataset.action='close';close.textContent=t.close;close.setAttribute('aria-label',lang==='fr'?'Fermer la photo':'Close photo');
 controls.append(pairs,close);dialog.append(enlarged,caption,controls);dialog.setAttribute('aria-describedby',caption.id);root.appendChild(dialog);
 function show(index){if(!photos.length)return;selected=(index+photos.length)%photos.length;enlarged.src=photos[selected].src;enlarged.alt=photos[selected].alt;caption.textContent=photos[selected].alt;if(!dialog.open)dialog.showModal();}
 dialog.addEventListener('click',(e)=>{const action=e.target.closest('[data-action]')?.dataset.action;if(action==='close')dialog.close();if(action==='prev')show(selected-1);if(action==='next')show(selected+1);});
 dialog.addEventListener('keydown',(e)=>{if(e.key==='ArrowLeft'){e.preventDefault();show(selected-1);}if(e.key==='ArrowRight'){e.preventDefault();show(selected+1);}});
 PHOTOS_PERSONNELLES.forEach((photo, originalIndex)=>{
  const fig=document.createElement('figure');fig.hidden=true;
  const img=document.createElement('img');img.loading='eager';img.alt=photo[lang];
  const cap=document.createElement('figcaption');cap.textContent=photo[lang];fig.append(img,cap);target.appendChild(fig);
  img.addEventListener('load',()=>{fig.hidden=false;photos.push({src:img.src,alt:photo[lang],originalIndex});photos.sort((a,b)=>a.originalIndex-b.originalIndex);empty.hidden=true;});
  img.addEventListener('error',()=>{fig.remove();empty.hidden=photos.length>0;});
  img.addEventListener('click',()=>{const n=photos.findIndex(p=>p.src===img.src);if(n>=0)show(n);});
  img.src='images/'+photo.fichier;
 });
}
renderLanguage('fr');
