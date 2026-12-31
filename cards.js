'use strict';
/* ---------- settings, leaving, and Moon Cards (a colour-and-number shedding game) ---------- */
const extra=$('extra');
function panel(html){paused=true;extra.classList.toggle('hide',!html);extra.innerHTML=html?`<div class="card stone">${html}</div>`:'';if(!html)paused=false;}
const tap=(id,fn)=>{const n=$(id);if(n)n.onclick=()=>{audio();fn();};};
function settings(){
  endCards();
  if(document.pointerLockElement)document.exitPointerLock();firing=runHeld=false;stick.x=stick.y=0;stopVoice();
  panel(`<h1>Settings</h1><button class="go stone" id="cardsb">Moon Cards</button><button class="go stone" id="leave">Leave</button><br><button class="go stone" id="shut">Back</button>`);
  tap('shut',()=>panel(''));tap('leave',confirmLeave);tap('cardsb',cardMenu);
}
function confirmLeave(){
  panel(`<h2>Are you sure you wanna leave?</h2><button class="go stone" id="yes">Yes, leave</button><button class="go stone" id="no">No, stay</button>`);
  tap('no',settings);
  tap('yes',()=>{
    if(G){panel('');show(null);title();return;}
    if(window.Android&&window.Android.exit){window.Android.exit();return;}
    window.close();panel(`<h2>You can close this tab now.</h2><button class="go stone" id="shut">Back to the game</button>`);tap('shut',()=>panel(''));});
}
$('gear').onclick=()=>{audio();if(extra.classList.contains('hide'))settings();};

/* ----- rules ----- */
const COLOURS=['red','gold','green','blue'],FACE={skip:'⊘',rev:'⇄',two:'+2',wild:'★',four:'+4'};
function deck(){const d=[];for(const c of COLOURS)for(const v of['0',1,2,3,4,5,6,7,8,9,'skip','rev','two'])for(let i=0;i<(v==='0'?1:2);i++)d.push({c,v:String(v)});
  for(let i=0;i<4;i++)d.push({c:'wild',v:'wild'},{c:'wild',v:'four'});return shuffle(d);}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;}
function deal(names){const s={names,deck:deck(),pile:[],hands:[[],[]],turn:0,drew:false,said:[false,false],winner:null,note:''};
  for(let p=0;p<2;p++)take(s,p,7);
  let i=s.deck.findIndex(c=>/^\d$/.test(c.v));s.pile=s.deck.splice(i,1);s.colour=s.pile[0].c;return s;}
function take(s,p,n){for(let i=0;i<n;i++){if(!s.deck.length){if(s.pile.length<2)return;const top=s.pile.pop();s.deck=shuffle(s.pile);s.pile=[top];}s.hands[p].push(s.deck.pop());}s.said[p]=false;}
const fits=(s,c)=>c.c==='wild'||c.c===s.colour||c.v===s.pile[s.pile.length-1].v;
/* every move goes through here, so both players follow the same rules */
function move(s,p,m){
  if(s.winner!==null)return false;
  if(m.type==='last'){if(s.hands[p].length<=2){s.said[p]=true;s.note=s.names[p]+' called LAST CARD!';return true;}return false;}
  if(p!==s.turn)return false;
  if(m.type==='draw'){if(s.drew)return false;take(s,p,1);s.drew=true;s.note=s.names[p]+' drew a card.';return true;}
  if(m.type==='pass'){if(!s.drew)return false;s.drew=false;s.turn=1-p;s.note=s.names[p]+' passed.';return true;}
  if(m.type!=='play')return false;
  const c=s.hands[p][m.i];if(!c||!fits(s,c)||(s.drew&&m.i!==s.hands[p].length-1))return false;
  if(c.c==='wild'&&!COLOURS.includes(m.colour))return false;
  s.hands[p].splice(m.i,1);s.pile.push(c);s.colour=c.c==='wild'?m.colour:c.c;s.drew=false;
  s.note=s.names[p]+' played '+(FACE[c.v]||c.v)+(c.c==='wild'?' and chose '+s.colour:'')+'.';
  if(!s.hands[p].length){s.winner=p;return true;}
  if(s.hands[p].length===1&&!s.said[p]){take(s,p,2);s.note+=' Forgot to call LAST CARD: +2.';}
  const other=1-p;let again=c.v==='skip'||c.v==='rev';
  if(c.v==='two'){take(s,other,2);again=true;}
  if(c.v==='four'){take(s,other,4);again=true;}
  s.turn=again?p:other;return true;}
function botMove(s){
  const h=s.hands[1];if(h.length===2&&!s.said[1]&&Math.random()<.85)move(s,1,{type:'last'});
  const best=COLOURS.slice().sort((a,b)=>h.filter(c=>c.c===b).length-h.filter(c=>c.c===a).length)[0];
  const rank=c=>c.c==='wild'?0:['two','skip','rev'].includes(c.v)?3:2;
  const can=h.map((c,i)=>[c,i]).filter(([c,i])=>fits(s,c)&&(!s.drew||i===h.length-1)).sort((a,b)=>rank(b[0])-rank(a[0]));
  if(can.length)return move(s,1,{type:'play',i:can[0][1],colour:best});
  return move(s,1,{type:s.drew?'pass':'draw'});}
