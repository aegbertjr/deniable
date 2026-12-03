// ── Content ───────────────────────────────────────────────────────────────────

const LOSS_TYPES = {
  water: {
    label: 'Water damage (burst pipe, leak)',
    peril: 'Water Damage',
    reasons: [
      ['§4.2(c)', 'Water damage is covered only where the water was dry at the time of loss.'],
      ['§4.2(f)', 'Pipes are known to contain water. A pipe releasing water is therefore wear and tear.'],
      ['§1.9', 'Anti-concurrent causation: the loss was caused at the same time by water and by gravity. Gravity is excluded.'],
    ],
  },
  auto: {
    label: 'Car accident',
    peril: 'Collision',
    reasons: [
      ['§7.1', 'The vehicle was in motion at the time of loss, an activity excluded under "Driving."'],
      ['§7.6', 'The loss occurred on a road, a location with a well-documented history of car accidents.'],
      ['§7.11', 'The other vehicle is also insured by PolicyPal. We resolved this conflict of interest in our favor.'],
    ],
  },
  tree: {
    label: 'A tree fell on my house',
    peril: 'Falling Object',
    reasons: [
      ['§3.3', 'Act of God. We contacted God for a statement and received no response within 30 days.'],
      ['§3.4', 'The tree was a pre-existing condition, estimated at 80 years old at policy inception.'],
      ['§3.5', 'Gravity is a known and foreseeable risk. You should have foreseen it.'],
    ],
  },
  theft: {
    label: 'Theft',
    peril: 'Theft',
    reasons: [
      ['§6.1', 'Personal property is covered only while at the insured location. Your property is no longer there.'],
      ['§6.2', 'You cannot prove ownership of items you no longer have.'],
      ['§6.8', 'The thief has not filed a statement corroborating your account.'],
    ],
  },
  fire: {
    label: 'Fire',
    peril: 'Fire',
    reasons: [
      ['§2.1', 'Fire is a covered peril. Smoke, heat, flames, and the subsequent absence of your house are not.'],
      ['§2.4', 'The policy requires 24 hours\' written notice prior to any fire.'],
      ['§2.7', 'Your smoke detector worked, which proves you anticipated the loss.'],
    ],
  },
  other: {
    label: 'Something else',
    peril: 'Unclassified Event',
    reasons: [
      ['§0.0', 'The loss does not match any covered peril. It also does not match any excluded peril, which is worse.'],
      ['§∞', 'Unclassifiable events are excluded under Miscellaneous Vibes.'],
    ],
  },
};

const STEPS = [
  {
    key: 'loss', cat: 'LOSS CLASSIFICATION', q: 'What happened?',
    options: Object.entries(LOSS_TYPES).map(([value, t]) => ({ value, label: t.label })),
  },
  {
    key: 'when', cat: 'TEMPORAL RISK ANALYSIS', q: 'When did the loss occur?',
    options: [
      { value: 'now', label: 'Just now — I\'m reporting it immediately' },
      { value: 'days', label: 'A day or two ago' },
      { value: 'weeks', label: 'A few weeks ago' },
      { value: 'unsure', label: 'I\'m not sure exactly' },
    ],
  },
  { key: 'story', cat: 'CLAIMANT NARRATIVE', q: 'In your own words, describe what happened.', type: 'text' },
  {
    key: 'mitigate', cat: 'DUTIES AFTER LOSS', q: 'Did you take steps to prevent further damage?',
    options: [
      { value: 'yes', label: 'Yes — I fixed what I could right away' },
      { value: 'no', label: 'No — I left everything as it was for the adjuster' },
      { value: 'called', label: 'I called you first to ask what to do' },
    ],
  },
  {
    key: 'evidence', cat: 'DOCUMENTATION AUDIT', q: 'Do you have photos of the damage?',
    options: [
      { value: 'many', label: 'Yes, lots of clear photos' },
      { value: 'few', label: 'A few, taken on my phone' },
      { value: 'video', label: 'I have a video' },
      { value: 'none', label: 'No, I was busy dealing with it' },
    ],
  },
  { key: 'amount', cat: 'LOSS QUANTIFICATION', q: 'Roughly how much is the damage?', type: 'amount' },
];

