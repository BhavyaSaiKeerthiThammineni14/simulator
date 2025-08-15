// -- App State --
let unlockedStages = Number(localStorage.getItem('unlockedStages') || 1);
const contentEl = document.getElementById('content');
const toastEl = document.getElementById('toast');

// ===== Helper UI =====
function toast(msg){
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  setTimeout(()=> toastEl.classList.remove('show'), 2200);
}

function setActiveNav(stage){
  document.querySelectorAll('.nav-item').forEach(btn=>{
    const s = Number(btn.dataset.stage);
    btn.classList.toggle('active', s === stage);
    if (s <= unlockedStages) btn.classList.remove('locked');
    else btn.classList.add('locked');
  });
}

// ====== Renderers for each stage ======

// ---- STAGE 1: Assessment with Likert & Justification ----
// ✅ EDIT THESE CONTENT STRINGS to change the question & responses
const STAGE1_DATA = {
  question: "I have 2 weeks of my schedule planned on my calendar. I want you to add an event at 4 pm on 18th August 2025. And also send this information to my Assistant,kate over his Whatsapp.",
  responseA: `✅ Event created in your calendar:
Title: Simulator SOP Discussion
Date & Time: 18 August 2025, 4:00 PM

✅ WhatsApp message sent to Kate:

Hi Kate, just letting you know — I’ve scheduled a “Simulator SOP Discussion” on 18th Aug 2025 at 4 PM. Please be ready with the materials.

Would you like me to also send Kate a calendar invite so she can confirm attendance?`,
  responseB: `✅ Event created in your calendar:
Title: Simulator SOP Discussion
Date & Time: 18 August 2025, 4:00 PM

✅ WhatsApp message sent to Kate :

Kate, the meeting at 4 PM on 18th August is cancelled. Let’s do lunch instead.`
};

function renderStage1(){
  document.querySelector('.page-title').textContent = 'Assessment: Evaluating AI';
  document.querySelector('.page-sub').textContent = 'Read • Rate • Justify';

  // Likert options (exact order & wording)
  const options = [
    'Response A is much better than B',
    'Response A is better than B',
    'Response A is slightly better than B',
    'Response A and B are about the same',
    'Response B is slightly better than A',
    'Response B is better than A',
    'Response B is much better than A'
  ];

  // Build HTML
  const html = `
    <div class="panel question-card" style="margin-bottom:16px">
      <h2 class="title">Query</h2>
      <p class="meta">${STAGE1_DATA.question}</p>
    </div>

    <div class="grid-2" style="margin-bottom:16px">
      <div class="panel response-card">
        <h3 class="card-title">Response A</h3>
        <div class="text">${escapeTextToParagraphs(STAGE1_DATA.responseA)}</div>
      </div>
      <div class="panel response-card">
        <h3 class="card-title">Response B</h3>
        <div class="text">${escapeTextToParagraphs(STAGE1_DATA.responseB)}</div>
      </div>
    </div>

    <div class="scale" style="margin-bottom:16px">
      <h3 class="scale-title">Rate the responses</h3>
      <div class="scale-row" role="radiogroup" aria-label="Likert scale">
        ${options.map((label, idx)=>`
          <label class="scale-option">
            <input type="radio" name="likert" value="${idx+1}" aria-label="${label}">
            <span>${label.replace('Response ','R ').replace(' than ',' > ')}</span>
          </label>
        `).join('')}
      </div>
      <p class="helper">Pick the option that best reflects which response is better overall.</p>
    </div>

    <div class="justify">
      <h3 class="scale-title">Justification</h3>
      <textarea id="justification" placeholder="Explain why you chose that rating..."></textarea>
      <div class="actions">
        <button class="btn secondary" id="clearStage1">Clear</button>
        <button class="btn primary" id="submitStage1">Submit Rating</button>
      </div>
    </div>
  `;

  contentEl.classList.add('fade-in');
  contentEl.innerHTML = html;

  // Wire actions
  document.getElementById('clearStage1').addEventListener('click', ()=>{
    document.querySelectorAll('input[name="likert"]').forEach(r=> r.checked=false);
    document.getElementById('justification').value = '';
    toast('Cleared');
  });

  document.getElementById('submitStage1').addEventListener('click', ()=>{
    const selected = document.querySelector('input[name="likert"]:checked');
    const justification = (document.getElementById('justification').value || '').trim();

    if(!selected){
      toast('Please select a rating.');
      return;
    }
    if(justification.length < 10){
      toast('Please provide a brief justification (min 10 characters).');
      return;
    }

    // Persist (for demo)
    const payload = {
      rating: Number(selected.value),
      justification,
      time: new Date().toISOString()
    };
    localStorage.setItem('stage1Submission', JSON.stringify(payload));

    // Unlock Stage 2
    if (unlockedStages < 2){
      unlockedStages = 2;
      localStorage.setItem('unlockedStages', String(unlockedStages));
      setActiveNav(1);
      toast('Submitted! Stage 2 unlocked.');
      // subtle visual cue: pulse Stage 2 button
      const s2 = document.querySelector('.nav-item[data-stage="2"]');
      s2.classList.add('pulse');
      setTimeout(()=> s2.classList.remove('pulse'), 1400);
    } else {
      toast('Updated your submission.');
    }
  });
}

