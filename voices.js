'use strict';
/* Character voices: every line is a generated recording in voices/<key>.mp3 (see tools/make_voices.py). */
const noFile={},playing={};
const lineKey=(who,text)=>who+'-'+text.toLowerCase().replace(/[^a-z0-9 ]/g,'').trim().split(/\s+/).slice(0,6).join('-');
/* every line is a generated recording; 'fx' is a second channel so "nice" never cuts off dialogue */
function play(key,channel='talk'){
  try{if(window.Android&&window.Android.play){window.Android.play(key,channel);return;}
    if(playing[channel])playing[channel].pause();
    if(noFile[key])return;const a=playing[channel]=new Audio('voices/'+key+'.mp3');a.onerror=()=>noFile[key]=1;const p=a.play();if(p)p.catch(()=>{});}catch(e){}}
function stopVoice(){try{if(window.Android&&window.Android.hush)window.Android.hush();for(const k in playing)playing[k].pause();}catch(e){}}
function voiceLine(who,text){play(who==='doc'&&/^Attack /.test(text)?'doc-attack':lineKey(who,text));}
/* speak whatever a cutscene subtitle says */
new MutationObserver(()=>{const t=document.getElementById('sub').textContent,m=t.match(/^(George|Dr Papasavvas|Lena)[^:]*: "(.*)"$/);
  if(m)voiceLine(m[1]==='George'?'george':m[1]==='Lena'?'lena':'doc',m[2]);}).observe(document.getElementById('sub'),{childList:true,characterData:true,subtree:true});
/* callout during play */
let calloutTimer=0;
function callout(who,text){const n=document.getElementById('say');n.textContent=({george:'George',lena:'Lena',doc:'Dr Papasavvas'}[who]||who)+': "'+text+'"';n.classList.remove('hide');clearTimeout(calloutTimer);calloutTimer=setTimeout(()=>n.classList.add('hide'),2600);voiceLine(who,text);}