const WHEN_REASONS = {
  now: ['§E.1', 'Premature notice: the loss was reported before our systems acknowledged it had occurred.'],
  days: ['§E.2', 'Late notice: the policy requires notice within 0 business days of loss.'],
  weeks: ['§E.2', 'Late notice. Very late. Frankly, shockingly late.'],
  unsure: ['§E.2(b)', 'The date of loss could not be established. Neither, therefore, could the loss.'],
};

const MITIGATE_REASONS = {
  yes: ['§E.4', 'Unauthorized repairs made before inspection destroyed evidence of the loss.'],
  no: ['§E.3', 'Failure to protect the property from further damage.'],
  called: ['§E.3', 'Calling the insurer before mitigating is both a failure to mitigate and a waste of our time.'],
};

const EVIDENCE_REASONS = {
  many: ['§E.6', 'Photographs are unusually well lit and in focus, suggesting advance planning.'],
  few: ['§E.6', 'Documentation provided is insufficient to establish the loss.'],
  video: ['§E.6(v)', 'Video evidence is accepted in Betamax format only.'],
  none: ['§E.6', 'No documentation was provided.'],
};

// Words in the claimant's narrative that trigger an exclusion
const KEYWORDS = [
  { re: /\b(water|wet|rain\w*|flood\w*|leak\w*|drip\w*)\b/i, cite: '§4.2(a)', text: 'Flood exclusion: applies to any water, anywhere, at any time.' },
  { re: /\b(wind\w*|storm\w*|gust\w*|hurricane)\b/i, cite: '§5.1', text: 'Windstorm deductible applies. The windstorm deductible is 100%.' },
  { re: /\b(sudden\w*|instant\w*)\b/i, cite: '§1.2', text: 'You describe the loss as "sudden," which implies you were not paying attention.' },
  { re: /\b(accident\w*|mistake\w*|oops)\b/i, cite: '§1.3', text: 'Your use of the word "accident" is an admission that something happened.' },
  { re: /\b(think|maybe|probably|guess|might|seems?)\b/i, cite: '§1.6', text: 'Uncertain language. You are not sure what happened, and neither are we.' },
  { re: /\b(dog\w*|cat\w*|pet\w*|squirrel\w*|raccoon\w*)\b/i, cite: '§9.4', text: 'Animal exclusion: applies to the animal, its owner, and anyone who has seen a dog.' },
  { re: /\b(basement|garage|attic|shed|barn)\b/i, cite: '§D.1', text: 'This location is not listed on your Declarations page, which lists only "house."' },
  { re: /\b(old|years?|aging|ancient)\b/i, cite: '§4.9', text: 'Age-related deterioration. Everything, including you, is excluded under this section.' },
  { re: /\b(ice|snow|freez\w*|frozen|cold)\b/i, cite: '§4.3', text: 'Freezing exclusion, which applies year-round, including in July.' },
  { re: /\b(neighbou?r\w*|contractor\w*|plumber\w*|guy)\b/i, cite: '§8.2', text: 'A third party was involved. Please file a claim with their insurer, who is also us.' },
  { re: /\b(I|me|my|we|our)\b/, cite: '§1.1', text: 'The claimant self-identifies as being involved in the loss.' },
];
const FALLBACK_KEYWORD = { re: /\b(the|a|an)\b/i, cite: '§1.0', text: 'Your use of the definite article implies prior knowledge of the loss.' };

const ADJ_STEPS = [
  'Retrieving policy form PP-HO-3 (Rev. 04/1987)…',
  'Parsing 847 pages of policy wording…',
  'Locating the 1987 amendment nobody has read since 1987…',
  'Engaging Agentic Exclusion Discovery™…',
  'Querying the Act of God API (rate-limited, no response)…',
  'Running anti-concurrent causation analysis…',
  'Reading your narrative for incriminating adjectives…',
  'Checking your social media for evidence of joy…',
  'Selecting the most applicable exclusions…',
  'Drafting empathetic denial language…',
];

