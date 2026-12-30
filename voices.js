'use strict';
/* Character voices. A recording in voices/<key>.mp3 is used when it exists (see voices/README.md);
   otherwise the device's text-to-speech reads the line, pitched for that character. */
const CAST={doc:{pitch:.55,rate:.9,female:false},george:{pitch:1.25,rate:1.05,female:false},lena:{pitch:1.5,rate:1.05,female:true},npc:{pitch:1,rate:1,female:false}};
const noFile={};
function lineKey(who,text){return who+'-'+text.toLowerCase().replace(/[^a-z0-9 ]/g,'').trim().split(/\s+/).slice(0,6).join('-');}
function tts(who,text){const c=CAST[who]||CAST.npc;try{
  if(window.Android&&window.Android.say){window.Android.say(text,c.pitch,c.rate);return;}
  if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(text),vs=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));
  const fem=/female|samantha|zira|karen|victoria|moira|libby|sonia|natasha/i,male=/\bmale\b|daniel|david|alex|george|ryan|william|thomas/i;
  const v=vs.find(v=>(c.female?fem:male).test(v.name));if(v)u.voice=v;u.pitch=c.pitch;u.rate=c.rate;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
function voiceLine(who,text){const key=lineKey(who,text);if(noFile[key])return tts(who,text);
  let failed=false;const fail=()=>{if(failed)return;failed=true;noFile[key]=1;tts(who,text);};
  try{const a=new Audio('voices/'+key+'.mp3');a.onerror=fail;const p=a.play();if(p)p.catch(fail);}catch(e){fail();}}
/* speak whatever a cutscene subtitle says */
new MutationObserver(()=>{const t=document.getElementById('sub').textContent,m=t.match(/^(George|Dr Papasavvas|Lena)[^:]*: "(.*)"$/);
  if(m)voiceLine(m[1]==='George'?'george':m[1]==='Lena'?'lena':'doc',m[2]);}).observe(document.getElementById('sub'),{childList:true,characterData:true,subtree:true});
/* callout during play */
let calloutTimer=0;
function callout(who,text){const n=document.getElementById('say');n.textContent=({george:'George',lena:'Lena',doc:'Dr Papasavvas'}[who]||who)+': "'+text+'"';n.classList.remove('hide');clearTimeout(calloutTimer);calloutTimer=setTimeout(()=>n.classList.add('hide'),2600);voiceLine(who,text);}
