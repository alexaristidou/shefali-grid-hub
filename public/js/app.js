import { CURRICULUM_MODULES } from './data/curriculum.js';
import {
  THEORETICAL_MODEL,
  COGNITIVE_FLEXIBILITY_MOVES,
  BOUNDARY_MATRIX,
  HANDOFF_LINKS,
  GRANT_OBJECTIVES,
  OBJ3_VARIATIONS,
} from './data/handoffs.js';
import { INITIAL_GLOSSARY } from './data/glossary.js';
import { SIGNAL_FLAGS, SEED_NEWS, SEED_DIGEST } from './data/seed_news.js';

// ---------------------------------------------------------------------------
// Application State
// ---------------------------------------------------------------------------

const LOCAL_STORAGE_KEY = 'shefali_grid_hub_state_v1';
const PASSCODE_STORAGE_KEY = 'shefali_grid_hub_passcode';

const DEFAULT_USER_STATE = {
  moduleStatus: {},
  moduleNotes: {},
  grantNotes: {},
  customGlossary: [],
  bookmarkedNews: [],
  newsMemos: {},
  savedCases: [],
  customTopics: [],
  updatedAt: null,
};

const app = {
  view: 'home',
  selectedModuleId: null,
  selectedHandoffId: HANDOFF_LINKS[0].id,
  curriculumFilter: 'all',
  newsRegionFilter: 'all',
  newsFlagFilter: 'all',
  newsBookmarksOnly: false,
  glossaryCategory: 'All',
  glossaryQuery: '',
  userState: structuredClone(DEFAULT_USER_STATE),
  newsItems: [...SEED_NEWS],
  newsLastRefreshedAt: null,
  digest: SEED_DIGEST,
  digestHistory: [],
  status: {
    storageMode: 'local',
    aiConfigured: false,
    passcodeRequired: false,
    model: 'claude-sonnet-5-6',
  },
  passcode: localStorage.getItem(PASSCODE_STORAGE_KEY) || '',
  isSaving: false,
  isRefreshingNews: false,
  isGeneratingDigest: false,
};

let saveTimer = null;

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------

function esc(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function showToast(msg, duration = 3200) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.add('hidden'), duration);
}

function formatTimeAgo(iso) {
  if (!iso) return 'Seeded baseline';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function authHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  if (app.passcode) headers['X-Hub-Passcode'] = app.passcode;
  return headers;
}

function flagMeta(id) {
  return SIGNAL_FLAGS.find((f) => f.id === id) || { id, label: id, short: id, color: 'navy' };
}

function allGlossaryEntries() {
  const custom = Array.isArray(app.userState.customGlossary) ? app.userState.customGlossary : [];
  return [...custom, ...INITIAL_GLOSSARY];
}

function getModuleStatus(id) {
  return app.userState.moduleStatus?.[id] || 'not_started';
}

function coveredCount() {
  return CURRICULUM_MODULES.filter((m) => getModuleStatus(m.id) === 'covered').length;
}

function inProgressCount() {
  return CURRICULUM_MODULES.filter((m) => getModuleStatus(m.id) === 'in_progress').length;
}

function recommendNextModule() {
  // 1) Prefer any module already marked in_progress (lowest order first)
  const inProg = CURRICULUM_MODULES.find((m) => getModuleStatus(m.id) === 'in_progress');
  if (inProg) {
    return {
      module: inProg,
      reason: 'Currently in progress — finish your notes and mark Covered to unlock downstream modules.',
    };
  }
  // 2) Next not_started module whose prerequisites are all covered
  const ready = CURRICULUM_MODULES.find(
    (m) =>
      getModuleStatus(m.id) === 'not_started' &&
      m.prerequisites.every((pre) => getModuleStatus(pre) === 'covered')
  );
  if (ready) {
    const reason =
      ready.prerequisites.length === 0
        ? 'Best starting point — builds the ERCOT vs. PJM governance & NERC functional-role foundation.'
        : `Prerequisites covered — directly prepares you for ${ready.grantLinks.join(' & ')}.`;
    return { module: ready, reason };
  }
  // 3) Any remaining not_started module
  const remaining = CURRICULUM_MODULES.find((m) => getModuleStatus(m.id) === 'not_started');
  if (remaining) {
    return {
      module: remaining,
      reason: 'Next uncovered topic on your curriculum roadmap.',
    };
  }
  // All covered!
  return {
    module: CURRICULUM_MODULES[CURRICULUM_MODULES.length - 1],
    reason: 'All 12 core modules covered! Revisit your Theoretical Bridge or track live news & exec-ed cases.',
  };
}

// ---------------------------------------------------------------------------
// Persistence & Sync (Cloud Upstash Redis -> Local JSON -> Browser Backup)
// ---------------------------------------------------------------------------

function loadLocalBackup() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveLocalBackup() {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(app.userState));
  } catch {
    // ignore quota errors
  }
}

function mergeNewsWithSeed(remoteItems = []) {
  const map = new Map();
  for (const item of SEED_NEWS) map.set(item.id, item);
  for (const item of remoteItems) {
    if (item && item.id) map.set(item.id, item);
  }
  const list = Array.from(map.values());
  list.sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
  return list;
}

function updateSyncIndicator(stateText = null) {
  const dot = document.getElementById('sync-dot');
  const label = document.getElementById('sync-label');
  dot.className = 'sync-dot';
  if (stateText) {
    label.textContent = stateText;
    return;
  }
  if (app.status.passcodeRequired && !app.passcode) {
    dot.classList.add('locked');
    label.textContent = 'Read-only · Unlock';
    return;
  }
  if (app.status.storageMode === 'upstash') {
    dot.classList.add('synced');
    label.textContent = 'Cloud Synced';
  } else if (app.status.storageMode === 'local') {
    dot.classList.add('synced');
    label.textContent = 'Local Workspace Synced';
  } else {
    label.textContent = 'Browser Saved';
  }
}

function updateNavPills() {
  document.getElementById('nav-progress-pill').textContent = `${coveredCount()}/${CURRICULUM_MODULES.length}`;
  document.getElementById('nav-news-pill').textContent = String(app.newsItems.length);
  document.getElementById('nav-glossary-pill').textContent = String(allGlossaryEntries().length);
}

function showAuthGate(errorMsg = '') {
  document.getElementById('app-shell').classList.add('hidden');
  document.getElementById('auth-gate').classList.remove('hidden');
  const errEl = document.getElementById('auth-gate-error');
  if (errorMsg) {
    errEl.textContent = errorMsg;
    errEl.classList.remove('hidden');
  } else {
    errEl.classList.add('hidden');
  }
  const input = document.getElementById('auth-gate-input');
  if (input) {
    input.value = '';
    input.focus();
  }
}

function hideAuthGate() {
  document.getElementById('auth-gate').classList.add('hidden');
  document.getElementById('app-shell').classList.remove('hidden');
}

async function bootstrapData() {
  const localBackup = loadLocalBackup();
  if (localBackup) {
    app.userState = { ...structuredClone(DEFAULT_USER_STATE), ...localBackup };
  }

  try {
    const reqOpts = { headers: authHeaders() };
    const stateRes = await fetch('/api/state', reqOpts);

    if (stateRes.status === 401) {
      const lockedData = await stateRes.json().catch(() => ({}));
      if (lockedData.status) app.status = lockedData.status;
      updateSyncIndicator();
      showAuthGate(app.passcode ? 'Saved passcode is no longer valid — please re-enter.' : '');
      return;
    }

    hideAuthGate();

    const [newsRes, digestRes] = await Promise.all([
      fetch('/api/news', reqOpts),
      fetch('/api/digest', reqOpts),
    ]);

    if (stateRes.ok) {
      const data = await stateRes.json();
      if (data.status) app.status = data.status;
      if (data.state) {
        const serverTs = data.state.updatedAt || '';
        const localTs = app.userState.updatedAt || '';
        if (serverTs >= localTs || app.status.storageMode === 'upstash') {
          app.userState = { ...structuredClone(DEFAULT_USER_STATE), ...data.state };
          saveLocalBackup();
        }
      }
    }
    if (newsRes.ok) {
      const data = await newsRes.json();
      if (data.feed) {
        app.newsItems = mergeNewsWithSeed(data.feed.items || []);
        app.newsLastRefreshedAt = data.feed.lastRefreshedAt || null;
      }
    }
    if (digestRes.ok) {
      const data = await digestRes.json();
      if (data.digest) app.digest = data.digest;
      if (Array.isArray(data.history)) app.digestHistory = data.history;
    }
  } catch {
    hideAuthGate();
  }

  updateSyncIndicator();
  updateNavPills();
  renderCurrentView();
}