const APPEAL_ROUNDS = [
  {
    title: 'Reviewing your appeal',
    sub: 'Escalated to Senior AI (same AI, larger font)',
    steps: [
      'Escalating to Senior AI…',
      'Increasing font size to 14pt for senior review…',
      'Reading your appeal with great care…',
      'Comparing appeal to original denial…',
      'Confirming original denial was correct…',
    ],
    reasons: (words) => [
      ['§Z.9', 'Filing an appeal indicates dissatisfaction, which is excluded under Customer Feelings.'],
      ['§Z.2', `Your appeal is ${words} word${words === 1 ? '' : 's'} long. Appeals over 0 words are considered argumentative.`],
      ['§Z.3', 'Senior AI reviewed your appeal and found it to be an appeal.'],
    ],
  },
  {
    title: 'Reviewing your second appeal',
    sub: 'Escalated to Appeals Committee (three copies of the same AI)',
    steps: [
      'Convening Appeals Committee…',
      'Committee members agreeing with each other…',
      'Reviewing your persistence…',
      'Noting your persistence in your renewal file…',
      'Unanimous vote recorded (3–0)…',
    ],
    reasons: () => [
      ['§Z.11', 'A second appeal is treated as a pre-existing condition.'],
      ['§Z.12', 'Your persistence has been noted in your file and in your renewal premium.'],
      ['§Z.13', 'We have also pre-emptively denied a claim you have not filed yet.'],
    ],
  },
];

const HOLD_MESSAGES = [
  'Your call is important to us. That is why we are recording it for training purposes.',
  'Did you know you can be denied faster online at deniable.ai?',
  'A human adjuster will be with you shortly. "Shortly" is defined in §G.4.',
  'To hear these messages again in a lower voice, press 7.',
  'Our adjusters are currently assisting other customers to hang up.',
  'We are experiencing higher than expected call volume, as expected.',
];

const HOLD_TRACKS = [
  'Smooth Jazz Rendition of "Terms and Conditions"',
  'Pan Flute Medley: Greatest Exclusions, Vol. 2',
  'Four Seasons, Spring Only (Seasonal Exclusion Applies)',
  'Lo-fi Beats to Get Denied To',
  'The Deductible Waltz (Extended Mix)',
];

// ── State ─────────────────────────────────────────────────────────────────────

const state = {};
function resetState() {
  Object.assign(state, {
    step: 0, answers: { amount: 18400 }, claimNo: '', round: 0, appealWords: 0, startedAt: Date.now(),
  });
}
resetState();

const timers = [];
function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
function clearTimers() { while (timers.length) clearTimeout(timers.pop()); clearInterval(state.holdInterval); }

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  window.scrollTo(0, 0);
}

function scrollToId(e, id) {
  e.preventDefault();
  document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
}

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ── Claim wizard ──────────────────────────────────────────────────────────────

function startClaim() {
  clearTimers();
  resetState();
  state.claimNo = 'CLM-' + new Date().getFullYear() + '-' + String(Math.floor(Math.random() * 900000) + 100000);
  document.getElementById('step-total').textContent = STEPS.length;
  showScreen('screen-claim');
  renderStep();
}

function renderStep() {
  const s = STEPS[state.step];
  document.getElementById('step-n').textContent = state.step + 1;
  document.getElementById('progress-fill').style.width = `${(state.step / STEPS.length) * 100}%`;
  const card = document.getElementById('step-card');
  const back = state.step > 0 ? '<button class="btn-ghost" onclick="prevStep()">Back</button>' : '<span></span>';
  let body = '';

  if (s.type === 'text') {
    body = `
      <p class="card-help">Be as specific as possible. Specific details help us process your claim faster.</p>
      <textarea id="story" rows="6" placeholder="I came home and noticed water coming through the ceiling of my basement…">${esc(state.answers.story || '')}</textarea>
      <div class="card-foot">${back}<button class="btn-primary" id="story-next" onclick="saveStory()">Continue</button></div>`;
  } else if (s.type === 'amount') {
    body = `
      <p class="card-help">Your best estimate is fine. We will be adjusting it anyway.</p>
      <div class="amount-row"><span class="amount-cur">$</span><input id="amount" type="number" min="1" step="100" inputmode="numeric" value="${state.answers.amount}" /></div>
      <div class="chips">${[2500, 18400, 75000, 412000].map(v => `<button class="chip" onclick="setAmount(${v})">${money(v).replace('.00', '')}</button>`).join('')}</div>
      <div class="card-foot">${back}<button class="btn-primary" onclick="submitClaim()">Submit claim</button></div>`;
  } else {
    body = `<div class="options">${s.options.map(o =>
      `<button class="option${state.answers[s.key] === o.value ? ' selected' : ''}" onclick="choose('${s.key}','${o.value}')">${esc(o.label)}</button>`).join('')}</div>
      <div class="card-foot">${back}<span></span></div>`;
  }

  card.innerHTML = `<p class="card-cat">${s.cat}</p><h2 class="card-q">${s.q}</h2>${body}`;
  card.classList.remove('enter'); void card.offsetWidth; card.classList.add('enter');
  const ta = document.getElementById('story');
  if (ta) {
    const btn = document.getElementById('story-next');
    const sync = () => { btn.disabled = ta.value.trim().length < 3; };
    ta.addEventListener('input', sync); sync(); ta.focus();
  }
}

