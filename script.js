
(() => {
  // elements
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const startBtn = document.getElementById('startBtn');
  const stopBtn = document.getElementById('stopBtn');
  const cdEl = document.getElementById('countdown');

  const playerNameInput = document.getElementById('playerName');
  const saveNameBtn = document.getElementById('saveNameBtn');
  const viewLeaderboardBtn = document.getElementById('viewLeaderboardBtn');
  const leaderboardOverlay = document.getElementById('leaderboardOverlay');
  const closeLeaderboardBtn = document.getElementById('closeLeaderboardBtn');
  const resetLeaderboardBtn = document.getElementById('resetLeaderboardBtn');
  const leaderboardTableBody = document.querySelector('#leaderboardTable tbody');
  const yourPositionDiv = document.getElementById('yourPosition');

  const settingsOverlay = document.getElementById('settingsOverlay');
  const openSettingsBtn = document.getElementById('openSettingsBtn');
  const closeSettingsBtn = document.getElementById('closeSettingsBtn');
  const toggleSound = document.getElementById('toggleSound');
  const toggleTheme = document.getElementById('toggleTheme');

  const helpOverlay = document.getElementById('helpOverlay');
  const openHelpBtn = document.getElementById('openHelpBtn');
  const closeHelpBtn = document.getElementById('closeHelpBtn');

  const logoutBtn = document.getElementById('logoutBtn');
  const playerToggleBtn = document.getElementById('playerToggleBtn');
  const playerMenu = document.getElementById('playerMenu');
  const playerNameShort = document.getElementById('playerNameShort');
  const playerAvatar = document.getElementById('playerAvatar');

  const hudPlayer = document.getElementById('hudPlayer');
  const hudScore = document.getElementById('hudScore');
  const hudTime = document.getElementById('hudTime');

  const statBest = document.getElementById('statBest');
  const statGames = document.getElementById('statGames');

  // state
  const A = { x:80, y: canvas.height/2, w:40, h:80, s:6 };
  const arrows = [], targets = [];
  let keys = {}, score = 0, timeLeft = 60, running = false, last = 0, raf = null;
  let countdownActive = false;
  const floats = [];

  // util
  const R = (min,max)=>(min + Math.random()*(max-min));
  const spawn = n=>{ targets.length=0; for(let i=0;i<n;i++) targets.push({ r:26, x: canvas.width-R(120,200), y: R(80, canvas.height-160), vy:(Math.random()<.5?-1:1)*R(1.5,2.2), golden:false }) };

  // stats
  function loadStats(){ try { return JSON.parse(localStorage.getItem('playerStats')||'{}') } catch { return {}; } }
  function saveStats(obj){ localStorage.setItem('playerStats', JSON.stringify(obj)); }
  function incGamesPlayed(){ const s = loadStats(); s.games = (s.games||0) + 1; saveStats(s); updateStatsUI(); }
  function updateBestScoreIfNeeded(v){ const s = loadStats(); s.best = Math.max(s.best||0, Math.floor(v)); saveStats(s); updateStatsUI(); }
  function updateStatsUI(){ const s = loadStats(); statBest.textContent = s.best || 0; statGames.textContent = s.games || 0; }

  // name helpers
  function getSavedName(){ return (localStorage.getItem('playerName') || '').slice(0,20); }
  function setSavedName(n){ localStorage.setItem('playerName', n ? n.slice(0,20) : ''); }

  // leaderboard helpers (same as before)
  function loadLeaderboard(){ try { return JSON.parse(localStorage.getItem('leaderboard') || '[]'); } catch { return []; } }
  function saveLeaderboard(arr){ localStorage.setItem('leaderboard', JSON.stringify(arr)); }
  function pushScore(name, scoreVal) {
    const arr = loadLeaderboard();
    const now = new Date().toISOString();
    arr.push({ name: name || 'Anonymous', score: Math.max(0, Math.floor(scoreVal)), date: now });
    arr.sort((a,b)=> b.score - a.score || (a.date < b.date ? -1 : 1));
    const top = arr.slice(0,50);
    saveLeaderboard(top);
    for (let i=0;i<top.length;i++){
      if (top[i].score === Math.floor(scoreVal) && top[i].name === (name || 'Anonymous') && top[i].date === now) {
        return i+1;
      }
    }
    return -1;
  }

  // init UI name + stats
  playerNameInput.value = getSavedName();
  updateHudPlayer();
  updateStatsUI();

  // input
  window.addEventListener('keydown', e=>{
    keys[e.code]=true;
    if(['ArrowUp','ArrowDown','KeyW','KeyS','Space'].includes(e.code)) e.preventDefault();
    if(e.code==='Space' && running) shoot();
    if (e.code === 'KeyL') toggleLeaderboard(true);
    if (e.code === 'KeyS') startBtn.click();
  });
  window.addEventListener('keyup', e=>keys[e.code]=false);

  // player menu toggle + auto-close
  playerToggleBtn.addEventListener('click', ()=> { playerMenu.classList.toggle('hidden'); });
  window.addEventListener('click', (e) => {
    if (!playerToggleBtn.contains(e.target) && !playerMenu.contains(e.target)) {
      playerMenu.classList.add('hidden');
    }
  });

  // button handlers
  startBtn.addEventListener('click', () => {
    if (running) return;
    if (countdownActive) return;
    if (timeLeft <= 0) reset();
    startCountdown();
  });
  stopBtn.addEventListener('click', ()=> { running = false; });

  saveNameBtn.addEventListener('click', ()=> {
    const n = playerNameInput.value.trim();
    setSavedName(n);
    updateHudPlayer();
    playerMenu.classList.add('hidden');
  });

  viewLeaderboardBtn.addEventListener('click', ()=> toggleLeaderboard(true));
  closeLeaderboardBtn.addEventListener('click', ()=> toggleLeaderboard(false));
  resetLeaderboardBtn.addEventListener('click', ()=> {
    if (!confirm('Reset the leaderboard?')) return;
    saveLeaderboard([]);
    renderLeaderboard();
    yourPositionDiv.textContent = '';
  });

  openSettingsBtn.addEventListener('click', ()=> { toggleSettings(true); playerMenu.classList.add('hidden'); });
  closeSettingsBtn.addEventListener('click', ()=> toggleSettings(false));
  openHelpBtn.addEventListener('click', ()=> { toggleHelp(true); playerMenu.classList.add('hidden'); });
  closeHelpBtn.addEventListener('click', ()=> toggleHelp(false));

  logoutBtn.addEventListener('click', ()=> {
    setSavedName('');
    playerNameInput.value = '';
    updateHudPlayer();
    playerMenu.classList.add('hidden');
    alert('Logged out (local only). You can save a new name anytime.');
  });

  // settings toggles (placeholder effects)
  toggleTheme.addEventListener('change', (e) => {
    if (e.target.checked) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  });

  // HUD update
  function updateHudPlayer(){ const n = getSavedName() || 'Anonymous'; hudPlayer.textContent = 'Player: ' + n; playerNameShort.textContent = n.length > 10 ? n.slice(0,10) + '…' : n; }
  function updateHud(){ hudScore.textContent = 'Score: ' + score; hudTime.textContent = 'Time: ' + Math.ceil(timeLeft) + 's'; }

  // reset game
  function reset(){ 
    score=0; 
    timeLeft=60; 
    arrows.length=0; 
    spawn(4); 
    A.y = canvas.height/2; 
    running = false;
    countdownActive = false;
    cdEl.style.display = "none";
    cdEl.classList.remove('go');
    cdEl.textContent = "";
    floats.length = 0;
    updateHud();
  }

  // shooting
  function shoot(){ arrows.push({ x:A.x + A.w - 4, y:A.y + A.h/2 - 2, w:40, h:4, vx:12 }); }

  // Countdown
  function startCountdown() {
    countdownActive = true;
    let num = 3;
    cdEl.classList.remove('go');
    cdEl.style.display = "block";
    cdEl.textContent = num;
    running = false;

    const timer = setInterval(() => {
      num--;
      if (num > 0) {
        cdEl.textContent = num;
      } else if (num === 0) {
        cdEl.textContent = "GO!";
        cdEl.classList.add('go');
      } else {
        clearInterval(timer);
        cdEl.style.display = "none";
        cdEl.classList.remove('go');
        cdEl.textContent = "";
        countdownActive = false;
        running = true;
      }
    }, 1000);
  }

  // floating feedback
  function spawnFloat(x,y,text,color="#ffffff") {
    floats.push({ x, y, text, color, alpha:1, vy:-0.6, life:1.1 });
  }

  // update
  function update(dt){
    timeLeft = Math.max(0, timeLeft - dt);
    if(timeLeft === 0 && running) {
      running=false;
      incGamesPlayed();
      updateBestScoreIfNeeded(score);
      const pos = pushScore(getSavedName() || 'Anonymous', score);
      renderLeaderboard();
      yourPositionDiv.textContent = pos > 0 ? `Your Position: #${pos}` : '';
      toggleLeaderboard(true);
    }

    if(keys['ArrowUp']||keys['KeyW']) A.y -= A.s;
    if(keys['ArrowDown']||keys['KeyS']) A.y += A.s;
    A.y = Math.max(30, Math.min(canvas.height - A.h - 30, A.y));

    for(const t of targets){ t.y += t.vy; if(t.y < 60 || t.y > canvas.height-60) t.vy *= -1; }

    // arrows vs targets
    for(let i = arrows.length-1; i>=0; i--){
      const a = arrows[i]; a.x += a.vx;
      if(a.x > canvas.width + 20){ arrows.splice(i,1); continue; }
      for(let j = 0; j < targets.length; j++){
        const t = targets[j];
        const dx = (a.x + a.w) - t.x, dy = (a.y + a.h/2) - t.y;
        if(Math.hypot(dx,dy) < t.r){
          const gained = t.golden ? 50 : 10;
          score += gained;
          spawnFloat(t.x - 10, t.y - 10, `+${gained}`, t.golden ? "#facc15" : "#e5e7eb");
          t.x = canvas.width - R(120,200);
          t.y = R(80, canvas.height-160);
          t.vy = (Math.random()<.5?-1:1)*R(1.7,2.0);
          t.golden = Math.random() < 0.08;
          arrows.splice(i,1);
          break;
        }
      }
    }

    // floats
    for (let i = floats.length-1; i >= 0; i--) {
      const f = floats[i];
      f.y += f.vy;
      f.life -= dt;
      f.alpha = Math.max(0, Math.min(1, f.life));
      if (f.life <= 0) floats.splice(i,1);
    }
  }

  // draw
  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='#020617'; ctx.fillRect(0, canvas.height-80, canvas.width, 80);

    // archer
    ctx.save(); ctx.translate(A.x, A.y);
    ctx.fillStyle='#22c55e'; ctx.fillRect(6,14,A.w-8,34);
    ctx.fillStyle='#0f172a'; ctx.fillRect(10,44,10,34); ctx.fillRect(22,44,10,34);
    ctx.beginPath(); ctx.arc(22,4,13,0,Math.PI*2); ctx.fillStyle='#fbbf24'; ctx.fill();
    ctx.strokeStyle='#e5e7eb'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(36,30,26,-Math.PI/2,Math.PI/2); ctx.stroke();
    ctx.restore();

    for(const t of targets){
      ctx.save(); ctx.translate(t.x,t.y);
      if (t.golden) {
        ctx.beginPath();
        ctx.arc(0,0,t.r+8,0,Math.PI*2);
        const g = ctx.createRadialGradient(0,0,t.r*0.2, 0,0,t.r+10);
        g.addColorStop(0, 'rgba(250,204,21,0.9)');
        g.addColorStop(1, 'rgba(250,204,21,0.06)');
        ctx.fillStyle = g;
        ctx.fill();
      }
      ctx.beginPath(); ctx.arc(0,0,t.r,0,Math.PI*2); ctx.fillStyle='#e5e7eb'; ctx.fill();
      ctx.beginPath(); ctx.arc(0,0,t.r*0.7,0,Math.PI*2); ctx.fillStyle='#f97316'; ctx.fill();
      ctx.beginPath(); ctx.arc(0,0,t.r*0.4,0,Math.PI*2); ctx.fillStyle='#ef4444'; ctx.fill();
      ctx.restore();
    }

    for(const a of arrows){
      ctx.fillStyle='#e5e7eb'; ctx.fillRect(a.x,a.y,a.w,a.h);
      ctx.beginPath();
      ctx.moveTo(a.x + a.w + 10, a.y + a.h/2);
      ctx.lineTo(a.x + a.w, a.y - 2);
      ctx.lineTo(a.x + a.w, a.y + a.h + 2);
      ctx.closePath(); ctx.fill();
    }

    ctx.fillStyle='#e5e7eb'; ctx.font='16px system-ui'; ctx.textAlign='left';
    // ctx.fillText('Score: '+score, 20, 30); ctx.fillText('Time: '+Math.ceil(timeLeft)+'s', 20, 52);

    if(!running){
      ctx.textAlign='center'; ctx.font='26px "Bungee", system-ui';
      ctx.fillStyle = timeLeft<=0 ? '#facc15' : '#f87171'; 
      ctx.fillText(timeLeft<=0 ? "Time's up — press Start" : 'Game Stopped — press Start', canvas.width/2, canvas.height/2);
    }

    for (const f of floats) {
      ctx.globalAlpha = Math.max(0, f.alpha);
      ctx.font = '18px system-ui';
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.globalAlpha = 1;
    }
  }

  // loop
  function loop(ts){
    if(!last) last = ts;
    const dt = (ts - last)/1000; last = ts;
    if(running) update(dt);
    draw();
    raf = requestAnimationFrame(loop);
  }

  // leaderboard UI
  function renderLeaderboard() {
    const arr = loadLeaderboard();
    leaderboardTableBody.innerHTML = '';
    for (let i=0;i<arr.length;i++){
      const r = arr[i];
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${i+1}</td><td>${escapeHtml(r.name)}</td><td>${r.score}</td><td>${(new Date(r.date)).toLocaleString()}</td>`;
      leaderboardTableBody.appendChild(tr);
    }
  }
  function toggleLeaderboard(open) {
    if (open) { renderLeaderboard(); leaderboardOverlay.classList.remove('hidden'); } else { leaderboardOverlay.classList.add('hidden'); }
  }

  // settings/help
  function toggleSettings(open){ if (open) settingsOverlay.classList.remove('hidden'); else settingsOverlay.classList.add('hidden'); }
  function toggleHelp(open){ if (open) helpOverlay.classList.remove('hidden'); else helpOverlay.classList.add('hidden'); }

  // helpers
  function escapeHtml(s){ return String(s).replace(/[&<>"'`=\/]/g, c => '&#' + c.charCodeAt(0) + ';'); }

  // HUD loop
  function hudLoop(ts) { updateHud(); requestAnimationFrame(hudLoop); }

  // init
  spawn(4);
  for (const t of targets) t.golden = Math.random() < 0.06;
  draw();
  raf = requestAnimationFrame(loop);
  requestAnimationFrame(hudLoop);

  // expose debug helpers
  window.resetGame = reset;
  window.getLeaderboard = loadLeaderboard;

  // update stats UI initially
  updateStatsUI();
})();