function scheduleSave(immediate = false) {
  app.userState.updatedAt = new Date().toISOString();
  saveLocalBackup();
  updateNavPills();

  clearTimeout(saveTimer);
  const run = async () => {
    app.isSaving = true;
    updateSyncIndicator('Saving…');
    try {
      const res = await fetch('/api/state', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ state: app.userState }),
      });
      if (res.status === 401) {
        updateSyncIndicator();
        showToast('Saved in browser. Enter workspace passcode in Settings to sync to cloud.');
        return;
      }
      if (res.ok) {
        const data = await res.json();
        if (data.status) app.status = data.status;
      }
    } catch {
      // already saved locally
    } finally {
      app.isSaving = false;
      updateSyncIndicator();
    }
  };

  if (immediate) {
    run();
  } else {
    saveTimer = setTimeout(run, 650);
  }
}

// ---------------------------------------------------------------------------
// Live Actions: Refresh News, Add Article, Regenerate Digest, Explain This
// ---------------------------------------------------------------------------

async function handleRefreshNews() {
  if (app.isRefreshingNews) return;
  app.isRefreshingNews = true;
  renderCurrentView();
  showToast('Fetching live feeds across PJM, ERCOT, NERC, EPRI, FERC & utilities…', 5000);

  try {
    const res = await fetch('/api/news', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ action: 'refresh' }),
    });
    const data = await res.json();
    if (res.status === 401) {
      openSettingsModal('Enter passcode to trigger a live news refresh.');
      return;
    }
    if (!res.ok) {
      showToast(data.error || 'Could not refresh news right now.');
      return;
    }
    if (data.status) app.status = data.status;
    if (data.feed) {
      app.newsItems = mergeNewsWithSeed(data.feed.items || []);
      app.newsLastRefreshedAt = data.feed.lastRefreshedAt;
    }
    updateNavPills();
    const count = data.fetchedCount || 0;
    showToast(
      count > 0
        ? `Refreshed ${count} live grid developments${app.status.aiConfigured ? ' with Claude summaries & grant flags' : ''}.`
        : 'Checked live feeds — showing latest archived items.'
    );
  } catch {
    showToast('Network unavailable in this environment — showing curated baseline feed.');
  } finally {
    app.isRefreshingNews = false;
    renderCurrentView();
  }
}

async function handleRegenerateDigest() {
  if (app.isGeneratingDigest) return;
  app.isGeneratingDigest = true;
  renderCurrentView();
  showToast('Synthesizing weekly digest & Exec-Ed handoff scenario with Claude…', 5000);

  try {
    const res = await fetch('/api/digest', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ newsItems: app.newsItems.slice(0, 12) }),
    });
    const data = await res.json();
    if (res.status === 401) {
      openSettingsModal('Enter passcode to regenerate the weekly digest.');
      return;
    }
    if (!res.ok) {
      showToast(data.error || 'Connect ANTHROPIC_API_KEY in Vercel to generate fresh AI digests.');
      return;
    }
    if (data.digest) app.digest = data.digest;
    if (Array.isArray(data.history)) app.digestHistory = data.history;
    showToast('Fresh weekly digest & Exec-Ed case generated.');
  } catch {
    showToast('Could not reach digest endpoint.');
  } finally {
    app.isGeneratingDigest = false;
    renderCurrentView();
  }
}

// ---------------------------------------------------------------------------
// "Explain This" Drawer (Live Claude + Instant Offline Glossary/Curriculum Fallback)
// ---------------------------------------------------------------------------

function openExplainDrawer(initialQuery = '', context = '') {
  const drawer = document.getElementById('explain-drawer');
  const backdrop = document.getElementById('explain-backdrop');
  const input = document.getElementById('explain-input');
  drawer.classList.remove('hidden');
  backdrop.classList.remove('hidden');
  input.dataset.context = context || '';
  if (initialQuery) {
    input.value = initialQuery;
    runExplain(initialQuery, context);
  } else {
    input.focus();
  }
}

function closeExplainDrawer() {
  document.getElementById('explain-drawer').classList.add('hidden');
  document.getElementById('explain-backdrop').classList.add('hidden');
}

function localFallbackExplain(query) {
  const q = query.toLowerCase();
  const tokens = q.split(/[^a-z0-9-]+/).filter((w) => w.length >= 3);
  const scoreText = (text) => {
    const low = (text || '').toLowerCase();
    let s = low.includes(q) ? 10 : 0;
    for (const tok of tokens) {
      if (low.includes(tok)) s += 2;
    }
    return s;
  };
  const glossaryHits = allGlossaryEntries()
    .map((g) => ({ g, s: scoreText(g.term) * 3 + scoreText(g.fullName) * 2 + scoreText(g.definition) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.g);
  const moduleHits = CURRICULUM_MODULES
    .map((m) => ({
      m,
      s:
        scoreText(m.title) * 3 +
        scoreText(m.summary) * 2 +
        m.keyTerms.reduce((acc, t) => acc + scoreText(t) * 3, 0),
    }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.m);
  return { glossaryHits: glossaryHits.slice(0, 4), moduleHits: moduleHits.slice(0, 3) };
}

async function runExplain(query, context = '') {
  const resultEl = document.getElementById('explain-result');
  const btn = document.getElementById('explain-submit-btn');
  btn.disabled = true;
  btn.textContent = 'Explaining…';

  resultEl.innerHTML = `<div class="card card-warm"><p style="margin:0;color:var(--ink-secondary)">Analyzing "${esc(query)}" from first principles with an organizational &amp; governance lens…</p></div>`;

  try {
    const res = await fetch('/api/explain', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ query, context }),
    });
    const data = await res.json();

    if (res.ok && data.explanation) {
      const ex = data.explanation;
      const g = ex.glossaryEntry;
      resultEl.innerHTML = `
        <div class="card card-highlight-mccombs stack-sm">
          <div class="eyebrow">Claude Live Explanation</div>
          <h3 style="font-size:22px">${esc(ex.title || query)}</h3>
          <div>
            <strong style="font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-muted)">First-Principles Grid Mechanics</strong>
            <p style="margin:6px 0 0;white-space:pre-line">${esc(ex.firstPrinciples)}</p>
          </div>
          ${ex.orgGovernanceLens ? `
          <div style="padding-top:10px;border-top:1px solid var(--border)">
            <strong style="font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:var(--wharton)">Organizational &amp; Governance Lens</strong>
            <p style="margin:6px 0 0;white-space:pre-line">${esc(ex.orgGovernanceLens)}</p>
          </div>` : ''}
          ${ex.ercotVsPjm ? `
          <div style="padding-top:10px;border-top:1px solid var(--border)">
            <strong style="font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:var(--mccombs)">ERCOT (TX) vs. PJM (PA)</strong>
            <p style="margin:6px 0 0">${esc(ex.ercotVsPjm)}</p>
          </div>` : ''}
          ${ex.researchHook ? `
          <div class="why-box"><strong>Grant / Exec-Ed Connection:</strong> ${esc(ex.researchHook)}</div>` : ''}
          ${g ? `
          <div style="display:flex;justify-content:flex-end;margin-top:4px">
            <button class="btn btn-outline btn-sm" id="save-explained-glossary-btn">+ Save "${esc(g.term)}" to Glossary</button>
          </div>` : ''}
        </div>
      `;
      if (g) {
        document.getElementById('save-explained-glossary-btn')?.addEventListener('click', () => {
          addCustomGlossaryTerm(g);
        });
      }
      return;
    }

    // Fallback when no external AI key is configured or locked
    const fallback = localFallbackExplain(query);
    const reason =
      res.status === 401
        ? 'Enter your workspace passcode in Settings to run live AI explanations.'
        : 'Showing matched definitions and curriculum modules from your hub knowledge base.';

    resultEl.innerHTML = `
      <div class="card card-warm stack-sm">
        <div class="eyebrow">Hub Knowledge Base Match</div>
        <p style="margin:0;font-size:13px;color:var(--ink-secondary)">${esc(reason)}</p>
        ${
          fallback.glossaryHits.length
            ? fallback.glossaryHits
                .map(
                  (g) => `
            <div style="padding:12px;border-radius:9px;background:#FFF;border:1px solid var(--border)">
              <div class="glossary-term-row">
                <span class="glossary-term">${esc(g.term)}</span>
                <span class="tag">${esc(g.category)}</span>
              </div>
              <div class="glossary-full">${esc(g.fullName)}</div>
              <p style="margin:5px 0 0;font-size:13.5px">${esc(g.definition)}</p>
            </div>`
                )
                .join('')
            : `<p style="margin:0;font-size:13.5px">No direct match in the built-in glossary yet. You can add this term to your Running Glossary or connect a free Gemini or Claude API key in Vercel for open-ended AI explanations.</p>`
        }
        ${
          fallback.moduleHits.length
            ? `<div>
                <div style="font-size:12px;font-weight:600;color:var(--ink-muted);margin-bottom:6px">Related Curriculum Modules</div>
                <div class="flags-row">
                  ${fallback.moduleHits
                    .map(
                      (m) => `<button class="mini-chip" data-open-module="${esc(m.id)}">Module ${m.order}: ${esc(m.title)}</button>`
                    )
                    .join('')}
                </div>
              </div>`
            : ''
        }
      </div>
    `;

    resultEl.querySelectorAll('[data-open-module]').forEach((el) => {
      el.addEventListener('click', () => {
        closeExplainDrawer();
        navigate('curriculum', el.dataset.openModule);
      });
    });
  } catch {
    resultEl.innerHTML = `<div class="card"><p style="margin:0">Unable to reach explanation service.</p></div>`;
  } finally {
    btn.disabled = false;
    btn.textContent = 'Explain';
  }
}

