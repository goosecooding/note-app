const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');
let W, H, orbs = [];

function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }

function makeOrbs() {
  orbs = [];
  const colors = ['rgba(93,228,199,','rgba(124,111,247,','rgba(93,228,199,','rgba(248,113,113,'];
  for (let i = 0; i < 6; i++) {
    orbs.push({
      x: Math.random()*W, y: Math.random()*H,
      r: Math.random()*280+150,
      vx: (Math.random()-0.5)*0.3, vy: (Math.random()-0.5)*0.3,
      color: colors[Math.floor(Math.random()*colors.length)],
      alpha: Math.random()*0.06+0.02
    });
  }
}

function draw() {
  ctx.clearRect(0,0,W,H);
  orbs.forEach(o => {
    o.x+=o.vx; o.y+=o.vy;
    if(o.x<-o.r) o.x=W+o.r; if(o.x>W+o.r) o.x=-o.r;
    if(o.y<-o.r) o.y=H+o.r; if(o.y>H+o.r) o.y=-o.r;
    const g = ctx.createRadialGradient(o.x,o.y,0,o.x,o.y,o.r);
    g.addColorStop(0, o.color+o.alpha+')');
    g.addColorStop(1, o.color+'0)');
    ctx.beginPath(); ctx.arc(o.x,o.y,o.r,0,Math.PI*2);
    ctx.fillStyle=g; ctx.fill();
  });
  requestAnimationFrame(draw);
}

resize(); makeOrbs(); draw();
window.addEventListener('resize', ()=>{ resize(); makeOrbs(); });

// Notes App
let notes = JSON.parse(localStorage.getItem('devixa_notes')||'[]');
let selectedImp = 'medium';
let currentFilter = 'all';

const grid = document.getElementById('notes-grid');
const titleInput = document.getElementById('note-title');
const bodyInput = document.getElementById('note-body');
const countEl = document.getElementById('note-count');

document.querySelectorAll('.imp-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.imp-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedImp = btn.dataset.val;
  });
});

document.querySelectorAll('.filter-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    currentFilter = chip.dataset.filter;
    renderNotes();
  });
});

document.getElementById('add-btn').addEventListener('click', () => {
  const title = titleInput.value.trim();
  const body = bodyInput.value.trim();
  if (!title && !body) {
    titleInput.focus();
    titleInput.style.borderColor = 'rgba(248,113,113,0.6)';
    setTimeout(()=>titleInput.style.borderColor='',1000);
    return;
  }
  notes.unshift({
    id: Date.now(),
    title: title || 'Untitled',
    body,
    importance: selectedImp,
    date: new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
  });
  save();
  titleInput.value=''; bodyInput.value='';
  renderNotes();
});

// Allow Ctrl+Enter to add note
bodyInput.addEventListener('keydown', e => {
  if(e.key==='Enter' && (e.ctrlKey||e.metaKey)) document.getElementById('add-btn').click();
});

function save() { localStorage.setItem('devixa_notes', JSON.stringify(notes)); }

function deleteNote(id) {
  notes = notes.filter(n=>n.id!==id);
  save(); renderNotes();
}

const impLabel = {low:'Low',medium:'Medium',high:'High',critical:'Critical'};

function escHtml(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function renderNotes() {
  const filtered = currentFilter==='all' ? notes : notes.filter(n=>n.importance===currentFilter);
  countEl.textContent = `${notes.length} note${notes.length!==1?'s':''}`;
  if(filtered.length===0) {
    grid.innerHTML = `<div class="empty"><div class="empty-icon">📝</div><h3>${currentFilter==='all'?'No notes yet':'No '+currentFilter+' notes'}</h3><p>${currentFilter==='all'?'Create your first note above.':'Try a different filter.'}</p></div>`;
    return;
  }
  grid.innerHTML = filtered.map((n,i)=>`
    <div class="note-card" data-imp="${n.importance}" style="animation-delay:${i*40}ms">
      <div class="note-header">
        <div class="note-title">${escHtml(n.title)}</div>
        <span class="imp-badge">${impLabel[n.importance]}</span>
      </div>
      ${n.body?`<div class="note-body">${escHtml(n.body)}</div>`:''}
      <div class="note-footer">
        <span class="note-date">${n.date}</span>
        <button class="delete-btn" onclick="deleteNote(${n.id})" title="Delete">×</button>
      </div>
    </div>
  `).join('');
}

renderNotes();