/* what one player is allowed to see */
const viewFor=(s,p)=>({names:s.names,me:p,hand:s.hands[p],other:s.hands[1-p].length,top:s.pile[s.pile.length-1],colour:s.colour,turn:s.turn,drew:s.drew,winner:s.winner,note:s.note,said:s.said[p]});

/* ----- screens ----- */
let cardGame=null;   // {kind:'bot'|'pass'|'host'|'guest', state, view, link}
function endCards(){if(cardGame){clearTimeout(cardGame.timer);if(cardGame.link)cardGame.link.close();}cardGame=null;}
function cardMenu(){
  endCards();
  panel(`<h1>Moon Cards</h1><p>Match the colour or the number. First to empty their hand wins.</p><button class="go stone" id="bot">Play a bot</button><button class="go stone" id="pass">Two players, one device</button><br><button class="go stone" id="host">Online: start a game</button><button class="go stone" id="join">Online: join a friend</button><br><button class="go stone" id="shut">Back</button>`);
  tap('bot',()=>{cardGame={kind:'bot',state:deal([hero.name||'You','Bot'])};refresh();});
  tap('pass',()=>{cardGame={kind:'pass',state:deal(['Player 1','Player 2']),seen:-1};refresh();});
  tap('host',hostGame);tap('join',joinGame);tap('shut',settings);
}
const cardHTML=(c,extraCls='')=>`<span class="mc ${c.c} ${extraCls}">${FACE[c.v]||c.v}</span>`;
function refresh(){
  const g=cardGame;if(!g)return;let v=g.view;
  if(g.state){const s=g.state;
    if(g.kind==='pass'&&s.winner===null&&g.seen!==s.turn){
      panel(`<h2>${esc(s.note)}</h2><h1>Pass to ${s.names[s.turn]}</h1><button class="go stone" id="ready">I am ${s.names[s.turn]}</button><br><button class="go stone" id="quitc">Leave game</button>`);
      tap('ready',()=>{g.seen=s.turn;refresh();});tap('quitc',cardMenu);return;}
    v=viewFor(s,g.kind==='pass'?(s.winner!==null?s.winner:s.turn):0);
    if(g.link)g.link.send({view:viewFor(s,1)});
    clearTimeout(g.timer);if(g.kind==='bot'&&s.turn===1&&s.winner===null)g.timer=setTimeout(()=>{botMove(s);refresh();},900);}
  drawTable(v);
}
function drawTable(v){
  const mine=v.turn===v.me&&v.winner===null,can=(c,i)=>mine&&(c.c==='wild'||c.c===v.colour||c.v===v.top.v)&&(!v.drew||i===v.hand.length-1);
  const them=v.names[1-v.me];
  panel(`<h3>${esc(them)}: ${v.other} card${v.other===1?'':'s'}</h3><div>${'<span class="mc back sm"></span> '.repeat(Math.min(v.other,20))}</div>
  <p>${esc(v.note)}</p><div>${cardHTML(v.top)}</div><p>Colour in play: <b style="color:${{red:'#ff6a5a',gold:'#ffcc40',green:'#60d070',blue:'#6aa8ff'}[v.colour]}">${v.colour.toUpperCase()}</b></p>
  <h3>${v.winner!==null?esc(v.names[v.winner])+' WINS!':mine?'Your turn':'Waiting for '+esc(them)}</h3>
  <div class="hand">${v.hand.map((c,i)=>`<button class="mc ${c.c}" id="c${i}" ${can(c,i)?'':'disabled'}>${FACE[c.v]||c.v}</button>`).join('')}</div>
  <div id="pick"></div>
  <button class="go stone" id="draw" ${mine&&!v.drew?'':'disabled'}>Draw</button><button class="go stone" id="passb" ${mine&&v.drew?'':'disabled'}>Pass</button><button class="go stone" id="last" ${v.winner===null&&v.hand.length<=2&&!v.said?'':'disabled'}>LAST CARD!</button><br>
  ${v.winner!==null&&cardGame.state?'<button class="go stone" id="again">Play again</button>':''}<button class="go stone" id="quitc">Leave game</button>`);
  v.hand.forEach((c,i)=>tap('c'+i,()=>{
    if(c.c!=='wild')return act({type:'play',i});
    $('pick').innerHTML='<p>Pick a colour</p>'+COLOURS.map(k=>`<button class="mc ${k} sm" id="k${k}"></button> `).join('');
    COLOURS.forEach(k=>tap('k'+k,()=>act({type:'play',i,colour:k})));}));
  tap('draw',()=>act({type:'draw'}));tap('passb',()=>act({type:'pass'}));tap('last',()=>act({type:'last'}));
  tap('again',()=>{const g=cardGame;g.state=deal(g.state.names);g.seen=-1;refresh();});
  tap('quitc',cardMenu);
}
function act(m){
  const g=cardGame;if(!g)return;SFX.click();
  if(g.kind==='guest')return g.link.send({move:m});
  const p=g.kind==='pass'?g.state.turn:0;move(g.state,p,m);refresh();
}