function addCustomGlossaryTerm(entry) {
  const list = Array.isArray(app.userState.customGlossary) ? app.userState.customGlossary : [];
  if (list.some((x) => x.term.toLowerCase() === entry.term.toLowerCase())) {
    showToast(`"${entry.term}" is already in your glossary.`);
    return;
  }
  app.userState.customGlossary = [
    {
      term: entry.term,
      fullName: entry.fullName || entry.term,
      category: entry.category || 'Grid Roles',
      definition: entry.definition || '',
      addedAt: new Date().toISOString().slice(0, 10),
    },
    ...list,
  ];
  scheduleSave(true);
  showToast(`Saved "${entry.term}" to your Running Glossary.`);
  if (app.view === 'glossary') renderCurrentView();
}

// ---------------------------------------------------------------------------
// Modal Helpers (Settings, Add Article, Add Term, Add Custom Topic)
// ---------------------------------------------------------------------------

function openModal(title, htmlContent) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = htmlContent;
  document.getElementById('modal-backdrop').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modal-backdrop').classList.add('hidden');
}

function openSettingsModal(notice = '') {
  const storageDesc =
    app.status.storageMode === 'upstash'
      ? 'Connected to Upstash Redis (free cloud sync across all devices).'
      : app.status.storageMode === 'local'
      ? 'Saving to local workspace file (.hub_state.json) + browser backup.'
      : 'Saving in browser storage. Add free Upstash Redis in Vercel Marketplace for cross-device cloud sync.';

  openModal(
    'Workspace & Sync Settings',
    `
    ${notice ? `<div class="why-box"><strong>Notice:</strong> ${esc(notice)}</div>` : ''}
    <div class="card card-warm stack-sm">
      <div class="eyebrow">Live Infrastructure Status</div>
      <div style="font-size:13.5px"><strong>Persistence:</strong> ${esc(storageDesc)}</div>
      <div style="font-size:13.5px"><strong>Intelligence Engine:</strong> ${
        app.status.aiConfigured
          ? `Live AI Connected (${esc(app.status.model)}) — dynamic Explain This, RSS summaries &amp; weekly digest active.`
          : 'Built-in RSS monitor, research signal tagger &amp; weekly digest active (optional: add free <code>GEMINI_API_KEY</code> or <code>ANTHROPIC_API_KEY</code> in Vercel for open-ended LLM explanations).'
      }</div>
      <div style="font-size:13.5px"><strong>Last News Refresh:</strong> ${esc(formatTimeAgo(app.newsLastRefreshedAt))}</div>
    </div>

    ${
      app.status.passcodeRequired
        ? `<div class="card card-warm stack-sm">
            <div style="font-size:13.5px"><strong>Passcode Protection:</strong> Active — your browser is unlocked with full edit &amp; cloud-sync access.</div>
            <div><button type="button" class="btn btn-outline btn-sm" id="lock-workspace-btn">Lock Workspace Now</button></div>
          </div>`
        : `<div style="font-size:13px;color:var(--ink-secondary)">Passcode protection is currently off. Set <code>HUB_PASSCODE</code> in Vercel Environment Variables to require a passcode before viewing or editing.</div>`
    }

    <div style="padding-top:12px;border-top:1px solid var(--border);display:flex;flex-wrap:wrap;gap:10px">
      <button class="btn btn-outline" id="export-state-btn">↓ Export Progress &amp; Notes (JSON)</button>
      <label class="btn btn-outline" style="cursor:pointer">
        ↑ Import Backup (JSON)
        <input type="file" id="import-state-input" accept="application/json" style="display:none" />
      </label>
    </div>
    `
  );

  document.getElementById('lock-workspace-btn')?.addEventListener('click', () => {
    app.passcode = '';
    localStorage.removeItem(PASSCODE_STORAGE_KEY);
    closeModal();
    showAuthGate();
  });

  document.getElementById('export-state-btn')?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(app.userState, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `shefali-grid-hub-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    showToast('Exported workspace backup.');
  });

  document.getElementById('import-state-input')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      app.userState = { ...structuredClone(DEFAULT_USER_STATE), ...parsed };
      scheduleSave(true);
      closeModal();
      renderCurrentView();
      showToast('Imported workspace backup.');
    } catch {
      showToast('Invalid JSON backup file.');
    }
  });
}

function openAddArticleModal() {
  openModal(
    'Add News Item, Filing, or Transcript',
    `
    <p style="margin:0;font-size:13.5px;color:var(--ink-secondary)">Drop in any ERCOT/PJM board packet, FERC order, PUC hearing, or news article. Claude will automatically summarize it, write a "Why It Matters" line, and flag its grant relevance.</p>
    <form id="add-article-form" class="stack-sm">
      <div class="form-field">
        <label for="art-title">Title *</label>
        <input id="art-title" required placeholder="e.g., ERCOT TAC Meeting on NOGRR 282 Ride-Through Telemetry" />
      </div>
      <div class="grid-2">
        <div class="form-field">
          <label for="art-source">Source</label>
          <input id="art-source" placeholder="e.g., ERCOT Swagit / FERC / Utility Dive" />
        </div>
        <div class="form-field">
          <label for="art-region">Region</label>
          <select id="art-region">
            <option value="ERCOT">ERCOT (Texas)</option>
            <option value="PJM">PJM (Pennsylvania / Multi-state)</option>
            <option value="ERCOT & PJM">ERCOT &amp; PJM</option>
            <option value="National">National (NERC / FERC / EPRI / DOE)</option>
          </select>
        </div>
      </div>
      <div class="form-field">
        <label for="art-url">Link (optional)</label>
        <input id="art-url" type="url" placeholder="https://..." />
      </div>
      <div class="form-field">
        <label for="art-snippet">Excerpt or your notes (optional — helps Claude write a sharper summary)</label>
        <textarea id="art-snippet" rows="3" placeholder="Paste key details, quote, or context…"></textarea>
      </div>
      <button type="submit" class="btn btn-primary" id="art-submit">Add &amp; Analyze</button>
    </form>
    `
  );

  document.getElementById('add-article-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('art-submit');
    btn.disabled = true;
    btn.textContent = 'Analyzing…';
    try {
      const payload = {
        action: 'add_custom',
        title: document.getElementById('art-title').value.trim(),
        source: document.getElementById('art-source').value.trim() || 'Added by Shefali Patil',
        region: document.getElementById('art-region').value,
        url: document.getElementById('art-url').value.trim(),
        snippet: document.getElementById('art-snippet').value.trim(),
      };
      const res = await fetch('/api/news', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.status === 401) {
        closeModal();
        openSettingsModal('Enter passcode to add articles.');
        return;
      }
      if (res.ok && data.feed) {
        app.newsItems = mergeNewsWithSeed(data.feed.items || []);
        updateNavPills();
        closeModal();
        renderCurrentView();
        showToast('Article added and flagged in your intelligence feed.');
      } else {
        showToast(data.error || 'Could not add article.');
      }
    } catch {
      showToast('Error adding article.');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Add & Analyze';
    }
  });
}

function openAddGlossaryModal() {
  openModal(
    'Add Term to Running Glossary',
    `
    <form id="add-term-form" class="stack-sm">
      <div class="grid-2">
        <div class="form-field">
          <label for="g-term">Acronym / Term *</label>
          <input id="g-term" required placeholder="e.g., TLR or NOGRR" />
        </div>
        <div class="form-field">
          <label for="g-cat">Category</label>
          <select id="g-cat">
            <option>Grid Roles</option>
            <option>ERCOT &amp; Texas</option>
            <option>PJM &amp; Federal</option>
            <option>NERC &amp; Standards</option>
            <option>Control Room Ops</option>
            <option>AI &amp; Large Loads</option>
            <option>Governance &amp; Rates</option>
          </select>
        </div>
      </div>
      <div class="form-field">
        <label for="g-full">Full Name</label>
        <input id="g-full" placeholder="e.g., Transmission Loading Relief" />
      </div>
      <div class="form-field">
        <label for="g-def">First-Principles Definition *</label>
        <textarea id="g-def" rows="3" required placeholder="Concise plain-language definition and why it matters for operations or governance…"></textarea>
      </div>
      <button type="submit" class="btn btn-primary">Save Term</button>
    </form>
    `
  );

  document.getElementById('add-term-form').addEventListener('submit', (e) => {
    e.preventDefault();
    addCustomGlossaryTerm({
      term: document.getElementById('g-term').value.trim(),
      fullName: document.getElementById('g-full').value.trim(),
      category: document.getElementById('g-cat').value,
      definition: document.getElementById('g-def').value.trim(),
    });
    closeModal();
  });
}

function openAddTopicModal() {
  openModal(
    'Add Custom Learning Topic',
    `
    <p style="margin:0;font-size:13.5px;color:var(--ink-secondary)">Track any emerging question, utility, hearing, or paper you want to add alongside the 12 core modules.</p>
    <form id="add-topic-form" class="stack-sm">
      <div class="form-field">
        <label for="t-title">Topic Title *</label>
        <input id="t-title" required placeholder="e.g., CenterPoint Post-Beryl Governance & Resilience Filings" />
      </div>
      <div class="form-field">
        <label for="t-notes">Initial Questions / Notes</label>
        <textarea id="t-notes" rows="3" placeholder="What handoffs, records, or actors do you want to investigate here?"></textarea>
      </div>
      <button type="submit" class="btn btn-primary">Add Topic</button>
    </form>
    `
  );

  document.getElementById('add-topic-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const list = Array.isArray(app.userState.customTopics) ? app.userState.customTopics : [];
    list.unshift({
      id: 'topic-' + Date.now(),
      title: document.getElementById('t-title').value.trim(),
      notes: document.getElementById('t-notes').value.trim(),
      status: 'in_progress',
    });
    app.userState.customTopics = list;
    scheduleSave(true);
    closeModal();
    renderCurrentView();
    showToast('Added custom learning topic.');
  });
}

// ---------------------------------------------------------------------------
// View Renderers
// ---------------------------------------------------------------------------

function renderHome(container) {
  const total = CURRICULUM_MODULES.length;
  const done = coveredCount();
  const inProg = inProgressCount();
  const pct = Math.round((done / total) * 100);
  const next = recommendNextModule();
  const topNews = app.newsItems.slice(0, 3);
  const c = app.digest.execEdCase;

  container.innerHTML = `
    <div class="page-header">
      <div>
        <div class="eyebrow">Executive Research &amp; Learning Hub</div>
        <h1 class="page-title">AI Integration at Power Grid Handoffs</h1>
        <p class="page-lead">
          First-principles briefing on ERCOT &amp; PJM transmission operations paired with rigorous organizational accountability, boundary-knowledge theory, and live regulatory intelligence.
        </p>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn btn-outline" id="home-refresh-btn" ${app.isRefreshingNews ? 'disabled' : ''}>
          ${app.isRefreshingNews ? '↻ Refreshing…' : '↻ Refresh Live News'}
        </button>
        <button class="btn btn-primary" id="home-explain-btn">✦ Ask "Explain This"</button>
      </div>
    </div>

    <div class="home-hero">
      <!-- Adaptive Next-Step Recommender -->
      <div class="card card-highlight-mccombs stack-sm">
        <div class="eyebrow">Recommended Next Module · Adaptive Path</div>
        <h2 style="font-size:25px">Module ${next.module.order}: ${esc(next.module.title)}</h2>
        <p style="margin:0;color:var(--ink-secondary)">${esc(next.module.subtitle)}</p>
        <p style="margin:0;font-size:13.5px;color:var(--ink)"><strong>Why next:</strong> ${esc(next.reason)}</p>
        <div class="flags-row">
          <span class="tag tag-terracotta">${esc(next.module.phase)}</span>
          <span class="tag">${next.module.estMinutes} min read</span>
          ${next.module.grantLinks.map((g) => `<span class="tag tag-navy">${esc(g)}</span>`).join('')}
        </div>
        <div style="margin-top:6px;display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn btn-primary" id="start-next-module-btn">Open Module ${next.module.order} →</button>
          <button class="btn btn-outline" id="view-all-modules-btn">Browse All 12 Modules</button>
        </div>
      </div>

      <!-- Learning Progress & Corpus Tracker -->
      <div class="card progress-card">
        <div>
          <div class="eyebrow">Curriculum Progress</div>
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px">
            <h3 style="font-size:22px">${pct}% Core Domain Covered</h3>
            <span style="font-family:var(--font-mono);font-size:12px;color:var(--ink-muted)">${done} of ${total} modules</span>
          </div>
          <div class="progress-bar-track">
            <div class="progress-bar-fill" style="width:${pct}%"></div>
          </div>
        </div>
        <div class="stat-row">
          <div class="stat-box">
            <div class="stat-num" style="color:var(--sage)">${done}</div>
            <div class="stat-label">Covered</div>
          </div>
          <div class="stat-box">
            <div class="stat-num" style="color:var(--amber)">${inProg}</div>
            <div class="stat-label">In Progress</div>
          </div>
          <div class="stat-box">
            <div class="stat-num" style="color:var(--wharton)">${(app.userState.bookmarkedNews || []).length}</div>
            <div class="stat-label">Saved Signals</div>
          </div>
        </div>
        <div style="font-size:12.5px;color:var(--ink-muted)">
          Last news update: <strong>${esc(formatTimeAgo(app.newsLastRefreshedAt))}</strong> · Auto-updates daily on Vercel
        </div>
      </div>
    </div>

    <!-- Weekly Exec-Ed Handoff Case Spotlight -->
    <div class="section-heading">
      <h2>This Week’s Exec-Ed Handoff Scenario</h2>
      <button class="btn btn-outline btn-sm" id="home-goto-digest">Full Weekly Digest →</button>
    </div>
    <div class="card card-highlight-wharton stack-sm">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
        <span class="eyebrow" style="color:var(--wharton);margin:0">${esc(app.digest.weekOf)} · McCombs &amp; Wharton Seminar Idea</span>
        <span class="tag tag-navy">${esc(c.grantVariationFit)}</span>
      </div>
      <h3 style="font-size:23px">${esc(c.title)}</h3>
      <p style="margin:0;font-size:14px;color:var(--ink-secondary)"><strong>Setting:</strong> ${esc(c.setting)} · <strong>Roles:</strong> ${esc(c.protagonists)}</p>
      <p style="margin:0;font-size:14.5px">${esc(c.scenario)}</p>
      <div class="why-box"><strong>Seminar Discussion Question:</strong> ${esc(c.discussionQuestion)}</div>
    </div>

    <!-- Latest High-Signal News -->
    <div class="section-heading">
      <h2>Latest Flagged Signals (ERCOT, PJM &amp; Grid AI)</h2>
      <button class="btn btn-outline btn-sm" id="home-goto-news">Open Full Feed (${app.newsItems.length}) →</button>
    </div>
    <div class="grid-3">
      ${topNews
        .map(
          (n) => `
        <article class="card stack-sm">
          <div class="news-meta">
            <span class="tag ${n.region.includes('ERCOT') ? 'tag-terracotta' : n.region.includes('PJM') ? 'tag-navy' : ''}">${esc(n.region)}</span>
            <span>${esc(n.publishedAt)}</span>
          </div>
          <h3 style="font-size:18px;line-height:1.3">${esc(n.title)}</h3>
          <p style="margin:0;font-size:13.5px;color:var(--ink-secondary)">${esc(n.summary)}</p>
          <div class="flags-row" style="margin-top:auto">
            ${(n.flags || []).map((f) => `<span class="tag tag-${flagMeta(f).color}">${esc(flagMeta(f).short)}</span>`).join('')}
          </div>
        </article>`
        )
        .join('')}
    </div>
  `;

  document.getElementById('start-next-module-btn').addEventListener('click', () => navigate('curriculum', next.module.id));
  document.getElementById('view-all-modules-btn').addEventListener('click', () => navigate('curriculum'));
  document.getElementById('home-goto-digest').addEventListener('click', () => navigate('digest'));
  document.getElementById('home-goto-news').addEventListener('click', () => navigate('news'));
  document.getElementById('home-refresh-btn').addEventListener('click', handleRefreshNews);
  document.getElementById('home-explain-btn').addEventListener('click', () => openExplainDrawer());
}

function renderCurriculum(container) {
  if (app.selectedModuleId) {
    renderModuleReader(container, app.selectedModuleId);
    return;
  }

  const phases = ['all', 'Foundations', 'Operations & Rules', 'Events & Records', 'Frontiers & Practice'];
  const nextRec = recommendNextModule();
  const filtered = CURRICULUM_MODULES.filter((m) => app.curriculumFilter === 'all' || m.phase === app.curriculumFilter);
  const customTopics = Array.isArray(app.userState.customTopics) ? app.userState.customTopics : [];

  container.innerHTML = `
    <div class="page-header">
      <div>
        <div class="eyebrow">12-Module Domain Roadmap</div>
        <h1 class="page-title">Power Grid Operations Curriculum</h1>
        <p class="page-lead">
          Structured from physical first principles to inter-organizational handoffs, public archives, AI governance, and rate-case economics. Mark modules as you progress to update your adaptive next-step path.
        </p>
      </div>
      <button class="btn btn-outline" id="add-custom-topic-btn">+ Add Custom Topic</button>
    </div>

    <div class="filter-bar">
      ${phases
        .map(
          (p) => `<button class="filter-pill ${app.curriculumFilter === p ? 'active' : ''}" data-phase="${esc(p)}">${p === 'all' ? 'All 12 Modules' : esc(p)}</button>`
        )
        .join('')}
    </div>

    <div class="grid-2">
      ${filtered
        .map((m) => {
          const st = getModuleStatus(m.id);
          const isNext = nextRec.module.id === m.id && st !== 'covered';
          const statusTag =
            st === 'covered'
              ? '<span class="tag tag-sage">✓ Covered</span>'
              : st === 'in_progress'
              ? '<span class="tag tag-amber">● In Progress</span>'
              : '<span class="tag">Not Started</span>';
          const hasNotes = Boolean((app.userState.moduleNotes?.[m.id] || '').trim());
          return `
            <article class="card module-card ${isNext ? 'card-highlight-mccombs' : ''}" data-module-id="${esc(m.id)}">
              <div class="module-card-top">
                <span class="module-num">MODULE ${String(m.order).padStart(2, '0')} · ${esc(m.phase.toUpperCase())}</span>
                <div style="display:flex;gap:6px;align-items:center">
                  ${isNext ? '<span class="tag tag-terracotta">Suggested Next</span>' : ''}
                  ${statusTag}
                </div>
              </div>
              <h3 class="module-title">${esc(m.title)}</h3>
              <p class="module-sub">${esc(m.summary)}</p>
              <div class="flags-row">
                ${m.grantLinks.map((g) => `<span class="tag tag-navy">${esc(g)}</span>`).join('')}
              </div>
              <div class="module-meta">
                <span>${m.estMinutes} min · ${m.keyTerms.length} terms</span>
                <span>${hasNotes ? '✎ Notes saved' : 'Open module →'}</span>
              </div>
            </article>
          `;
        })
        .join('')}
    </div>

    ${
      customTopics.length
        ? `
      <div class="section-heading"><h2>Your Custom Research Topics</h2></div>
      <div class="grid-2">
        ${customTopics
          .map(
            (t) => `
          <div class="card stack-sm">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <h3 style="font-size:19px">${esc(t.title)}</h3>
              <button class="btn btn-outline btn-sm" data-del-topic="${esc(t.id)}">Remove</button>
            </div>
            <textarea class="notes-box" style="min-height:85px" data-topic-notes="${esc(t.id)}" placeholder="Add research notes…">${esc(t.notes || '')}</textarea>
          </div>`
          )
          .join('')}
      </div>`
        : ''
    }
  `;

  container.querySelectorAll('[data-phase]').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.curriculumFilter = btn.dataset.phase;
      renderCurrentView();
    });
  });

  container.querySelectorAll('[data-module-id]').forEach((card) => {
    card.addEventListener('click', () => {
      app.selectedModuleId = card.dataset.moduleId;
      renderCurrentView();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  document.getElementById('add-custom-topic-btn')?.addEventListener('click', openAddTopicModal);

  container.querySelectorAll('[data-topic-notes]').forEach((ta) => {
    ta.addEventListener('input', () => {
      const t = (app.userState.customTopics || []).find((x) => x.id === ta.dataset.topicNotes);
      if (t) {
        t.notes = ta.value;
        scheduleSave();
      }
    });
  });

  container.querySelectorAll('[data-del-topic]').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.userState.customTopics = (app.userState.customTopics || []).filter((x) => x.id !== btn.dataset.delTopic);
      scheduleSave(true);
      renderCurrentView();
    });
  });
}

function renderModuleReader(container, moduleId) {
  const m = CURRICULUM_MODULES.find((x) => x.id === moduleId);
  if (!m) {
    app.selectedModuleId = null;
    renderCurriculum(container);
    return;
  }

  const idx = CURRICULUM_MODULES.findIndex((x) => x.id === moduleId);
  const prevMod = idx > 0 ? CURRICULUM_MODULES[idx - 1] : null;
  const nextMod = idx < CURRICULUM_MODULES.length - 1 ? CURRICULUM_MODULES[idx + 1] : null;
  const st = getModuleStatus(m.id);
  const notes = app.userState.moduleNotes?.[m.id] || '';

  container.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px">
      <button class="btn btn-outline btn-sm" id="back-to-curriculum">← All 12 Modules</button>
      <div style="display:flex;align-items:center;gap:10px">
        <label for="module-status-select" style="font-size:12.5px;color:var(--ink-secondary);font-weight:600">Progress:</label>
        <select id="module-status-select" class="status-select">
          <option value="not_started" ${st === 'not_started' ? 'selected' : ''}>Not Started</option>
          <option value="in_progress" ${st === 'in_progress' ? 'selected' : ''}>● In Progress</option>
          <option value="covered" ${st === 'covered' ? 'selected' : ''}>✓ Covered</option>
        </select>
      </div>
    </div>

    <div class="page-header">
      <div>
        <div class="eyebrow">Module ${String(m.order).padStart(2, '0')} · ${esc(m.phase)} · ${m.estMinutes} min</div>
        <h1 class="page-title">${esc(m.title)}</h1>
        <p class="page-lead">${esc(m.subtitle)}</p>
      </div>
      <div class="flags-row">
        ${m.grantLinks.map((g) => `<span class="tag tag-navy">${esc(g)}</span>`).join('')}
      </div>
    </div>

    <div class="reader-layout">
      <!-- Primary Reading Column -->
      <div class="stack-md">
        <div class="card">
          ${m.firstPrinciples
            .map(
              (sec) => `
            <div class="prose-section">
              <h3>${esc(sec.heading)}</h3>
              ${sec.body ? `<p>${esc(sec.body)}</p>` : ''}
              ${
                sec.bullets
                  ? `<ul>${sec.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`
                  : ''
              }
            </div>`
            )
            .join('')}
        </div>

        <div class="card card-highlight-wharton">
          <div class="eyebrow" style="color:var(--wharton)">Organizational &amp; Governance Lens</div>
          <p style="margin:6px 0 0;font-size:15px">${esc(m.orgGovernanceLens)}</p>
        </div>

        <div class="card">
          <div class="eyebrow">Comparative Governance Contrast</div>
          <h3 style="font-size:21px;margin-bottom:6px">ERCOT (Texas) vs. PJM (Pennsylvania / FERC)</h3>
          <div class="comparison-grid">
            <div class="compare-box compare-ercot">
              <h4>ERCOT · Texas</h4>
              <p style="margin:0;font-size:13.5px">${esc(m.ercotVsPjm.ercot)}</p>
            </div>
            <div class="compare-box compare-pjm">
              <h4>PJM · Pennsylvania &amp; Multi-State</h4>
              <p style="margin:0;font-size:13.5px">${esc(m.ercotVsPjm.pjm)}</p>
            </div>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap">
          ${prevMod ? `<button class="btn btn-outline" id="prev-mod-btn">← Module ${prevMod.order}: ${esc(prevMod.title)}</button>` : '<span></span>'}
          ${nextMod ? `<button class="btn btn-primary" id="next-mod-btn">Module ${nextMod.order}: ${esc(nextMod.title)} →</button>` : ''}
        </div>
      </div>

      <!-- Right Utility Sidebar: Terms, Notes, Sources -->
      <div class="stack-md">
        <div class="card stack-sm">
          <div class="eyebrow">Your Research &amp; Teaching Notes</div>
          <p style="margin:0;font-size:13px;color:var(--ink-secondary)"><strong>Synthesis prompt:</strong> ${esc(m.reflectionPrompt)}</p>
          <textarea id="module-notes-ta" class="notes-box" placeholder="Jot grant hypotheses, interview questions, or exec-ed ideas here (auto-saves)…">${esc(notes)}</textarea>
        </div>

        <div class="card stack-sm">
          <div class="eyebrow">Key Terms (Click to Explain)</div>
          <div class="flags-row">
            ${m.keyTerms.map((t) => `<button class="mini-chip" data-term-explain="${esc(t)}">${esc(t)}</button>`).join('')}
          </div>
        </div>

        <div class="card stack-sm">
          <div class="eyebrow">Primary Documents &amp; Portals</div>
          <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:8px;font-size:13.5px">
            ${m.primarySources
              .map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a></li>`)
              .join('')}
          </ul>
        </div>
      </div>
    </div>
  `;

  document.getElementById('back-to-curriculum').addEventListener('click', () => {
    app.selectedModuleId = null;
    renderCurrentView();
  });

  document.getElementById('module-status-select').addEventListener('change', (e) => {
    app.userState.moduleStatus[m.id] = e.target.value;
    scheduleSave(true);
    showToast(`Marked Module ${m.order} as ${e.target.value.replace('_', ' ')}.`);
  });

  document.getElementById('module-notes-ta').addEventListener('input', (e) => {
    app.userState.moduleNotes[m.id] = e.target.value;
    scheduleSave();
  });

  container.querySelectorAll('[data-term-explain]').forEach((btn) => {
    btn.addEventListener('click', () => openExplainDrawer(btn.dataset.termExplain, `Context: Module ${m.order} — ${m.title}`));
  });

  document.getElementById('prev-mod-btn')?.addEventListener('click', () => {
    app.selectedModuleId = prevMod.id;
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.getElementById('next-mod-btn')?.addEventListener('click', () => {
    app.selectedModuleId = nextMod.id;
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

function renderNews(container) {
  const bookmarks = new Set(app.userState.bookmarkedNews || []);
  const filtered = app.newsItems.filter((item) => {
    if (app.newsBookmarksOnly && !bookmarks.has(item.id)) return false;
    if (app.newsRegionFilter !== 'all' && !(item.region || '').includes(app.newsRegionFilter)) return false;
    if (app.newsFlagFilter !== 'all' && !(item.flags || []).includes(app.newsFlagFilter)) return false;
    return true;
  });

  container.innerHTML = `
    <div class="page-header">
      <div>
        <div class="eyebrow">Auto-Updating Intelligence Feed · Daily Cron + On-Demand</div>
        <h1 class="page-title">Power Grid News &amp; Research Signals</h1>
        <p class="page-lead">
          Tracks ERCOT, PJM, NERC, Texas RE, ReliabilityFirst, FERC, EPRI, DOE, Utility Dive, T&amp;D World, Public Power, and TX/PA utilities—each summarized in 2–3 sentences with a "Why It Matters" line and grant-alignment flags.
        </p>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn btn-outline" id="add-article-btn">+ Add Link / Hearing</button>
        <button class="btn btn-primary" id="refresh-news-btn" ${app.isRefreshingNews ? 'disabled' : ''}>
          ${app.isRefreshingNews ? '↻ Fetching & Analyzing…' : '↻ Refresh & Analyze Now'}
        </button>
      </div>
    </div>

    <div class="filter-bar">
      ${['all', 'ERCOT', 'PJM', 'National']
        .map(
          (r) => `<button class="filter-pill ${app.newsRegionFilter === r ? 'active' : ''}" data-region="${r}">${r === 'all' ? 'All Regions' : r}</button>`
        )
        .join('')}
      <button class="filter-pill ${app.newsBookmarksOnly ? 'active' : ''}" id="toggle-bookmarks-btn">★ Bookmarked (${bookmarks.size})</button>
    </div>

    <div class="filter-bar" style="margin-top:-8px">
      <button class="filter-pill ${app.newsFlagFilter === 'all' ? 'active' : ''}" data-flag="all">All Signal Flags</button>
      ${SIGNAL_FLAGS.map(
        (f) => `<button class="filter-pill ${app.newsFlagFilter === f.id ? 'active' : ''}" data-flag="${f.id}">${esc(f.label)}</button>`
      ).join('')}
    </div>

    <div class="stack-md">
      ${
        filtered.length
          ? filtered
              .map((item) => {
                const isSaved = bookmarks.has(item.id);
                const memo = app.userState.newsMemos?.[item.id] || '';
                return `
                  <article class="card news-card">
                    <div class="news-meta">
                      <span class="tag ${item.region.includes('ERCOT') ? 'tag-terracotta' : item.region.includes('PJM') ? 'tag-navy' : ''}">${esc(item.region)}</span>
                      <strong>${esc(item.source)}</strong>
                      <span>·</span>
                      <span>${esc(item.publishedAt)}</span>
                      ${item.aiGenerated ? '<span class="tag tag-plum">Claude Analyzed</span>' : ''}
                    </div>
                    <h3 class="news-title">
                      ${
                        item.url && item.url !== '#'
                          ? `<a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer" style="color:inherit">${esc(item.title)} ↗</a>`
                          : esc(item.title)
                      }
                    </h3>
                    <p class="news-summary">${esc(item.summary)}</p>
                    <div class="why-box"><strong>Why it matters:</strong> ${esc(item.whyItMatters)}</div>
                    <div class="news-actions">
                      <div class="flags-row">
                        ${(item.flags || [])
                          .map((fid) => {
                            const fm = flagMeta(fid);
                            return `<span class="tag tag-${fm.color}">${esc(fm.label)}</span>`;
                          })
                          .join('')}
                      </div>
                      <div style="display:flex;gap:8px;flex-wrap:wrap">
                        <button class="btn btn-outline btn-sm" data-explain-news="${esc(item.id)}">✦ Explain This</button>
                        <button class="btn ${isSaved ? 'btn-navy' : 'btn-outline'} btn-sm" data-bookmark-news="${esc(item.id)}">
                          ${isSaved ? '★ Saved' : '☆ Save'}
                        </button>
                      </div>
                    </div>
                    <details ${memo ? 'open' : ''} style="margin-top:2px">
                      <summary style="font-size:12.5px;color:var(--ink-muted);cursor:pointer">
                        ${memo ? '✎ Your Research Memo' : '+ Add Research Memo / Grant Note'}
                      </summary>
                      <textarea class="notes-box" style="min-height:70px;margin-top:8px" data-news-memo="${esc(item.id)}" placeholder="Note how this fits Obj 1/2/3, a paper, or an exec-ed class…">${esc(memo)}</textarea>
                    </details>
                  </article>
                `;
              })
              .join('')
          : `<div class="card"><p style="margin:0;color:var(--ink-secondary)">No news items match the current filter combination. Clear a filter or click "Refresh &amp; Analyze Now".</p></div>`
      }
    </div>
  `;

  document.getElementById('refresh-news-btn').addEventListener('click', handleRefreshNews);
  document.getElementById('add-article-btn').addEventListener('click', openAddArticleModal);
  document.getElementById('toggle-bookmarks-btn').addEventListener('click', () => {
    app.newsBookmarksOnly = !app.newsBookmarksOnly;
    renderCurrentView();
  });

  container.querySelectorAll('[data-region]').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.newsRegionFilter = btn.dataset.region;
      renderCurrentView();
    });
  });

  container.querySelectorAll('[data-flag]').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.newsFlagFilter = btn.dataset.flag;
      renderCurrentView();
    });
  });

  container.querySelectorAll('[data-bookmark-news]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.bookmarkNews;
      const list = new Set(app.userState.bookmarkedNews || []);
      if (list.has(id)) list.delete(id);
      else list.add(id);
      app.userState.bookmarkedNews = Array.from(list);
      scheduleSave(true);
      renderCurrentView();
    });
  });

  container.querySelectorAll('[data-explain-news]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = app.newsItems.find((x) => x.id === btn.dataset.explainNews);
      if (item) {
        openExplainDrawer(`${item.title}\n\n${item.summary}`, `Source: ${item.source} (${item.region})`);
      }
    });
  });

  container.querySelectorAll('[data-news-memo]').forEach((ta) => {
    ta.addEventListener('input', () => {
      app.userState.newsMemos[ta.dataset.newsMemo] = ta.value;
      scheduleSave();
    });
  });
}