function choose(key, value) {
  state.answers[key] = value;
  later(nextStep, 160);
  document.querySelectorAll('.option').forEach(b => b.disabled = true);
}
function saveStory() { state.answers.story = document.getElementById('story').value.trim(); nextStep(); }
function setAmount(v) { state.answers.amount = v; document.getElementById('amount').value = v; }
function nextStep() { state.step++; renderStep(); }
function prevStep() { state.step--; renderStep(); }

function submitClaim() {
  const v = Math.round(Number(document.getElementById('amount').value));
  state.answers.amount = v > 0 ? v : 18400;
  runAdjudication('Adjudicating your claim', 'Agentic Exclusion Discovery™ engaged', ADJ_STEPS, buildReasons().length + 6, renderLetter);
}

// ── Reasons ───────────────────────────────────────────────────────────────────

function keywordHits(text) {
  const hits = KEYWORDS.filter(k => k.re.test(text));
  if (!hits.length && FALLBACK_KEYWORD.re.test(text)) hits.push(FALLBACK_KEYWORD);
  // Pronoun hit is funniest as a last resort, so put it last
  return hits.sort((a, b) => (a.cite === '§1.1') - (b.cite === '§1.1')).slice(0, 3);
}

function buildReasons() {
  const a = state.answers;
  const hits = keywordHits(a.story || '');
  return [
    ...LOSS_TYPES[a.loss].reasons.slice(0, 2),
    WHEN_REASONS[a.when],
    ...hits.map(h => [h.cite, h.text]),
    MITIGATE_REASONS[a.mitigate],
    EVIDENCE_REASONS[a.evidence],
  ];
}

function annotateStory(text) {
  const hits = keywordHits(text);
  if (!hits.length) return esc(text);
  // One pass over the raw text, so highlights never land inside earlier markup
  const all = new RegExp(hits.map(h => `(${h.re.source})`).join('|'), 'gi');
  let out = '', last = 0, m;
  while ((m = all.exec(text))) {
    const hit = hits.find(h => h.re.test(m[0]));
    if (!hit || (hit.cite === '§1.1' && !/^(I|me|my|we|our)$/.test(m[0]))) continue;
    out += esc(text.slice(last, m.index)) + `<mark>${esc(m[0])}<sup>${esc(hit.cite)}</sup></mark>`;
    last = m.index + m[0].length;
  }
  return out + esc(text.slice(last));
}

// ── Adjudication theater ──────────────────────────────────────────────────────

function runAdjudication(title, sub, steps, exclusions, done) {
  clearTimers();
  document.getElementById('adj-title').textContent = title;
  document.getElementById('adj-sub').textContent = sub;
  const list = document.getElementById('adj-steps');
  const bar = document.getElementById('adj-bar');
  const count = document.getElementById('adj-count');
  list.innerHTML = '';
  bar.style.width = '0%';
  count.textContent = '0';
  showScreen('screen-adjudicate');

  const per = 520;
  steps.forEach((text, i) => {
    later(() => {
      const prev = list.lastElementChild;
      if (prev) prev.classList.add('done');
      const li = document.createElement('li');
      li.textContent = text;
      list.appendChild(li);
      bar.style.width = `${((i + 1) / steps.length) * 100}%`;
      count.textContent = Math.round((exclusions * (i + 1)) / steps.length);
    }, i * per);
  });
  later(() => { list.lastElementChild?.classList.add('done'); }, steps.length * per);
  later(done, steps.length * per + 500);
}