/* ----- online: a direct connection, set up by swapping two codes ----- */
const b64=u=>{let s='';u.forEach(c=>s+=String.fromCharCode(c));return btoa(s);};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function pack(o){const t=JSON.stringify(o);if(!window.CompressionStream)return'J'+b64(new TextEncoder().encode(t));
  return'Z'+b64(new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()));}
async function unpack(code){code=code.replace(/\s+/g,'');const u=unb64(code.slice(1));
  if(code[0]==='J')return JSON.parse(new TextDecoder().decode(u));
  return JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text());}
function peer(onMessage,onOpen){
  const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});let ch=null;
  const wire=c=>{ch=c;c.onopen=onOpen;c.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch(x){return;}onMessage(m);};
    c.onclose=()=>{if(cardGame&&cardGame.link===link){panel(`<h2>Your friend disconnected.</h2><button class="go stone" id="okc">OK</button>`);tap('okc',cardMenu);}};};
  pc.ondatachannel=e=>wire(e.channel);
  const gathered=()=>new Promise(done=>{if(pc.iceGatheringState==='complete')return done();const end=()=>{if(pc.iceGatheringState==='complete')done();};pc.addEventListener('icegatheringstatechange',end);setTimeout(done,4000);});
  const link={pc,
    async offer(){wire(pc.createDataChannel('cards'));await pc.setLocalDescription(await pc.createOffer());await gathered();return pack(pc.localDescription);},
    async answer(code){await pc.setRemoteDescription(await unpack(code));await pc.setLocalDescription(await pc.createAnswer());await gathered();return pack(pc.localDescription);},
    async accept(code){await pc.setRemoteDescription(await unpack(code));},
    send(m){if(ch&&ch.readyState==='open')ch.send(JSON.stringify(m));},
    close(){if(ch)ch.onclose=null;pc.close();}};
  return link;
}
function copy(id){const n=$(id);if(window.Android&&window.Android.share)return window.Android.share(n.value);
  n.select();if(navigator.clipboard)navigator.clipboard.writeText(n.value).catch(()=>document.execCommand('copy'));else document.execCommand('copy');}
const shareLabel=()=>window.Android&&window.Android.share?'Send code':'Copy code';
function onlineError(){panel(`<h2>That did not work.</h2><p>Check that the whole code was pasted, then try again.</p><button class="go stone" id="okc">OK</button>`);tap('okc',cardMenu);}
async function hostGame(){
  if(!window.RTCPeerConnection)return onlineError();
  panel('<h2>Making your game code...</h2>');
  const g=cardGame={kind:'host'};
  const link=g.link=peer(m=>{if(cardGame!==g||!g.state)return;if(m.move){move(g.state,1,m.move);refresh();}if(m.name&&typeof m.name==='string'){g.state.names[1]=m.name.slice(0,16);refresh();}},
    ()=>{g.state=deal([hero.name||'Host','Friend']);refresh();});
  try{const code=await link.offer();if(cardGame!==g)return;
    panel(`<h2>1. Send this code to your friend</h2><textarea id="out" readonly>${code}</textarea><button class="go stone" id="cp">${shareLabel()}</button>
    <h2>2. Paste the reply they send back</h2><textarea id="in" placeholder="Paste their reply code here"></textarea><br><button class="go stone" id="go">Connect</button><button class="go stone" id="quitc">Cancel</button><p><small>Only swap codes with people you know.</small></p>`);
    tap('cp',()=>copy('out'));tap('quitc',cardMenu);
    tap('go',async()=>{try{await link.accept($('in').value);$('go').textContent='Connecting...';}catch(e){onlineError();}});
  }catch(e){onlineError();}
}
function joinGame(){
  if(!window.RTCPeerConnection)return onlineError();
  panel(`<h2>1. Paste your friend's code</h2><textarea id="in" placeholder="Paste their code here"></textarea><br><button class="go stone" id="go">Make reply</button><button class="go stone" id="quitc">Cancel</button><p><small>Only swap codes with people you know.</small></p>`);
  tap('quitc',cardMenu);
  tap('go',async()=>{const g=cardGame={kind:'guest'};
    const link=g.link=peer(m=>{if(cardGame===g&&m.view){g.view=m.view;drawTable(g.view);}},()=>link.send({name:hero.name||'Friend'}));
    try{const code=await link.answer($('in').value);if(cardGame!==g)return;
      panel(`<h2>2. Send this reply back to your friend</h2><textarea id="out" readonly>${code}</textarea><button class="go stone" id="cp">${shareLabel()}</button><p>The game starts when they connect.</p><button class="go stone" id="quitc">Cancel</button>`);
      tap('cp',()=>copy('out'));tap('quitc',cardMenu);
    }catch(e){onlineError();}});
}