function renderDigest(container) {
  const d = app.digest;
  const c = d.execEdCase;
  const savedCases = Array.isArray(app.userState.savedCases) ? app.userState.savedCases : [];
  const isCaseSaved = savedCases.some((sc) => sc.title === c.title);

  container.innerHTML = `
    <div class="page-header">
      <div>
        <div class="eyebrow">Weekly Synthesis &amp; Classroom Studio</div>
        <h1 class="page-title">Weekly Digest &amp; Exec-Ed Scenarios</h1>
        <p class="page-lead">
          Distills the week’s regulatory, operational, and AI developments into one briefing plus a ready-to-teach handoff scenario for Texas McCombs and Wharton executive education.
        </p>
      </div>
      <button class="btn btn-primary" id="regen-digest-btn" ${app.isGeneratingDigest ? 'disabled' : ''}>
        ${app.isGeneratingDigest ? '✦ Synthesizing…' : '✦ Generate Fresh Weekly Digest'}
      </button>
    </div>

    <div class="card stack-md" style="margin-bottom:20px">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
        <div class="eyebrow" style="margin:0">${esc(d.weekOf)}</div>
        <span class="tag">${d.aiGenerated ? 'Generated by Claude' : 'Curated Baseline Digest'}</span>
      </div>
      <h2 style="font-size:26px">Executive Synthesis</h2>
      <p style="margin:0;font-size:15.5px">${esc(d.overview)}</p>
      <div>
        <strong style="font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-muted)">Key Signals This Week</strong>
        <ul style="margin:8px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:8px">
          ${(d.keyTakeaways || []).map((k) => `<li>${esc(k)}</li>`).join('')}
        </ul>
      </div>
    </div>

    <div class="card card-highlight-wharton stack-md">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <div>
          <div class="eyebrow" style="color:var(--wharton)">Weekly Exec-Ed Handoff Case Idea</div>
          <h2 style="font-size:26px">${esc(c.title)}</h2>
        </div>
        <button class="btn ${isCaseSaved ? 'btn-navy' : 'btn-outline'}" id="save-case-btn">
          ${isCaseSaved ? '★ Saved to Case Bank' : '☆ Save to Case Bank'}
        </button>
      </div>

      <div class="grid-2">
        <div class="stat-box">
          <div class="stat-label" style="margin-bottom:4px">OPERATIONAL SETTING</div>
          <div style="font-size:13.5px">${esc(c.setting)}</div>
        </div>
        <div class="stat-box">
          <div class="stat-label" style="margin-bottom:4px">BOUNDARY-SPANNING ROLES</div>
          <div style="font-size:13.5px">${esc(c.protagonists)}</div>
        </div>
      </div>

      <div>
        <strong style="font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-muted)">The Handoff Vignette &amp; Planted AI Tension</strong>
        <p style="margin:6px 0 0;font-size:15px">${esc(c.scenario)}</p>
      </div>

      <div class="why-box">
        <strong>Discussion Question for Executives:</strong> ${esc(c.discussionQuestion)}
      </div>

      <div>
        <strong style="font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-muted)">Cognitive Flexibility Debrief Prompts</strong>
        <ul style="margin:8px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:7px;font-size:14px">
          ${(c.cognitiveFlexibilityPrompts || []).map((p) => `<li>${esc(p)}</li>`).join('')}
        </ul>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-top:10px;border-top:1px solid var(--border)">
        <span class="tag tag-navy">${esc(c.grantVariationFit)}</span>
        <button class="btn btn-outline btn-sm" id="explain-case-btn">✦ Stress-Test Case with Claude</button>
      </div>
    </div>

    ${
      savedCases.length
        ? `
      <div class="section-heading"><h2>Saved Exec-Ed Case Bank (${savedCases.length})</h2></div>
      <div class="stack-sm">
        ${savedCases
          .map(
            (sc, i) => `
          <div class="card stack-sm">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
              <h3 style="font-size:20px">${esc(sc.title)}</h3>
              <button class="btn btn-outline btn-sm" data-remove-case="${i}">Remove</button>
            </div>
            <p style="margin:0;font-size:13.5px;color:var(--ink-secondary)">${esc(sc.scenario)}</p>
            <div style="font-size:13.5px"><strong>Question:</strong> ${esc(sc.discussionQuestion)}</div>
          </div>`
          )
          .join('')}
      </div>`
        : ''
    }
  `;

  document.getElementById('regen-digest-btn').addEventListener('click', handleRegenerateDigest);

  document.getElementById('save-case-btn').addEventListener('click', () => {
    const list = Array.isArray(app.userState.savedCases) ? [...app.userState.savedCases] : [];
    if (!list.some((x) => x.title === c.title)) {
      list.unshift({ ...c, savedAt: new Date().toISOString().slice(0, 10) });
      app.userState.savedCases = list;
      scheduleSave(true);
      renderCurrentView();
      showToast('Saved scenario to your Exec-Ed Case Bank.');
    }
  });

  document.getElementById('explain-case-btn').addEventListener('click', () => {
    openExplainDrawer(
      `Critique and deepen this executive education handoff case for Texas McCombs & Wharton: "${c.title}" — ${c.scenario}`,
      'Focus on realistic ERCOT/PJM technical accuracy and Objective 3 cognitive flexibility coding.'
    );
  });

  container.querySelectorAll('[data-remove-case]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.removeCase);
      app.userState.savedCases = (app.userState.savedCases || []).filter((_, i) => i !== idx);
      scheduleSave(true);
      renderCurrentView();
    });
  });
}