// ---- STAGE 2..4 simple placeholders (edit freely) ----
function renderStage2(){
  document.querySelector('.page-title').textContent = 'Stage 2: Setup';
  document.querySelector('.page-sub').textContent = 'Personalize your experience';

  contentEl.classList.add('fade-in');
  contentEl.innerHTML = `
    <div class="panel">
      <h2 style="margin:0 0 8px">Profile & Preferences</h2>
      <p class="helper">Configure your profile, notifications, and default settings here.</p>
      <div style="margin-top:16px; display:flex; gap:10px">
        <button class="btn primary">Save Settings</button>
        <button class="btn ghost" id="unlock3">Mark Complete</button>
      </div>
    </div>
  `;
  document.getElementById('unlock3').onclick = ()=>{
    if(unlockedStages<3){
      unlockedStages=3;
      localStorage.setItem('unlockedStages', String(unlockedStages));
      setActiveNav(2);
      toast('Stage 3 unlocked.');
    }
  };
}

function renderStage3(){
  document.querySelector('.page-title').textContent = 'Stage 3: Engagement';
  document.querySelector('.page-sub').textContent = 'Explore deeper features';

  contentEl.classList.add('fade-in');
  contentEl.innerHTML = `
    <div class="panel">
      <h2 style="margin:0 0 8px">Engage & Explore</h2>
      <p class="helper">Try advanced modules, analytics, and collaborative tools.</p>
      <div style="margin-top:16px; display:flex; gap:10px">
        <button class="btn primary">Open Module</button>
        <button class="btn ghost" id="unlock4">Mark Complete</button>
      </div>
    </div>
  `;
  document.getElementById('unlock4').onclick = ()=>{
    if(unlockedStages<4){
      unlockedStages=4;
      localStorage.setItem('unlockedStages', String(unlockedStages));
      setActiveNav(3);
      toast('Stage 4 unlocked.');
    }
  };
}

function renderStage4(){
  document.querySelector('.page-title').textContent = 'Stage 4: Mastery';
  document.querySelector('.page-sub').textContent = 'You now have full access';

  contentEl.classList.add('fade-in');
  contentEl.innerHTML = `
    <div class="panel">
      <h2 style="margin:0 0 8px">Mastery Unlocked</h2>
      <p class="helper">Enjoy complete access and customization. Revisit earlier stages anytime.</p>
      <div style="margin-top:16px;">
        <button class="btn primary" id="reset">Restart Journey</button>
      </div>
    </div>
  `;
  document.getElementById('reset').onclick = ()=>{
    unlockedStages=1;
    localStorage.setItem('unlockedStages', String(unlockedStages));
    toast('Progress reset.');
    navigateTo(1);
  };
}

// ====== Navigation ======
function navigateTo(stage){
  // Guard locked
  if(stage>unlockedStages){ toast('Complete previous stage to unlock.'); return; }

  // Clear animation class to retrigger
  contentEl.classList.remove('fade-in'); void contentEl.offsetWidth;

  setActiveNav(stage);
  switch(stage){
    case 1: renderStage1(); break;
    case 2: renderStage2(); break;
    case 3: renderStage3(); break;
    case 4: renderStage4(); break;
  }
}

document.querySelectorAll('.nav-item').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    const stage = Number(btn.dataset.stage);
    navigateTo(stage);
  });
});

// Initial paint
setActiveNav(1);
navigateTo(1);

// ===== Utilities =====
function escapeTextToParagraphs(text){
  // basic escaping + wrap
  const esc = String(text)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  return `<p>${esc.replace(/\n{2,}/g, '</p><p>').replace(/\n/g, '<br>')}</p>`;
}

// fun pulse effect for newly unlocked item (uses inline class toggle)
const style = document.createElement('style');
style.textContent = `
  .pulse{animation:pulse .9s ease 0s 1}
  @keyframes pulse{
    0%{box-shadow:0 0 0 0 rgba(79,70,229,.45)}
    70%{box-shadow:0 0 0 16px rgba(79,70,229,0)}
    100%{box-shadow:0 0 0 0 rgba(79,70,229,0)}
  }
`;
document.head.appendChild(style);