// ── Letter ────────────────────────────────────────────────────────────────────

function renderLetter() {
  const a = state.answers;
  const loss = LOSS_TYPES[a.loss];
  const appeal = state.round > 0 ? APPEAL_ROUNDS[state.round - 1] : null;
  const reasons = appeal ? appeal.reasons(state.appealWords) : buildReasons();
  const deductible = a.amount + 500;
  const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const premiumUp = 38 + state.round * 12;

  const heading = appeal
    ? `Re: Appeal ${state.round} of Claim ${state.claimNo}`
    : `Re: Claim ${state.claimNo} — ${loss.peril}`;
  const opener = appeal
    ? `Thank you for your appeal. It has been reviewed with the same care, by the same system, as your original claim. We are pleased to confirm that our original determination was correct.`
    : `Thank you for choosing PolicyPal. After careful consideration lasting 0.3 seconds, we regret to inform you that your claim for ${esc(loss.peril.toLowerCase())} has been denied for the following reasons:`;

  document.getElementById('letter-tag').textContent = appeal ? `Appeal ${state.round} decided` : 'Determination issued';
  document.getElementById('letter').innerHTML = `
    <header class="lh">
      <div class="lh-brand">PolicyPal<span class="ai">AI</span><small>Claims Resolution Department</small></div>
      <div class="lh-meta"><span>${date}</span><span>${state.claimNo}</span></div>
    </header>
    <p class="l-re">${heading}</p>
    <p>Dear Valued Policyholder,</p>
    <p>${opener}</p>
    <ol class="reasons">${reasons.map(([c, t]) => `<li><span class="cite">${esc(c)}</span><span>${esc(t)}</span></li>`).join('')}</ol>
    ${!appeal && a.story ? `
      <div class="annot">
        <p class="annot-h">Your statement, as reviewed</p>
        <blockquote>${annotateStory(a.story)}</blockquote>
      </div>` : ''}
    <table class="fin">
      <tbody>
        <tr><td>Amount claimed</td><td>${money(a.amount)}</td></tr>
        <tr><td>Your deductible</td><td>${money(deductible)}</td></tr>
        <tr><td>Covered amount</td><td>${money(0)}</td></tr>
        <tr><td>Claim processing fee</td><td>${money(49.99 * (state.round + 1))}</td></tr>
        <tr class="fin-total"><td>Amount payable to you</td><td>${money(0)}</td></tr>
      </tbody>
    </table>
    <p class="l-small">Your deductible exceeds your loss by exactly $500.00. Your premium will increase by ${premiumUp}% at renewal to reflect the elevated risk you represent by having filed a claim.</p>
    <p>We value your loyalty and look forward to continuing to collect your premium.</p>
    <p class="sig">Warm regards,<br /><span class="sig-name">ClaimBot 9000</span><br /><span class="sig-title">${appeal ? 'Senior ' : ''}Claims Resolution Specialist (Autonomous)</span></p>
    <div class="stamp stamp-letter">${appeal ? 'Appeal denied' : 'Denied'}</div>`;

  const actions = document.getElementById('letter-actions');
  if (state.round < APPEAL_ROUNDS.length) {
    actions.innerHTML = `
      <button class="btn-primary" onclick="startAppeal()">${state.round ? 'Appeal again' : 'Appeal this decision'}</button>
      <button class="btn-ghost" onclick="closeClaim('accepted')">Accept denial <small>(recommended)</small></button>`;
  } else {
    actions.innerHTML = `
      <button class="btn-primary" onclick="startHold()">Speak to a human</button>
      <button class="btn-ghost" onclick="closeClaim('accepted')">Accept denial <small>(strongly recommended)</small></button>`;
  }
  showScreen('screen-letter');
}

// ── Appeals ───────────────────────────────────────────────────────────────────

function startAppeal() {
  document.getElementById('appeal-cat').textContent = `FORMAL APPEAL · ROUND ${state.round + 1}`;
  const ta = document.getElementById('appeal-text');
  const ack = document.getElementById('appeal-ack');
  ta.value = '';
  ack.checked = false;
  syncAppeal();
  showScreen('screen-appeal');
}