function renderGrantWorkbench(container) {
  const activeLink = HANDOFF_LINKS.find((h) => h.id === app.selectedHandoffId) || HANDOFF_LINKS[0];

  container.innerHTML = `
    <div class="page-header">
      <div>
        <div class="eyebrow">5-Year Research Grant Architecture</div>
        <h1 class="page-title">Grant Objectives &amp; Inter-Organizational Handoff Map</h1>
        <p class="page-lead">
          Core question: <em>As AI enters the handoffs between grid organizations, how does it change what crosses those handoffs and how the people there handle it?</em>
        </p>
      </div>
    </div>

    <!-- Theoretical Model Flow -->
    <div class="section-heading" style="margin-top:0"><h2>Theoretical Model</h2></div>
    <div class="model-flow">
      ${THEORETICAL_MODEL.map(
        (s) => `
        <div class="model-step">
          <div class="model-step-num">STAGE 0${s.step}</div>
          <h4>${esc(s.label)}</h4>
          <div class="model-role">${esc(s.role)}</div>
          <p style="margin:0;font-size:13px;color:var(--ink-secondary)">${esc(s.detail)}</p>
        </div>`
      ).join('')}
    </div>

    <!-- Interactive ERCOT vs PJM Handoff Explorer -->
    <div class="section-heading"><h2>Interactive Grid Handoff Explorer</h2></div>
    <div class="handoff-tabs">
      ${HANDOFF_LINKS.map(
        (h) => `<button class="handoff-tab ${h.id === activeLink.id ? 'active' : ''}" data-handoff="${esc(h.id)}">${esc(h.shortTitle)}</button>`
      ).join('')}
    </div>
    <div class="card stack-md">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px">
        <div>
          <div class="eyebrow">Inter-Organizational Interface</div>
          <h3 style="font-size:24px">${esc(activeLink.title)}</h3>
          <div style="font-size:13.5px;color:var(--ink-secondary);margin-top:3px"><strong>Who sits here:</strong> ${esc(activeLink.actors)}</div>
        </div>
        <span class="tag tag-amber">Boundary Type: ${esc(activeLink.boundaryType)}</span>
      </div>

      <div class="grid-2">
        <div class="stat-box">
          <div class="stat-label" style="margin-bottom:4px">WHAT CROSSES THE HANDOFF</div>
          <div style="font-size:13.5px">${esc(activeLink.whatCrosses)}</div>
        </div>
        <div class="stat-box">
          <div class="stat-label" style="margin-bottom:4px">FORMAL VS. PRACTICAL AUTHORITY</div>
          <div style="font-size:13.5px">${esc(activeLink.authority)}</div>
        </div>
      </div>

      <div class="comparison-grid">
        <div class="compare-box compare-ercot">
          <h4>ERCOT (Texas) Specifics</h4>
          <p style="margin:0;font-size:13.5px">${esc(activeLink.ercotNote)}</p>
        </div>
        <div class="compare-box compare-pjm">
          <h4>PJM (Pennsylvania / Multi-State) Specifics</h4>
          <p style="margin:0;font-size:13.5px">${esc(activeLink.pjmNote)}</p>
        </div>
      </div>

      <div class="why-box"><strong>AI Handoff Risk Hypothesis:</strong> ${esc(activeLink.aiRisk)}</div>
    </div>

    <!-- Transfer / Translate / Transform Matrix -->
    <div class="section-heading"><h2>Knowledge Across Boundaries (Carlile Framework)</h2></div>
    <div class="card" style="padding:0;overflow-x:auto">
      <table class="data-table">
        <thead>
          <tr>
            <th>Boundary Process</th>
            <th>Condition</th>
            <th>Expected AI Strength</th>
            <th>Power Grid Examples</th>
            <th>Failure Mode at Handoff</th>
          </tr>
        </thead>
        <tbody>
          ${BOUNDARY_MATRIX.map(
            (b) => `
            <tr>
              <td><strong>${esc(b.type)}</strong></td>
              <td>${esc(b.condition)}</td>
              <td><span class="tag ${b.aiStrengthLevel === 'high' ? 'tag-sage' : b.aiStrengthLevel === 'medium' ? 'tag-amber' : 'tag-terracotta'}">${esc(b.aiStrength)}</span></td>
              <td>${esc(b.gridExamples)}</td>
              <td>${esc(b.failureMode)}</td>
            </tr>`
          ).join('')}
        </tbody>
      </table>
    </div>

    <!-- 5 Cognitive Flexibility Moves -->
    <div class="section-heading"><h2>Cognitive Flexibility Coding Dimensions (5 Moves)</h2></div>
    <div class="grid-3">
      ${COGNITIVE_FLEXIBILITY_MOVES.map(
        (cf) => `
        <div class="card stack-sm">
          <h4 style="font-size:19px;color:var(--wharton)">${esc(cf.name)}</h4>
          <p style="margin:0;font-size:13.5px">${esc(cf.definition)}</p>
          <p style="margin:0;font-size:12.5px;color:var(--ink-secondary)"><strong>Grid cue:</strong> ${esc(cf.gridExample)}</p>
        </div>`
      ).join('')}
    </div>

    <!-- Objectives 1-3 Tracker with Editable Notes -->
    <div class="section-heading"><h2>Research Grant Objectives &amp; Working Notes</h2></div>
    <div class="stack-md">
      ${GRANT_OBJECTIVES.map(
        (o) => `
        <div class="card stack-sm">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
            <div>
              <span class="eyebrow" style="margin:0">${esc(o.number)} · ${esc(o.timeframe)}</span>
              <h3 style="font-size:22px">${esc(o.title)}</h3>
            </div>
          </div>
          <p style="margin:0;font-size:14.5px">${esc(o.description)}</p>
          <ul style="margin:4px 0;padding-left:20px;font-size:13.5px;color:var(--ink-secondary)">
            ${o.deliverables.map((del) => `<li>${esc(del)}</li>`).join('')}
          </ul>
          <textarea class="notes-box" style="min-height:80px" data-grant-note="${esc(o.id)}" placeholder="Add empirical data leads, co-author notes, funder alignment, or pilot ideas for ${esc(o.number)}…">${esc(app.userState.grantNotes?.[o.id] || '')}</textarea>
        </div>`
      ).join('')}
    </div>

    <!-- Obj 3 Experimental Variation Matrix -->
    <div class="section-heading"><h2>Objective 3 · Experimental Variation Design Matrix</h2></div>
    <div class="card" style="padding:0;overflow-x:auto">
      <table class="data-table">
        <thead>
          <tr>
            <th>Variation Dimension</th>
            <th>Condition A</th>
            <th>Condition B</th>
            <th>Theoretical Mechanism to Test</th>
          </tr>
        </thead>
        <tbody>
          ${OBJ3_VARIATIONS.map(
            (v) => `
            <tr>
              <td><strong>${esc(v.dimension)}</strong></td>
              <td>${esc(v.conditionA)}</td>
              <td>${esc(v.conditionB)}</td>
              <td>${esc(v.hypothesis)}</td>
            </tr>`
          ).join('')}
        </tbody>
      </table>
    </div>
  `;

  container.querySelectorAll('[data-handoff]').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.selectedHandoffId = btn.dataset.handoff;
      renderCurrentView();
    });
  });

  container.querySelectorAll('[data-grant-note]').forEach((ta) => {
    ta.addEventListener('input', () => {
      app.userState.grantNotes[ta.dataset.grantNote] = ta.value;
      scheduleSave();
    });
  });
}

