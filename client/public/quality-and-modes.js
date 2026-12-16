(() => {
  const style=document.createElement('style');
  style.textContent=`
  #oz-hub{position:fixed;inset:0;z-index:90000;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 35%,#263b43 0%,#10191e 48%,#080d10 100%);color:#edf4f3;font:14px system-ui;letter-spacing:.04em;padding:22px}
  #oz-hub[hidden]{display:none}#oz-hub .panel{width:min(760px,96vw);max-height:92vh;overflow:auto;border:1px solid #78939a66;background:#0b1419ed;box-shadow:0 24px 90px #000b;padding:clamp(20px,4vw,42px)}
  #oz-hub .eyebrow{color:#9cb8b6;font-size:11px;letter-spacing:.28em}#oz-hub h1{font-size:clamp(34px,7vw,64px);line-height:.95;margin:14px 0 8px;letter-spacing:-.04em}#oz-hub p{color:#a9b9bb;line-height:1.6}
  #oz-hub .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:24px}
  #oz-hub button,#oz-hub select{background:#17272d;color:#eff7f5;border:1px solid #607c7d;padding:14px 16px;font:700 12px system-ui;letter-spacing:.12em;text-align:left;min-height:48px}
  #oz-hub button:hover{background:#29434a;border-color:#c2d2ca}#oz-hub button.primary{background:#c6d4c7;color:#102027;border-color:#c6d4c7}
  #oz-hub .row{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:16px}#oz-hub label{color:#b6c6c5;font-size:11px;letter-spacing:.14em}#oz-hub select{margin-left:8px;padding:9px}
  #oz-hub .status{min-height:22px;color:#e5c78c;margin-top:16px;font-size:12px}
  #oz-hub .sub{display:none}#oz-hub .sub.active{display:block}#oz-hub .back{margin-top:16px;background:transparent}
  @media(max-width:520px){#oz-hub .grid{grid-template-columns:1fr}#oz-hub .panel{padding:20px}}
  `;
  document.head.appendChild(style);
  const hub=document.createElement('section');hub.id='oz-hub';
  hub.innerHTML=`<main class="panel"><div class="eyebrow">TACTICAL COMBAT SIMULATION · ONLINE READY</div><h1>OPERATION<br>ZERO</h1><p>Modern military first-person combat. Select your deployment mode and visual quality.</p>
  <div id="oz-home"><div class="grid"><button class="primary" data-mode="single">▶ &nbsp; SINGLE PLAYER</button><button data-mode="multi">◎ &nbsp; MULTIPLAYER</button><button data-mode="create">＋ &nbsp; CREATE ROOM</button><button data-mode="join">⇢ &nbsp; JOIN ROOM</button><button data-mode="settings">⚙ &nbsp; GRAPHICS & SETTINGS</button><button data-mode="continue">ENTER GAME</button></div></div>
  <div id="oz-multi" class="sub"><h2>MULTIPLAYER</h2><p>Connect to the configured Colyseus server to find or create a match.</p><div class="grid"><button data-action="quick">QUICK MATCH</button><button data-action="create">CREATE PRIVATE ROOM</button></div><div class="row"><label>ROOM CODE <input id="oz-room-code" maxlength="12" placeholder="ENTER CODE" style="background:#17272d;color:white;border:1px solid #607c7d;padding:10px;width:150px"></label><button data-action="join">JOIN ROOM</button></div><div class="status" id="oz-status"></div><button class="back" data-back>← BACK</button></div>
  <div id="oz-settings" class="sub"><h2>GRAPHICS & SETTINGS</h2><div class="row"><label>QUALITY <select id="oz-quality"><option>Low</option><option>Medium</option><option selected>High</option><option>Ultra</option></select></label><label>SHADOWS <select id="oz-shadows"><option>Off</option><option selected>On</option></select></label><label>TEXTURES <select id="oz-textures"><option>Performance</option><option selected>High</option><option>Ultra</option></select></label></div><p>Presets save locally. Actual visual detail depends on the device, browser and assets available in the game build.</p><div class="status" id="oz-save">Settings saved on this device.</div><button class="back" data-back>← BACK</button></div>
  <div id="oz-single" class="sub"><h2>SINGLE PLAYER</h2><p>Single-player training mode selected. The current game build must provide a local training scene for this mode.</p><button data-action="start">START TRAINING</button><button class="back" data-back>← BACK</button></div>
  <div class="row"><span class="eyebrow">TACTICAL HUD · TOUCH + DESKTOP</span></div></main>`;
  document.body.appendChild(hub);
  const home=hub.querySelector('#oz-home'),subs=[...hub.querySelectorAll('.sub')],status=hub.querySelector('#oz-status');
  const show=id=>{home.style.display=id?'none':'block';subs.forEach(s=>s.classList.toggle('active',s.id==='oz-'+id));};
  const settings=()=>{try{const x=JSON.parse(localStorage.getItem('oz-graphics')||'{}');hub.querySelector('#oz-quality').value=x.quality||'High';hub.querySelector('#oz-shadows').value=x.shadows||'On';hub.querySelector('#oz-textures').value=x.textures||'High';}catch{}};
  settings();
  hub.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.mode){const m=b.dataset.mode;if(m==='continue'){hub.hidden=true;return;}if(m==='multi'||m==='create'||m==='join')show('multi');else if(m==='settings')show('settings');else show('single');return;}
    if(b.hasAttribute('data-back')){show('');return;}
    if(b.dataset.action){const action=b.dataset.action;const code=hub.querySelector('#oz-room-code').value.trim();status.textContent='Connecting to game server…';
      window.dispatchEvent(new CustomEvent('operationzero:multiplayer',{detail:{action,roomCode:code}}));
      status.textContent='Multiplayer request sent. If no connection appears, configure VITE_GAME_SERVER_URL and deploy the game server. The current server implementation may need room-code support.';
    }
  });
  ['oz-quality','oz-shadows','oz-textures'].forEach(id=>hub.querySelector('#'+id).addEventListener('change',()=>{
    const value={quality:hub.querySelector('#oz-quality').value,shadows:hub.querySelector('#oz-shadows').value,textures:hub.querySelector('#oz-textures').value};
    localStorage.setItem('oz-graphics',JSON.stringify(value));hub.querySelector('#oz-save').textContent='Saved: '+value.quality+' quality · Shadows '+value.shadows+' · Textures '+value.textures;
    window.dispatchEvent(new CustomEvent('operationzero:graphics',{detail:value}));
  }));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!hub.hidden)hub.hidden=true;});
  window.addEventListener('operationzero:open-menu',()=>hub.hidden=false);
})();