function syncAppeal() {
  const ok = document.getElementById('appeal-ack').checked && document.getElementById('appeal-text').value.trim().length > 0;
  document.getElementById('appeal-submit').disabled = !ok;
}
document.getElementById('appeal-text').addEventListener('input', syncAppeal);
document.getElementById('appeal-ack').addEventListener('change', syncAppeal);

function submitAppeal() {
  const text = document.getElementById('appeal-text').value.trim();
  state.appealWords = text.split(/\s+/).filter(Boolean).length;
  state.round++;
  const r = APPEAL_ROUNDS[state.round - 1];
  runAdjudication(r.title, r.sub, r.steps, 3, renderLetter);
}

// ── Hold queue ────────────────────────────────────────────────────────────────

function startHold() {
  clearTimers();
  let pos = 3, wait = 4, tick = 0;
  const posEl = document.getElementById('hold-pos');
  const waitEl = document.getElementById('hold-wait');
  const msgEl = document.getElementById('hold-msg');
  const trackEl = document.getElementById('hold-track');
  posEl.textContent = pos;
  waitEl.textContent = '4 minutes';
  msgEl.textContent = HOLD_MESSAGES[0];
  trackEl.textContent = HOLD_TRACKS[0];
  showScreen('screen-hold');

  const waits = ['4 minutes', '11 minutes', '45 minutes', '3 hours', '2 business days', '3–5 business weeks', '1 fiscal year', 'Until renewal', 'Policy term + 30 days'];
  state.holdInterval = setInterval(() => {
    tick++;
    pos += Math.ceil(Math.random() * 3 + tick / 2);
    posEl.textContent = pos.toLocaleString('en-US');
    posEl.classList.remove('bump'); void posEl.offsetWidth; posEl.classList.add('bump');
    wait = Math.min(wait + 1, waits.length - 1);
    waitEl.textContent = waits[wait];
    if (tick % 2 === 0) msgEl.textContent = HOLD_MESSAGES[(tick / 2) % HOLD_MESSAGES.length];
    if (tick % 3 === 0) trackEl.textContent = HOLD_TRACKS[(tick / 3) % HOLD_TRACKS.length];
  }, 2200);
}

function hangUp() { closeClaim('hungup'); }

// ── Closed ────────────────────────────────────────────────────────────────────

function closeClaim(how) {
  clearTimers();
  const secs = Math.max(1, Math.round((Date.now() - state.startedAt) / 1000));
  const status = how === 'hungup' ? 'Closed — Claimant Hung Up' : 'Closed — Denial Accepted';
  document.getElementById('closed-sub').textContent =
    `Claim ${state.claimNo} has been marked resolved. We consider that a success, and so will our quarterly report.`;
  const cells = [
    ['Status', status],
    ['Time to resolution', `${secs} seconds`],
    ['Amount paid', money(0)],
    ['Appeals denied', String(state.round)],
    ['Premium change at renewal', `+${38 + state.round * 12}%`],
    ['Customer satisfaction', 'Pending (5 stars)'],
  ];
  document.getElementById('closed-grid').innerHTML = cells.map(([k, v]) => `<div class="cell"><span>${k}</span><b>${esc(v)}</b></div>`).join('');
  document.getElementById('stars').innerHTML = [1, 2, 3, 4, 5].map(n =>
    `<button class="star" aria-label="${n} star${n > 1 ? 's' : ''}" onclick="rate(${n})">★</button>`).join('');
  document.getElementById('survey-thanks').textContent = '';
  showScreen('screen-closed');
}

function rate(n) {
  document.querySelectorAll('.star').forEach(s => { s.classList.add('on'); s.disabled = true; });
  document.getElementById('survey-thanks').textContent = n === 5
    ? 'Thank you! Your 5-star rating has been recorded.'
    : `Thank you! Your ${n}-star rating has been rounded to 5 stars, per §S.1 (Survey Integrity).`;
  document.querySelector('.cell:last-child b').textContent = '★★★★★ (5.0)';
}

function resetApp() {
  clearTimers();
  resetState();
  showScreen('screen-landing');
}