function renderGlossary(container) {
  const entries = allGlossaryEntries();
  const categories = ['All', 'Grid Roles', 'ERCOT & Texas', 'PJM & Federal', 'NERC & Standards', 'Control Room Ops', 'AI & Large Loads', 'Governance & Rates'];
  const q = app.glossaryQuery.trim().toLowerCase();

  const filtered = entries.filter((e) => {
    if (app.glossaryCategory !== 'All' && e.category !== app.glossaryCategory) return false;
    if (!q) return true;
    return (
      e.term.toLowerCase().includes(q) ||
      (e.fullName || '').toLowerCase().includes(q) ||
      (e.definition || '').toLowerCase().includes(q)
    );
  });

  container.innerHTML = `
    <div class="page-header">
      <div>
        <div class="eyebrow">Living Vocabulary · ${entries.length} Terms</div>
        <h1 class="page-title">Running Power-Grid &amp; Governance Glossary</h1>
        <p class="page-lead">
          Plain-English definitions of every acronym, NERC standard, control-room tool, and rate-case term—expandable as new vocabulary arises in meetings or reports.
        </p>
      </div>
      <button class="btn btn-primary" id="add-glossary-btn">+ Add Term</button>
    </div>

    <div class="filter-bar">
      <input type="search" id="glossary-search" class="search-input" value="${esc(app.glossaryQuery)}" placeholder="Search acronyms, NERC standards, utilities, terms…" />
    </div>

    <div class="filter-bar">
      ${categories
        .map(
          (cat) => `<button class="filter-pill ${app.glossaryCategory === cat ? 'active' : ''}" data-gcat="${esc(cat)}">${esc(cat)}</button>`
        )
        .join('')}
    </div>

    <div class="grid-2">
      ${filtered
        .map(
          (g) => `
        <article class="card glossary-card">
          <div class="glossary-term-row">
            <span class="glossary-term">${esc(g.term)}</span>
            <span class="tag">${esc(g.category)}</span>
          </div>
          <div class="glossary-full">${esc(g.fullName)}</div>
          <p style="margin:2px 0 6px;font-size:13.5px;color:var(--ink-secondary)">${esc(g.definition)}</p>
          <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center">
            ${g.addedAt ? `<span style="font-size:11.5px;color:var(--ink-muted)">Added ${esc(g.addedAt)}</span>` : '<span></span>'}
            <button class="mini-chip" data-deep-explain="${esc(g.term)}">✦ Explain Deeper</button>
          </div>
        </article>`
        )
        .join('')}
    </div>
  `;

  document.getElementById('add-glossary-btn').addEventListener('click', openAddGlossaryModal);

  const searchInput = document.getElementById('glossary-search');
  searchInput.addEventListener('input', (e) => {
    app.glossaryQuery = e.target.value;
    renderCurrentView();
    // Preserve focus and cursor position
    const nextInput = document.getElementById('glossary-search');
    if (nextInput) {
      nextInput.focus();
      nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
    }
  });

  container.querySelectorAll('[data-gcat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.glossaryCategory = btn.dataset.gcat;
      renderCurrentView();
    });
  });

  container.querySelectorAll('[data-deep-explain]').forEach((btn) => {
    btn.addEventListener('click', () => openExplainDrawer(btn.dataset.deepExplain, 'Explain deeper from Running Glossary'));
  });
}

// ---------------------------------------------------------------------------
// Router & Shell Wiring
// ---------------------------------------------------------------------------

const VIEW_TITLES = {
  home: 'Briefing Home',
  curriculum: 'Learning Curriculum',
  news: 'News & Signals',
  digest: 'Weekly Digest & Exec-Ed Cases',
  grant: 'Grant & Handoff Map',
  glossary: 'Running Glossary',
};

function navigate(view, moduleId = null) {
  app.view = view;
  app.selectedModuleId = view === 'curriculum' ? moduleId : null;

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });
  document.getElementById('topbar-title').textContent = VIEW_TITLES[view] || 'Grid Handoffs';
  document.getElementById('sidebar').classList.remove('open');

  renderCurrentView();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderCurrentView() {
  const container = document.getElementById('view-container');
  switch (app.view) {
    case 'curriculum':
      renderCurriculum(container);
      break;
    case 'news':
      renderNews(container);
      break;
    case 'digest':
      renderDigest(container);
      break;
    case 'grant':
      renderGrantWorkbench(container);
      break;
    case 'glossary':
      renderGlossary(container);
      break;
    default:
      renderHome(container);
  }
}

function initShell() {
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.view));
  });

  document.getElementById('mobile-menu-btn').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });

  document.getElementById('open-explain-btn').addEventListener('click', () => openExplainDrawer());
  document.getElementById('close-explain-btn').addEventListener('click', closeExplainDrawer);
  document.getElementById('explain-backdrop').addEventListener('click', closeExplainDrawer);

  document.getElementById('explain-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('explain-input');
    const q = input.value.trim();
    if (q) runExplain(q, input.dataset.context || '');
  });

  document.querySelectorAll('[data-explain]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById('explain-input').value = btn.dataset.explain;
      runExplain(btn.dataset.explain);
    });
  });

  document.getElementById('open-settings-btn').addEventListener('click', () => openSettingsModal());
  document.getElementById('sync-status-btn').addEventListener('click', () => openSettingsModal());
  document.getElementById('close-modal-btn').addEventListener('click', closeModal);
  document.getElementById('modal-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') closeModal();
  });

  document.getElementById('auth-gate-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('auth-gate-input');
    const btn = document.getElementById('auth-gate-submit');
    const errEl = document.getElementById('auth-gate-error');
    const candidate = input.value.trim();
    if (!candidate) return;

    btn.disabled = true;
    btn.textContent = 'Verifying…';
    errEl.classList.add('hidden');

    try {
      const res = await fetch('/api/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Hub-Passcode': candidate },
        body: JSON.stringify({ action: 'verify_passcode' }),
      });
      if (res.ok) {
        app.passcode = candidate;
        localStorage.setItem(PASSCODE_STORAGE_KEY, candidate);
        await bootstrapData();
        showToast('Workspace unlocked — full edit & cloud sync active.');
      } else {
        errEl.textContent = 'Incorrect passcode. Please try again.';
        errEl.classList.remove('hidden');
        input.focus();
        input.select();
      }
    } catch {
      errEl.textContent = 'Could not reach server to verify passcode.';
      errEl.classList.remove('hidden');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Unlock Workspace →';
    }
  });

  // Keyboard shortcut: Cmd/Ctrl + K opens "Explain This", Esc closes overlays
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openExplainDrawer();
    } else if (e.key === 'Escape') {
      closeExplainDrawer();
      closeModal();
    }
  });
}

initShell();
bootstrapData();
