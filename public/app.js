// NIJMR / NexorPub — Complete Single Page Application
// Workspaces: (1) Public & Author Portal, (2) Reviewer Management System (RMS), (3) Editorial Admin Portal

const state = {
  db: null,
  route: 'home',
  params: {},
  searchModalOpen: false,
  citePaperId: null,
  draftSubmission: {
    journal: 'NIJMR',
    area: 'Computer science',
    articleType: 'Research article',
    title: '',
    abstract: '',
    keywords: '',
    authorName: '',
    academicRole: 'Assistant Professor',
    affiliation: '',
    authorEmail: '',
    coAuthors: [],
    address: '',
    city: '',
    state: '',
    country: 'India',
    postalCode: '',
    fileName: ''
  },
  lastSubmitted: null,
  trackedManuscriptId: 'NP-2648',
  payPaperId: 'NP-2640',
  payRegion: 'India',
  certPaperId: 'NP-2614',
  rmsReviewer: 'Anya Rao',
  rmsManuscriptId: 'NP-2648',
  adminManuscriptId: 'NP-2648',
  adminInboxFilter: 'All',
  adminJournalFilter: 'All',
  adminSearch: '',
  exploreQuery: '',
  exploreAreas: [],
  exploreJournal: 'All',
  exploreYears: [],
  exploreSort: 'newest',
  explorePage: 1,
  archiveYear: 'All',
  selectedArticleId: 'art-101'
};

// ---------- Helpers ----------
function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function toast(msg) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast-item';
  el.textContent = msg;
  root.appendChild(el);
  setTimeout(() => el.remove(), 3400);
}

async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

async function refreshDb() {
  state.db = await api('/api/bootstrap');
}

function navigate(hashRoute) {
  window.location.hash = hashRoute.startsWith('#') ? hashRoute : `#${hashRoute}`;
}

function parseHash() {
  const raw = window.location.hash.replace(/^#/, '') || 'home';
  const [pathPart, queryPart] = raw.split('?');
  const route = pathPart || 'home';
  const params = {};
  if (queryPart) {
    new URLSearchParams(queryPart).forEach((v, k) => { params[k] = v; });
  }
  state.route = route;
  state.params = params;
  if (params.q !== undefined) state.exploreQuery = params.q;
  if (params.area) state.exploreAreas = [params.area];
  if (params.journal) state.exploreJournal = params.journal;
  if (params.page) state.explorePage = Math.max(1, parseInt(params.page, 10) || 1);
  if (params.id) {
    if (route === 'article') state.selectedArticleId = params.id;
    if (route === 'track' || route === 'revision') state.trackedManuscriptId = params.id;
    if (['screen', 'assign', 'decision', 'publish'].includes(route)) state.adminManuscriptId = params.id;
  }
}

function journalThumbColor(journalName) {
  const map = {
    'Computing Frontiers': 'linear-gradient(155deg, #214531, #13281C)',
    'Earth & Climate': 'linear-gradient(155deg, #2A4D3E, #183026)',
    'Molecular Systems': 'linear-gradient(155deg, #5A1A22, #380D12)',
    'Applied Physics': 'linear-gradient(155deg, #433222, #261C12)',
    'NIJMR': 'linear-gradient(155deg, #4A151B, #2D0A0E)'
  };
  return map[journalName] || map['NIJMR'];
}

function isSaved(paperId) {
  return (state.db?.savedPaperIds || []).includes(paperId);
}

async function toggleSavePaper(paperId) {
  try {
    const res = await api('/api/saved/toggle', {
      method: 'POST',
      body: JSON.stringify({ paperId })
    });
    state.db.savedPaperIds = res.savedPaperIds;
    toast(res.saved ? 'Paper saved to your reading list.' : 'Removed from saved papers.');
    render();
  } catch (err) {
    toast(err.message);
  }
}

function updateDocumentTitle(route) {
  const titles = {
    home: 'Journal home • NIJMR',
    explore: 'Explore papers • NIJMR',
    article: 'Paper reader • NIJMR',
    current: 'Current issue • NIJMR',
    archive: 'Issue archive • NIJMR',
    journals: 'Journal directory • NIJMR',
    call: 'Call for papers • NIJMR',
    submit: 'Paper details • NIJMR',
    authors: 'Authors & files • NIJMR',
    confirm: 'Review submission • NIJMR',
    sent: 'Submission received • NIJMR',
    mine: 'Author dashboard • NIJMR',
    lookup: 'Track paper • NIJMR',
    track: 'Submission timeline • NIJMR',
    revision: 'Submit revision • NIJMR',
    payOnline: 'Pay fees online • NIJMR',
    payment: 'Publication fee • NIJMR',
    forms: 'Author documents • NIJMR',
    certs: 'Find certificates • NIJMR',
    certificate: 'Publication records • NIJMR',
    saved: 'Reading list • NIJMR',
    messages: 'Messages • NIJMR',
    board: 'Editorial board • NIJMR',
    join: 'Join as a reviewer • NIJMR',
    roles: 'Reviewer roles & benefits • NIJMR',
    rms: 'Reviewer login • NIJMR',
    reviewDesk: 'Reviewer workspace • NIJMR',
    reviewForm: 'Review manuscript • NIJMR',
    admin: 'Editorial overview • NexorPub',
    inbox: 'Submissions • NexorPub',
    screen: 'Manuscript record • NexorPub',
    assign: 'Assign reviewers • NexorPub',
    decision: 'Editorial decision • NexorPub',
    publish: 'Publish article • NexorPub',
    reviewers: 'Reviewer directory • NexorPub',
    catalog: 'Journal management • NexorPub'
  };
  document.title = titles[route] || 'NIJMR • Nexoresha International Journal';
}

// ---------- SVG Icons ----------
const ICONS = {
  crest: `<svg viewBox="0 0 40 40" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.6">
    <circle cx="20" cy="14" r="7.5" stroke="#C9A254"/>
    <ellipse cx="20" cy="14" rx="3.5" ry="7.5" stroke="#C9A254"/>
    <line x1="12.5" y1="14" x2="27.5" y2="14" stroke="#C9A254"/>
    <path d="M6 20 C11 19, 16 21, 20 25 C24 21, 29 19, 34 20 L34 32 C29 31, 24 33, 20 35 C16 33, 11 31, 6 32 Z" stroke="#C9A254" fill="rgba(201,162,84,0.12)"/>
    <line x1="20" y1="25" x2="20" y2="35" stroke="#C9A254"/>
  </svg>`,
  chevron: `<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 4.5L6 7.5L9 4.5"/></svg>`,
  search: `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="7" cy="7" r="4.8"/><path d="M11 11L14.2 14.2"/></svg>`,
  bookmark: `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3.5 2.5h9v11.5L8 11l-4.5 3V2.5z"/></svg>`,
  user: `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="5.2" r="2.7"/><path d="M3 13.5c.8-2.6 2.8-3.8 5-3.8s4.2 1.2 5 3.8"/></svg>`,
  calendar: `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="3" width="12" height="11" rx="2"/><path d="M5 1.5v3M11 1.5v3M2 6.5h12"/></svg>`,
  mail: `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="3.5" width="12" height="9" rx="1.5"/><path d="M2.5 4.2L8 8.5l5.5-4.3"/></svg>`
};

// ---------- Global Chrome: Utility Bar & Floating Pill Header ----------
function renderPublicChrome(innerHtml) {
  const r = state.route;
  const savedCount = (state.db?.savedPaperIds || []).length;
  const msgCount = (state.db?.messages || []).length;

  return `
    <div class="header-wrap" style="padding-top:14px;">
      <header class="main-navbar">
        <a href="#home" class="brand-group" title="Nexoresha International Journal of Multidisciplinary Research">
          <div class="brand-crest">${ICONS.crest}</div>
          <div class="brand-acronym">NIJMR</div>
        </a>

        <nav class="nav-pill-track" aria-label="Main navigation">
          <div class="nav-item">
            <a href="#home" class="nav-link-btn ${r === 'home' ? 'active' : ''}">Home</a>
          </div>

          <div class="nav-item">
            <button class="nav-link-btn ${['about','ugc','indexing','areas','award','startJournal','books','peer','blogs'].includes(r) ? 'active' : ''}">
              The Journal ${ICONS.chevron}
            </button>
            <div class="nav-dropdown">
              <a class="dropdown-link" href="#about">About NIJMR</a>
              <a class="dropdown-link" href="#ugc">UGC CARE approval</a>
              <a class="dropdown-link" href="#indexing">Approvals, licences &amp; indexing</a>
              <a class="dropdown-link" href="#areas">Research areas</a>
              <a class="dropdown-link" href="#award">Best research paper award</a>
              <a class="dropdown-link" href="#startJournal">How to start a new journal</a>
              <a class="dropdown-link" href="#books">Publish a book, dissertation or thesis</a>
              <a class="dropdown-link" href="#peer">Transparent peer review</a>
              <a class="dropdown-link" href="#blogs">Blogs</a>
            </div>
          </div>

          <div class="nav-item">
            <button class="nav-link-btn ${['board','join','roles','rms','reviewDesk','reviewForm'].includes(r) ? 'active' : ''}">
              Editorial Board ${ICONS.chevron}
            </button>
            <div class="nav-dropdown">
              <a class="dropdown-link" href="#board">Editorial board members</a>
              <a class="dropdown-link" href="#join">Join as a reviewer</a>
              <a class="dropdown-link" href="#roles">Reviewer roles &amp; benefits</a>
              <a class="dropdown-link" href="#rms">Log in to RMS</a>
            </div>
          </div>

          <div class="nav-item">
            <button class="nav-link-btn ${['submit','guide','downloads','policies','doi','fees','india','international','payOnline','printFees','fast'].includes(r) ? 'active' : ''}">
              For Authors ${ICONS.chevron}
            </button>
            <div class="nav-dropdown mega">
              <div>
                <div class="dropdown-heading">Manuscript</div>
                <a class="dropdown-link" href="#submit">Submit paper online</a>
                <a class="dropdown-link" href="#guide">Publication guidelines</a>
                <a class="dropdown-link" href="#downloads">Download forms &amp; templates</a>
                <a class="dropdown-link" href="#lookup">Track your paper status</a>
                <a class="dropdown-link" href="#policies">Journal policies</a>
                <a class="dropdown-link" href="#doi">Digital object identifier (DOI)</a>
              </div>
              <div>
                <div class="dropdown-heading">Fees &amp; Services</div>
                <a class="dropdown-link" href="#fees">Publication charges</a>
                <a class="dropdown-link" href="#india">Charges for Indian authors</a>
                <a class="dropdown-link" href="#international">Payment for international authors</a>
                <a class="dropdown-link" href="#payOnline">Pay fees online</a>
                <a class="dropdown-link" href="#printFees">Print copies &amp; DOI charges</a>
                <a class="dropdown-link" href="#fast">Fast publication</a>
              </div>
            </div>
          </div>

          <div class="nav-item"><a href="#explore" class="nav-link-btn ${r === 'explore' ? 'active' : ''}">Explore Papers</a></div>
          <div class="nav-item"><a href="#current" class="nav-link-btn ${r === 'current' ? 'active' : ''}">Current Issue</a></div>
          <div class="nav-item"><a href="#journals" class="nav-link-btn ${r === 'journals' ? 'active' : ''}">Journals</a></div>

          <div class="nav-item">
            <button class="nav-link-btn ${['contact','help','sitemap'].includes(r) ? 'active' : ''}">
              Contact ${ICONS.chevron}
            </button>
            <div class="nav-dropdown">
              <a class="dropdown-link" href="#contact">Contact us</a>
              <a class="dropdown-link" href="#help">FAQ</a>
              <a class="dropdown-link" href="#sitemap">Site map</a>
            </div>
          </div>
        </nav>

        <div class="header-ctas">
          <a href="#submit" class="btn-header-submit">Submit Manuscript ↗</a>
          <div class="nav-item">
            <button class="btn-header-ghost" type="button">Author Portal ${ICONS.user}</button>
            <div class="nav-dropdown" style="left:auto;right:0;min-width:220px;">
              <div class="dropdown-heading">Quick Workspace</div>
              <a class="dropdown-link" href="#mine">My Papers &amp; Dashboard</a>
              <a class="dropdown-link" href="#lookup">Track Submission</a>
              <a class="dropdown-link" href="#call">Call for Papers</a>
              <a class="dropdown-link" href="#saved">Saved Papers (${savedCount})</a>
              <a class="dropdown-link" href="#messages">Messages (${msgCount})</a>
              <a class="dropdown-link" href="#certs">Certificates</a>
            </div>
          </div>
          <button onclick="openSearchModal()" class="btn-header-ghost">${ICONS.search} ⌘K</button>
        </div>

        <div class="mobile-header-actions">
          <button class="mobile-icon-btn" type="button" aria-label="Search papers" onclick="openSearchModal()">${ICONS.search}</button>
          <button class="mobile-menu-btn" type="button" aria-label="Open navigation menu" onclick="navigate('menu')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="15" y2="17"/></svg>
            <span>Menu</span>
          </button>
        </div>
      </header>
    </div>

    <main class="fade-in-view">${innerHtml}</main>

    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="brand-group" style="padding-left:0;">
              <div class="brand-crest">${ICONS.crest}</div>
              <div class="brand-acronym" style="font-size:20px;">NIJMR</div>
            </div>
            <p class="footer-mission">
              Nexoresha International Journal of Multidisciplinary Research — a peer-reviewed, open-access scholarly journal publishing original research monthly across science, technology, and humanities.
            </p>
            <div class="footer-meta-pills">
              <span class="footer-meta-pill">ISSN: 2583-3480</span>
              <span class="footer-meta-pill">CC BY 4.0</span>
              <span class="footer-meta-pill">DOI Ready</span>
            </div>
          </div>

          <div>
            <h4 class="footer-col-title">The Journal</h4>
            <div class="footer-col-links">
              <a href="#about">About NIJMR</a>
              <a href="#board">Editorial Board</a>
              <a href="#current">Current Issue</a>
              <a href="#archive">Issue Archive</a>
              <a href="#areas">Research Areas</a>
              <a href="#policies">Ethics &amp; Policies</a>
            </div>
          </div>

          <div>
            <h4 class="footer-col-title">For Authors &amp; Reviewers</h4>
            <div class="footer-col-links">
              <a href="#submit">Submit Manuscript</a>
              <a href="#guide">Author Guidelines</a>
              <a href="#downloads">Templates &amp; Forms</a>
              <a href="#fees">Publication Charges</a>
              <a href="#lookup">Track Submission</a>
              <a href="#join">Join as Reviewer</a>
            </div>
          </div>

          <div>
            <h4 class="footer-col-title">Publisher &amp; Support</h4>
            <div class="footer-col-links">
              <a href="#contact">Editorial Office</a>
              <a href="#certs">Certificates &amp; Letters</a>
              <a href="#help">Help &amp; FAQ</a>
              <a href="#sitemap">Site Map</a>
              <a href="#rms">Reviewer Login (RMS)</a>
              <a href="#admin" style="color:#E8C77B;font-weight:600;margin-top:4px;">Editorial Admin Portal ↗</a>
            </div>
          </div>
        </div>

        <div class="footer-bottom">
          <span>&copy; 2026 Nexoresha International Journal of Multidisciplinary Research (NIJMR). All published articles licensed under CC BY 4.0.</span>
          <span>ISSN: 2583-3480 &bull; Double-Blind Peer Reviewed &bull; Monthly Open Access</span>
        </div>
      </div>
    </footer>
    ${state.searchModalOpen ? renderSearchModal() : ''}
  `;
}

// ---------- Search Modal (⌘K) ----------
function openSearchModal() {
  state.searchModalOpen = true;
  render();
  setTimeout(() => document.getElementById('modal-search-input')?.focus(), 40);
}

function closeSearchModal() {
  state.searchModalOpen = false;
  render();
}

function renderSearchModal() {
  return `
    <div class="modal-backdrop" onclick="if(event.target===this) closeSearchModal()">
      <div class="modal-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <strong style="font-family:var(--font-serif);font-size:20px;color:var(--bg-burgundy);">Search Research &amp; Papers</strong>
          <button onclick="closeSearchModal()" class="ag-pill-btn">Esc</button>
        </div>
        <form onsubmit="event.preventDefault(); const q=document.getElementById('modal-search-input').value; closeSearchModal(); navigate('explore?q=' + encodeURIComponent(q));">
          <div style="display:flex;gap:8px;">
            <input id="modal-search-input" class="input-control" placeholder="Search by title, author, keyword, or DOI..." value="${esc(state.exploreQuery)}" />
            <button type="submit" class="btn-primary-burgundy" style="padding:10px 20px;">Search</button>
          </div>
        </form>
        <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;">
          <span style="font-size:12px;color:var(--ink-soft);">Quick topics:</span>
          <button class="ag-pill-btn" onclick="closeSearchModal(); navigate('explore?q=Graph')">Graph neural networks</button>
          <button class="ag-pill-btn" onclick="closeSearchModal(); navigate('explore?q=coastal')">Coastal forests</button>
          <button class="ag-pill-btn" onclick="closeSearchModal(); navigate('lookup')">Track by Paper ID</button>
        </div>
      </div>
    </div>
  `;
}

// ---------- HOME PAGE (Exact Visual Match to Reference Image) ----------
function renderHome() {
  const papers = state.db.papers.slice(0, 3);
  return `
    <section class="hero-section">
      <svg class="hero-frame-corner left" viewBox="0 0 80 80" fill="none" stroke="#B68D40" stroke-width="1">
        <path d="M2 78 V14 L14 2 H78"/>
        <path d="M12 78 V22 L22 12 H78" opacity="0.5"/>
      </svg>
      <svg class="hero-frame-corner right" viewBox="0 0 80 80" fill="none" stroke="#B68D40" stroke-width="1">
        <path d="M2 78 V14 L14 2 H78"/>
        <path d="M12 78 V22 L22 12 H78" opacity="0.5"/>
      </svg>
      <svg class="hero-constellation" viewBox="0 0 1440 580" preserveAspectRatio="none" fill="none" stroke="#C7B28E" stroke-width="0.9">
        <circle class="constellation-node" cx="90" cy="430" r="3" fill="#C7B28E"/><circle class="constellation-node" cx="170" cy="480" r="2.5" fill="#C7B28E"/><circle class="constellation-node" cx="40" cy="520" r="2.5" fill="#C7B28E"/>
        <line x1="90" y1="430" x2="170" y2="480"/><line x1="90" y1="430" x2="40" y2="520"/><line x1="170" y1="480" x2="40" y2="520"/>
        <circle class="constellation-node" cx="1180" cy="95" r="3" fill="#C7B28E"/><circle class="constellation-node" cx="1290" cy="60" r="2.5" fill="#C7B28E"/><circle class="constellation-node" cx="1370" cy="145" r="3" fill="#C7B28E"/><circle class="constellation-node" cx="1240" cy="185" r="2.5" fill="#C7B28E"/>
        <line x1="1180" y1="95" x2="1290" y2="60"/><line x1="1290" y1="60" x2="1370" y2="145"/><line x1="1370" y1="145" x2="1240" y2="185"/><line x1="1180" y1="95" x2="1240" y2="185"/>
      </svg>

      <div class="container hero-grid">
        <!-- Left Hero Content -->
        <div>
          <div class="cfp-pill stagger-fade stagger-1">
            <span><b class="star-gold">✦</b> CALL FOR PAPERS &bull; JANUARY 2027</span>
            <span class="cfp-status"><span class="cfp-dot"></span> SUBMISSIONS OPEN</span>
          </div>
          <div class="hero-journal-eyebrow stagger-fade stagger-1" style="font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:var(--gold);margin:-10px 0 12px;">
            Nexoresha International Journal of Multidisciplinary Research &bull; <span style="white-space:nowrap;">ISSN: 2583-3480</span>
          </div>

          <h1 class="hero-title">
            <span class="reveal-line delay-1"><span>Publish your</span></span>
            <span class="reveal-line delay-2"><span>research <span class="hero-title-gold">with us.</span></span></span>
          </h1>

          <p class="hero-subtitle stagger-fade stagger-2">
            Submit your manuscript for rapid, double-blind peer review. Follow its progress online and publish in a globally recognized, open-access multidisciplinary journal.
          </p>

          <div class="hero-cta-row stagger-fade stagger-3">
            <a href="#submit" class="btn-primary-burgundy">Submit Manuscript ↗</a>
            <a href="#lookup" class="btn-secondary-ivory">Track Manuscript ↓</a>
            <div class="deadline-card">
              <div class="deadline-label">${ICONS.calendar} Submission Deadline:</div>
              <div class="deadline-date">December 20, 2026</div>
              <a href="#call" class="deadline-link">View Call ↗</a>
            </div>
          </div>

          <div class="metrics-strip stagger-fade stagger-4">
            <div class="metric-cell">
              <span class="star-gold">✦</span>
              <div>
                <div class="metric-value">Impact Factor:</div>
                <div class="metric-value">4.8</div>
              </div>
            </div>
            <div class="metric-cell">
              <span class="star-gold">✦</span>
              <div>
                <div class="metric-value">21 Days</div>
                <div class="metric-sub">Avg. Decision</div>
              </div>
            </div>
            <div class="metric-cell">
              <span class="star-gold">✦</span>
              <div>
                <div class="metric-value">Scopus &amp; Web of</div>
                <div class="metric-sub">Science Indexed</div>
              </div>
            </div>
            <div class="metric-cell">
              <span class="star-gold">✦</span>
              <div>
                <div class="metric-value">CC BY 4.0</div>
                <div class="metric-sub">Open Access</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Layered Editorial Showcase (All Objects + Multi-Layer 3D Parallax) -->
        <div class="hero-showcase" id="hero-showcase">
          <!-- True 6-Face 3D Hardcover NIJMR Book on Frosted Pedestal (Layer 1) -->
          <div class="book-stage parallax-layer cascade-card cascade-1" data-depth="22" onclick="navigate('current')" style="cursor:pointer;" title="View Current Issue Vol. 8 Issue 12">
            <div class="book-pedestal"></div>
            <div class="book-levitate-wrap">
              <div class="book-3d" id="book-3d">
                <div class="book-face book-cover-front">
                  <div class="book-glare"></div>
                  <div class="book-spine-line"></div>
                  <div style="text-align:center;">
                    <div class="book-title-gold">NIJMR</div>
                    <div class="book-issue-gold">Vol. 8 &bull; Issue 12 &bull; Dec 2026</div>
                  </div>
                  <div style="color:#E8C77B;transform:scale(1.35);">${ICONS.crest}</div>
                  <div style="text-align:center;font-size:8px;letter-spacing:0.06em;color:#DFC795;opacity:0.92;">
                    NEXORESHA INTERNATIONAL<br/>MULTIDISCIPLINARY RESEARCH
                  </div>
                  <div class="book-ribbon"></div>
                </div>
                <div class="book-face book-cover-back"></div>
                <div class="book-face book-spine-3d">
                  <span class="spine-text">NIJMR &bull; VOL. 8 &bull; ISSUE 12</span>
                </div>
                <div class="book-face book-pages-3d"></div>
                <div class="book-face book-top-3d"></div>
                <div class="book-face book-bottom-3d"></div>
              </div>
            </div>
          </div>

          <!-- Top-Right Forest Green Current Issue Card (Layer 2) -->
          <div class="current-issue-hero-card parallax-layer cascade-card cascade-2" data-depth="14">
            <div class="ci-eyebrow">CURRENT ISSUE &bull; DECEMBER 2026</div>
            <h2 class="ci-title">Vol. 8 &bull; Issue 12</h2>
            <div class="ci-meta">
              December 2026 Edition — 42 Research Articles<br/>
              Open Access &bull; Peer Reviewed &bull; Monthly
            </div>
            <a href="#current" class="btn-ci-explore">Explore Volume &amp; Articles ↗</a>
          </div>

          <!-- Bottom-Right Peer Review & Editorial Rigor Card (Layer 3) -->
          <div class="researchers-photo-card rigor-card parallax-layer cascade-card cascade-3" data-depth="8">
            <div>
              <div style="font-size:10px;font-weight:800;letter-spacing:0.1em;color:var(--gold);text-transform:uppercase;">Editorial Rigor &amp; Standards</div>
              <div style="font-family:var(--font-display);font-size:14.5px;font-weight:800;color:var(--ink);margin-top:4px;">Double-Blind Peer Review</div>
            </div>
            <div class="rigor-grid">
              <div class="rigor-item"><strong>21d</strong><span>Avg. First Decision</span></div>
              <div class="rigor-item"><strong>2+</strong><span>Expert Reviewers</span></div>
              <div class="rigor-item"><strong>100%</strong><span>Open Access</span></div>
              <div class="rigor-item"><strong>5</strong><span>Active Journals</span></div>
            </div>
          </div>

          <!-- Bottom-Left Overlapping Author Guide Card (Layer 4) -->
          <div class="author-guide-hero-card parallax-layer cascade-card cascade-4" data-depth="28">
            <div class="ag-eyebrow">FOR AUTHORS &bull; GUIDELINES</div>
            <h3 class="ag-title">Author Guide &amp; Submission Toolkit</h3>
            <p class="ag-desc">Manuscript templates, formatting guidelines, and publishing policies.</p>
            <div class="ag-pills">
              <a href="/api/download/template" class="ag-pill-btn">Manuscript Templates</a>
              <a href="#guide" class="ag-pill-btn">Author Guide →</a>
              <a href="#downloads" class="ag-pill-btn">Access Author Guide →</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- International Indexing & Ethics Trust Band -->
    <section class="indexing-band">
      <div class="container indexing-inner">
        <span class="indexing-label">Publishing Standards &amp; Governance</span>
        <div class="indexing-badges">
          <span class="indexing-badge"><b>✦</b> ISSN: 2583-3480</span>
          <span class="indexing-badge"><b>✦</b> CC BY 4.0 Open Access</span>
          <span class="indexing-badge"><b>✦</b> Double-Blind Peer Review</span>
          <span class="indexing-badge"><b>✦</b> Crossref / DOI Ready</span>
          <span class="indexing-badge"><b>✦</b> COPE-Aligned Ethics</span>
          <span class="indexing-badge"><b>✦</b> Monthly Publication</span>
        </div>
      </div>
    </section>

    <!-- Search & Discovery Bar -->
    <section class="discovery-strip">
      <div class="container discovery-inner">
        <a href="#explore" style="font-weight:800;color:var(--cobalt);font-size:14px;">Explore all papers →</a>
        <form class="discovery-form" onsubmit="event.preventDefault(); navigate('explore?q=' + encodeURIComponent(this.querySelector('input').value));">
          <input type="text" placeholder="Search by title, keyword or author" value="${esc(state.exploreQuery)}" />
          <button type="submit">Search</button>
        </form>
        <a href="#archive" style="font-weight:800;color:var(--ink);font-size:14px;">All issues →</a>
      </div>
    </section>

    <!-- 3-Column Quick Action Cards -->
    <section class="container">
      <div class="quick-cards-grid">
        <div class="quick-card burgundy" onclick="navigate('fees')">
          <div class="qc-num">01 / FOR AUTHORS</div>
          <div>
            <div class="qc-title">Publication fees</div>
            <div class="qc-sub">After acceptance &bull; Indian &amp; International schedule →</div>
          </div>
        </div>
        <div class="quick-card forest" onclick="window.location.href='/api/download/template'">
          <div class="qc-num">02 / DOWNLOADS</div>
          <div>
            <div class="qc-title">Paper template</div>
            <div class="qc-sub">Download Word file (NIJMR-Manuscript.docx) ↓</div>
          </div>
        </div>
        <div class="quick-card cream" onclick="navigate('certs')">
          <div class="qc-num" style="color:var(--cobalt);">03 / PUBLICATION</div>
          <div>
            <div class="qc-title">Certificates</div>
            <div class="qc-sub">Find your publication certificate &amp; confirmation letter →</div>
          </div>
        </div>
      </div>

      <!-- Main Content Split: Current Issue + Publication Process -->
      <div class="home-split-grid" style="margin-bottom:48px;">
        <div class="card-surface">
          <div class="section-header-row">
            <div>
              <div class="eyebrow">CURRENT ISSUE</div>
              <h2 class="section-title">December 2026 / Vol. 8 &bull; Issue 12</h2>
            </div>
            <a href="#current" class="ag-pill-btn">View current issue ↗</a>
          </div>
          <div>
            ${papers.map(renderPaperRow).join('')}
          </div>
        </div>

        <div class="card-surface workflow-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding-bottom:14px;margin-bottom:16px;border-bottom:1px solid var(--border-warm);">
            <div>
              <div class="eyebrow" style="margin-bottom:4px;">AUTHOR WORKFLOW</div>
              <h2 class="section-title" style="font-size:23px;margin:0;">Publication process</h2>
            </div>
            <span class="workflow-sla-pill">Avg. 21 Days</span>
          </div>
          <div class="workflow-timeline">
            ${[
              { n: 1, tag: 'Day 1', title: 'Submit your manuscript', desc: 'Choose a journal and upload your anonymized DOCX.', route: 'submit' },
              { n: 2, tag: 'Days 3–21', title: 'Follow peer review', desc: 'Track double-blind screening & decisions by Paper ID.', route: 'lookup' },
              { n: 3, tag: 'Post-Accept', title: 'Complete publication steps', desc: 'Pay APC after acceptance & submit signed forms.', route: 'payOnline' },
              { n: 4, tag: 'Within 48h', title: 'Get your certificate', desc: 'Download DOI confirmation letter & PDF certificates.', route: 'certs' }
            ].map((s, idx) => `
              <div class="workflow-step-item stagger-item" style="--i:${idx};" onclick="navigate('${s.route}')">
                <div class="workflow-node">${s.n}</div>
                <div class="workflow-step-body">
                  <div class="workflow-step-top">
                    <strong class="workflow-step-title">${s.title}</strong>
                    <span class="workflow-tag">${s.tag}</span>
                  </div>
                  <div class="workflow-step-desc">${s.desc}</div>
                </div>
                <span class="workflow-arrow">→</span>
              </div>
            `).join('')}
          </div>
          <div class="workflow-footer">
            <span style="font-size:12px;color:var(--ink-soft);">No fee required at submission</span>
            <a href="#submit" class="btn-primary-burgundy" style="padding:8px 16px;font-size:12.5px;">Start Submission ↗</a>
          </div>
        </div>
      </div>
    </section>
  `;
}

const JOURNAL_SYMBOLS = {
  'Computing Frontiers': `<svg viewBox="0 0 40 40" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
    <circle cx="10" cy="12" r="3"/><circle cx="30" cy="11" r="3"/><circle cx="20" cy="21" r="3.5"/><circle cx="11" cy="31" r="2.8"/><circle cx="29" cy="30" r="2.8"/>
    <line x1="12.5" y1="13.5" x2="17.5" y2="18.5"/><line x1="27.5" y1="13" x2="22.8" y2="18.2"/><line x1="17.5" y1="23.5" x2="13" y2="28.8"/><line x1="22.6" y1="23.2" x2="27.2" y2="28"/><line x1="13" y1="12" x2="27" y2="11" stroke-dasharray="2 2"/>
  </svg>`,
  'Earth & Climate': `<svg viewBox="0 0 40 40" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
    <circle cx="20" cy="19" r="11"/>
    <ellipse cx="20" cy="19" rx="5" ry="11"/>
    <line x1="9" y1="19" x2="31" y2="19"/>
    <path d="M10.5 14h19M10.5 24h19" opacity="0.7"/>
    <path d="M7 34c3-2 6-2 9 0s6 2 9 0 6-2 8 0"/>
  </svg>`,
  'Molecular Systems': `<svg viewBox="0 0 40 40" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">
    <polygon points="20,7 29,12.2 29,22.8 20,28 11,22.8 11,12.2"/>
    <circle cx="20" cy="17.5" r="4"/>
    <circle cx="20" cy="7" r="2" fill="currentColor"/><circle cx="29" cy="12.2" r="2" fill="currentColor"/><circle cx="29" cy="22.8" r="2" fill="currentColor"/>
    <line x1="20" y1="28" x2="20" y2="34"/><circle cx="20" cy="34.5" r="2"/>
  </svg>`,
  'Applied Physics': `<svg viewBox="0 0 40 40" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.5">
    <circle cx="20" cy="20" r="2.8" fill="currentColor"/>
    <ellipse cx="20" cy="20" rx="14" ry="5.5"/>
    <ellipse cx="20" cy="20" rx="14" ry="5.5" transform="rotate(60 20 20)"/>
    <ellipse cx="20" cy="20" rx="14" ry="5.5" transform="rotate(-60 20 20)"/>
  </svg>`,
  'NIJMR': `<svg viewBox="0 0 40 40" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.5">
    <circle cx="20" cy="14" r="7.5"/>
    <ellipse cx="20" cy="14" rx="3.4" ry="7.5"/>
    <line x1="12.5" y1="14" x2="27.5" y2="14"/>
    <path d="M6 20 C11 19, 16 21, 20 25 C24 21, 29 19, 34 20 L34 32 C29 31, 24 33, 20 35 C16 33, 11 31, 6 32 Z"/>
    <line x1="20" y1="25" x2="20" y2="35"/>
  </svg>`
};

function getJournalSymbol(name) {
  return JOURNAL_SYMBOLS[name] || JOURNAL_SYMBOLS['NIJMR'];
}

function renderPaperRow(p, idx = 0) {
  const saved = isSaved(p.id);
  return `
    <div class="paper-row stagger-item" style="--i:${idx};">
      <div class="paper-thumb" style="background:${journalThumbColor(p.journal)};">
        <div class="thumb-top">
          <span class="thumb-brand">NIJMR</span>
          <span class="thumb-dot">✦</span>
        </div>
        <div class="thumb-symbol">${getJournalSymbol(p.journal)}</div>
        <div class="thumb-rule"></div>
        <div class="thumb-journal">${esc(p.journal)}</div>
        <div class="thumb-vol">VOL. 8 &bull; ${esc(String(p.year || 2026))}</div>
      </div>
      <div style="flex:1;">
        <div class="paper-meta-line">
          <span class="badge-area">${esc(p.area)}</span>
          <span>${esc(p.displayDate)}</span>
          <span>&bull; ${p.reads.toLocaleString()} reads</span>
        </div>
        <a href="#article?id=${p.id}" class="paper-title-link">${esc(p.title)}</a>
        <div class="paper-authors">${esc(p.authors.join(', '))} &mdash; <em>${esc(p.journal)}</em></div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <button class="btn-bookmark ${saved ? 'saved' : ''}" onclick="toggleSavePaper('${p.id}')">
            ${ICONS.bookmark} ${saved ? 'Saved' : 'Save paper'}
          </button>
          <a href="#article?id=${p.id}" class="ag-pill-btn">Read abstract →</a>
        </div>
      </div>
    </div>
  `;
}

// ---------- EXPLORE PAPERS (#explore) ----------
function renderExplore() {
  const all = state.db.papers;
  const areas = ['Computer science', 'Earth science', 'Life sciences', 'Physics', 'Multidisciplinary'];
  const areaCounts = Object.fromEntries(areas.map((a) => [a, all.filter((p) => p.area === a).length]));

  let filtered = all.filter((p) => {
    const q = state.exploreQuery.trim().toLowerCase();
    if (q) {
      const hay = `${p.title} ${p.authors.join(' ')} ${p.keywords.join(' ')} ${p.doi} ${p.journal}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (state.exploreAreas.length && !state.exploreAreas.includes(p.area)) return false;
    if (state.exploreJournal !== 'All' && p.journal !== state.exploreJournal) return false;
    if (state.exploreYears.length && !state.exploreYears.includes(String(p.year))) return false;
    return true;
  });

  if (state.exploreSort === 'newest') filtered.sort((a, b) => b.publishedDate.localeCompare(a.publishedDate));
  if (state.exploreSort === 'oldest') filtered.sort((a, b) => a.publishedDate.localeCompare(b.publishedDate));
  if (state.exploreSort === 'reads') filtered.sort((a, b) => b.reads - a.reads);
  if (state.exploreSort === 'title') filtered.sort((a, b) => a.title.localeCompare(b.title));

  const perPage = 6;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const page = Math.min(state.explorePage, totalPages);
  const slice = filtered.slice((page - 1) * perPage, page * perPage);

  return `
    <div class="container page-section">
      <div class="section-header-row">
        <div>
          <div class="eyebrow">OPEN ACCESS REPOSITORY</div>
          <h1 class="section-title">Explore papers</h1>
        </div>
        <div style="display:flex;gap:10px;align-items:center;">
          <a href="#saved" class="ag-pill-btn">Saved papers (${state.db.savedPaperIds.length})</a>
          <button class="ag-pill-btn" onclick="state.exploreQuery='';state.exploreAreas=[];state.exploreJournal='All';state.exploreYears=[];state.explorePage=1;render();">Reset filters</button>
        </div>
      </div>

      <div class="card-surface" style="margin-bottom:24px;padding:16px;">
        <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;">
          <input class="input-control" style="flex:1;min-width:240px;" placeholder="Search by title, author, keyword or DOI" value="${esc(state.exploreQuery)}" oninput="state.exploreQuery=this.value;state.explorePage=1;render();" />
          <select class="input-control" style="width:210px;" onchange="state.exploreSort=this.value;render();">
            <option value="newest" ${state.exploreSort==='newest'?'selected':''}>Sort: Newest first</option>
            <option value="oldest" ${state.exploreSort==='oldest'?'selected':''}>Sort: Oldest first</option>
            <option value="reads" ${state.exploreSort==='reads'?'selected':''}>Sort: Most read</option>
            <option value="title" ${state.exploreSort==='title'?'selected':''}>Sort: Title A–Z</option>
          </select>
        </div>
      </div>

      <div class="explore-layout">
        <aside class="card-surface explore-sidebar stagger-item" style="--i:0;">
          <div style="font-weight:700;margin-bottom:10px;">Research area</div>
          ${areas.map((a) => `
            <label style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:13.5px;cursor:pointer;">
              <span><input type="checkbox" ${state.exploreAreas.includes(a)?'checked':''} onchange="toggleFilterArray('exploreAreas','${a}')" /> ${a}</span>
              <span class="badge-area">${areaCounts[a]}</span>
            </label>
          `).join('')}

          <div style="font-weight:700;margin:18px 0 8px;">Journal</div>
          <select class="input-control" onchange="state.exploreJournal=this.value;state.explorePage=1;render();">
            <option value="All">All journals</option>
            ${state.db.journals.map((j) => `<option value="${esc(j.name)}" ${state.exploreJournal===j.name?'selected':''}>${esc(j.name)}</option>`).join('')}
          </select>

          <div style="font-weight:700;margin:18px 0 8px;">Publication year</div>
          ${['2026', '2025'].map((y) => `
            <label style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:13.5px;cursor:pointer;">
              <span><input type="checkbox" ${state.exploreYears.includes(y)?'checked':''} onchange="toggleFilterArray('exploreYears','${y}')" /> ${y}</span>
              <span class="badge-area">${all.filter((p)=>String(p.year)===y).length}</span>
            </label>
          `).join('')}
        </aside>

        <div class="card-surface stagger-item" style="--i:1;">
          <div style="font-size:13.5px;color:var(--ink-muted);margin-bottom:12px;">Showing <strong>${filtered.length}</strong> papers</div>
          ${slice.length ? slice.map((p, idx) => renderPaperRow(p, idx)).join('') : '<p>No papers match your filters.</p>'}
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px;">
            <button class="ag-pill-btn" ${page<=1?'disabled':''} onclick="state.explorePage=${page-1};render();">← Previous</button>
            <span style="font-size:13px;">Page ${page} of ${totalPages}</span>
            <button class="ag-pill-btn" ${page>=totalPages?'disabled':''} onclick="state.explorePage=${page+1};render();">Next →</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function toggleFilterArray(key, val) {
  const idx = state[key].indexOf(val);
  if (idx >= 0) state[key].splice(idx, 1);
  else state[key].push(val);
  state.explorePage = 1;
  render();
}

// ---------- ARTICLE READER (#article) ----------
function renderArticle() {
  const p = state.db.papers.find((x) => x.id === state.selectedArticleId) || state.db.papers[0];
  const saved = isSaved(p.id);
  const apa = `${p.authors.join(', ')} (${p.year}). ${p.title}. ${p.journal}, Vol. 8(12). https://doi.org/${p.doi}`;
  const related = state.db.papers.filter((x) => x.id !== p.id && x.area === p.area).slice(0, 2);

  return `
    <div class="container page-section">
      <div style="font-size:13px;color:var(--ink-soft);margin-bottom:14px;">
        <a href="#explore" style="color:var(--bg-burgundy);font-weight:600;">Explore papers</a> &rsaquo; <a href="#explore?journal=${encodeURIComponent(p.journal)}" style="color:var(--bg-burgundy);font-weight:600;">${esc(p.journal)}</a> &rsaquo; Article
      </div>

      <div class="page-hero-banner spotlight-card spotlight-dark stagger-item" style="--i:0;">
        <div class="banner-flex">
          <div style="max-width:780px;">
            <div class="banner-eyebrow">✦ ${esc(p.area)} &bull; ${esc(p.journal)} &bull; OPEN ACCESS</div>
            <h1 class="banner-title">${esc(p.title)}</h1>
            <p class="banner-desc">By ${esc(p.authors.join(', '))} &mdash; Published ${esc(p.displayDate)}</p>
          </div>
          <div class="banner-stat-cluster">
            <div class="banner-stat-pill"><strong>${p.reads.toLocaleString()}</strong><span>Reads</span></div>
            <div class="banner-stat-pill"><strong>CC BY 4.0</strong><span>License</span></div>
          </div>
        </div>
      </div>

      <div class="home-split-grid">
        <div class="card-surface spotlight-card stagger-item" style="--i:1;">
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:22px;padding-bottom:18px;border-bottom:1px solid var(--border-warm);">
            <button class="btn-bookmark ${saved?'saved':''}" onclick="toggleSavePaper('${p.id}')">${ICONS.bookmark} ${saved?'Unsave paper':'Save paper'}</button>
            <button class="filter-pill" onclick="state.citePaperId=state.citePaperId==='${p.id}'?null:'${p.id}';render();">Cite paper</button>
            <button class="filter-pill" onclick="navigator.clipboard?.writeText('https://doi.org/${esc(p.doi)}');toast('DOI link copied.');">Copy DOI</button>
            <a href="/api/download/article/${p.id}" class="btn-primary-burgundy" style="padding:8px 18px;font-size:13px;">Paper PDF ↓</a>
          </div>

          ${state.citePaperId === p.id ? `
            <div style="background:var(--bg-ivory);border:1px solid var(--gold);border-radius:14px;padding:16px 18px;margin-bottom:22px;" class="stagger-item">
              <div class="eyebrow">APA CITATION</div>
              <p style="font-size:13.5px;margin:6px 0 12px;color:var(--ink);">${esc(apa)}</p>
              <button class="filter-pill active" onclick="navigator.clipboard?.writeText('${esc(apa)}');toast('Citation copied to clipboard.');">Copy citation</button>
            </div>
          ` : ''}

          <div class="eyebrow">ABSTRACT</div>
          <p style="font-size:15.5px;line-height:1.75;color:var(--ink-muted);margin:6px 0 22px;">${esc(p.abstract)}</p>

          <div class="eyebrow">KEY HIGHLIGHTS</div>
          <div class="info-box-grid cols-3" style="margin-top:8px;">
            <div class="info-box"><div class="info-box-icon">01</div><h4>Peer Reviewed</h4><p>Double-blind evaluation by independent subject experts.</p></div>
            <div class="info-box"><div class="info-box-icon forest">02</div><h4>Persistent DOI</h4><p>${esc(p.doi)}</p></div>
            <div class="info-box"><div class="info-box-icon">03</div><h4>Open Access</h4><p>Immediate global readability under CC BY 4.0.</p></div>
          </div>

          <div style="margin-top:20px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <span style="font-size:12px;font-weight:700;color:var(--ink-soft);margin-right:4px;">KEYWORDS:</span>
            ${(p.keywords || []).map((k) => `<span class="badge-area">${esc(k)}</span>`).join('')}
          </div>
        </div>

        <aside style="display:flex;flex-direction:column;gap:18px;">
          <div class="card-surface spotlight-card stagger-item" style="--i:2;">
            <div class="eyebrow">PUBLISHED IN</div>
            <h3 style="font-family:var(--font-display);font-size:22px;font-weight:800;margin:4px 0 8px;color:var(--bg-burgundy);">${esc(p.journal)}</h3>
            <p style="font-size:13.5px;color:var(--ink-muted);margin-bottom:16px;">Open Access &bull; Double-Blind Peer Reviewed &bull; Monthly Issue (Vol. 8, No. 12)</p>
            <div class="info-box" style="margin-bottom:14px;">
              <div style="font-size:11.5px;color:var(--ink-soft);font-weight:700;">DOI IDENTIFIER</div>
              <div style="font-size:13px;font-weight:700;color:var(--bg-burgundy);word-break:break-all;">${esc(p.doi)}</div>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              <a href="#explore?journal=${encodeURIComponent(p.journal)}" class="btn-secondary-ivory" style="justify-content:center;">Journal articles</a>
              <a href="#submit" class="btn-primary-burgundy" style="justify-content:center;">Submit to journal ↗</a>
            </div>
          </div>

          ${related.length ? `
            <div class="card-surface stagger-item" style="--i:3;">
              <div class="eyebrow">RELATED ARTICLES</div>
              ${related.map((rp) => `
                <a href="#article?id=${rp.id}" class="info-box" style="display:block;margin-top:10px;">
                  <div style="font-size:11px;color:var(--gold);font-weight:700;">${esc(rp.journal)} &bull; ${esc(rp.displayDate)}</div>
                  <div style="font-weight:700;font-size:14px;color:var(--ink);margin-top:3px;line-height:1.3;">${esc(rp.title)}</div>
                </a>
              `).join('')}
            </div>
          ` : ''}
        </aside>
      </div>
    </div>
  `;
}

// ---------- CURRENT ISSUE, ARCHIVE, JOURNALS, CALL FOR PAPERS ----------
function renderCurrentIssue() {
  const papers = state.db.papers.filter((p) => p.issueId === 'v8-i12');
  return `
    <div class="container page-section">
      <div class="page-hero-banner forest spotlight-card spotlight-dark stagger-item" style="--i:0;">
        <div class="banner-flex">
          <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;">
            <div class="issue-mini-cover current" style="width:68px;height:88px;font-size:12px;">
              <span>NIJMR</span><span style="font-size:9px;opacity:0.85;margin-top:4px;">V8 • I12</span>
            </div>
            <div>
              <div class="banner-eyebrow">✦ CURRENT ISSUE &bull; MONTHLY EDITION</div>
              <h1 class="banner-title">December 2026 &mdash; Vol. 8 &bull; Issue 12</h1>
              <p class="banner-desc">Featured peer-reviewed research articles across Computer Science, Earth &amp; Climate, Life Sciences, and Applied Physics.</p>
            </div>
          </div>
          <div class="banner-stat-cluster">
            <div class="banner-stat-pill"><strong>42</strong><span>Articles</span></div>
            <div class="banner-stat-pill"><strong>${papers.length}</strong><span>Highlighted</span></div>
          </div>
        </div>
      </div>

      <div class="section-header-row stagger-item" style="--i:1;">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a href="#archive" class="filter-pill">All issues</a>
          <a href="#journals" class="filter-pill">Browse journals</a>
          <a href="#explore" class="filter-pill">Advanced search</a>
        </div>
        <a href="#submit" class="btn-primary-burgundy" style="padding:9px 18px;font-size:13px;">Submit to Next Issue ↗</a>
      </div>

      <div class="card-surface spotlight-card stagger-item" style="--i:2;">
        ${papers.map((p, idx) => renderPaperRow(p, idx)).join('')}
      </div>
    </div>
  `;
}

function renderArchive() {
  const issues = state.db.issues.filter((i) => state.archiveYear === 'All' || String(i.year) === state.archiveYear);
  const totalArticles = state.db.issues.reduce((sum, i) => sum + (i.articleCount || 0), 0);
  return `
    <div class="container page-section">
      <div class="page-hero-banner ivory spotlight-card stagger-item" style="--i:0;">
        <div class="banner-flex">
          <div>
            <div class="banner-eyebrow">✦ ARCHIVE REPOSITORY</div>
            <h1 class="banner-title" style="color:var(--bg-burgundy);">Issue archive</h1>
            <p class="banner-desc" style="color:var(--ink-muted);">Browse past volumes and monthly issues published openly under CC BY 4.0.</p>
          </div>
          <div class="banner-stat-cluster">
            <div class="banner-stat-pill"><strong data-count="${state.db.issues.length}">${state.db.issues.length}</strong><span>Issues</span></div>
            <div class="banner-stat-pill"><strong data-count="${totalArticles}">${totalArticles}+</strong><span>Articles</span></div>
            <div class="banner-stat-pill"><strong>2</strong><span>Volumes</span></div>
          </div>
        </div>
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:20px;" class="stagger-item">
        ${['All', '2026', '2025'].map((y) => `
          <button class="filter-pill ${state.archiveYear===y?'active':''}" onclick="state.archiveYear='${y}';render();">${y === 'All' ? 'All years' : y}</button>
        `).join('')}
      </div>

      <div class="quick-cards-grid" style="margin-top:0;">
        ${issues.map((i, idx) => `
          <div class="card-surface interactive-card spotlight-card stagger-item" style="--i:${idx};">
            <div class="issue-card-top">
              <div class="issue-mini-cover ${i.isCurrent ? 'current' : ''}">
                <span>V${i.volume}</span>
                <span style="font-size:9px;opacity:0.85;">I${i.issue}</span>
              </div>
              <div>
                <div class="eyebrow" style="margin-bottom:2px;">${i.isCurrent ? '★ CURRENT ISSUE' : `VOLUME ${i.volume} &bull; ISSUE ${i.issue}`}</div>
                <h3 style="font-family:var(--font-display);font-size:21px;font-weight:800;margin:0;color:var(--ink);">${i.label}</h3>
              </div>
            </div>
            <div class="info-box" style="margin-bottom:16px;padding:10px 14px;display:flex;justify-content:space-between;font-size:12.5px;">
              <span><strong>${i.articleCount}</strong> Research Articles</span>
              <span style="color:var(--bg-forest);font-weight:700;">Open Access</span>
            </div>
            <a href="#current" class="btn-primary-burgundy" style="padding:8px 16px;font-size:13px;width:100%;justify-content:center;">Read issue →</a>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderJournals() {
  const flagship = state.db.journals.find((j) => j.id === 'nijmr');
  const others = state.db.journals.filter((j) => j.id !== 'nijmr');
  return `
    <div class="container page-section">
      <div class="page-hero-banner spotlight-card spotlight-dark stagger-item" style="--i:0;">
        <div class="banner-flex">
          <div style="max-width:680px;">
            <div class="banner-eyebrow">✦ FLAGSHIP UMBRELLA JOURNAL &bull; ISSN ${esc(flagship.issn)}</div>
            <h1 class="banner-title">${esc(flagship.fullName)}</h1>
            <p class="banner-desc">${esc(flagship.description)}</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px;">
              <a href="#submit" class="btn-ci-explore" style="background:rgba(201,162,84,0.22);border-color:#E8C77B;">Submit to NIJMR ↗</a>
              <a href="#about" class="btn-ci-explore">About NIJMR →</a>
            </div>
          </div>
          <div class="banner-stat-cluster">
            <div class="banner-stat-pill"><strong>${flagship.impactFactor}</strong><span>Impact Factor</span></div>
            <div class="banner-stat-pill"><strong>${flagship.avgDecisionDays}d</strong><span>Avg. Decision</span></div>
            <div class="banner-stat-pill"><strong>${state.db.journals.length}</strong><span>Journals</span></div>
          </div>
        </div>
      </div>

      <div class="eyebrow" style="margin-bottom:12px;">SPECIALIZED DISCIPLINE JOURNALS</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:20px;">
        ${others.map((j, idx) => `
          <div class="card-surface journal-card interactive-card spotlight-card stagger-item" style="--i:${idx+1};--journal-accent:${j.accent};">
            <div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px;">
                <div class="eyebrow" style="margin:0;">${esc(j.area)} &bull; ISSN ${esc(j.issn)}</div>
                <div class="journal-emblem-badge" style="background:${j.accent};">${getJournalSymbol(j.name)}</div>
              </div>
              <h3 style="font-family:var(--font-display);font-size:22px;font-weight:800;margin:4px 0 8px;color:var(--bg-burgundy);">${esc(j.fullName)}</h3>
              <p style="font-size:13.5px;color:var(--ink-muted);margin:0;">${esc(j.description)}</p>
              <div class="journal-metrics-row">
                <div><strong>${j.impactFactor}</strong><span>Impact Factor</span></div>
                <div><strong>${j.avgDecisionDays}d</strong><span>Decision</span></div>
                <div><strong>${esc(j.frequency)}</strong><span>Cadence</span></div>
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <a href="#explore?journal=${encodeURIComponent(j.name)}" class="filter-pill">Explore papers →</a>
              <a href="#submit" class="btn-primary-burgundy" style="padding:7px 14px;font-size:12.5px;">Submit ↗</a>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderCallForPapers() {
  return `
    <div class="container page-section">
      <div class="page-hero-banner spotlight-card spotlight-dark stagger-item" style="--i:0;">
        <div class="banner-flex">
          <div style="max-width:680px;">
            <div class="banner-eyebrow">✦ CALL FOR PAPERS &bull; JANUARY 2027 &bull; SUBMISSIONS OPEN</div>
            <h1 class="banner-title">Volume 9, Issue 1</h1>
            <p class="banner-desc">NIJMR invites original research articles, review papers, and case studies. Double-blind peer review with rapid 21-day initial editorial decision.</p>
          </div>
          <div class="banner-stat-cluster">
            <div class="banner-stat-pill"><strong>29 Dec</strong><span>Deadline</span></div>
            <div class="banner-stat-pill"><strong>21 Days</strong><span>Avg. Review</span></div>
          </div>
        </div>
      </div>

      <div class="home-split-grid">
        <div class="card-surface spotlight-card stagger-item" style="--i:1;">
          <div class="eyebrow">KEY CALL DETAILS</div>
          <div class="info-box-grid">
            <div class="info-box"><div class="info-box-icon">📅</div><h4>Submission Deadline</h4><p><strong>29 December 2026</strong> for priority inclusion in Volume 9, Issue 1.</p></div>
            <div class="info-box"><div class="info-box-icon forest">⚡</div><h4>Review Turnaround</h4><p>Double-blind peer review by 2+ subject editors. Avg. <strong>21 days</strong> decision.</p></div>
            <div class="info-box"><div class="info-box-icon">₹</div><h4>Publication Charges</h4><p><strong>₹599</strong> (India) / <strong>US$40</strong> (International) payable after acceptance only.</p></div>
            <div class="info-box"><div class="info-box-icon forest">🌐</div><h4>Open Access &amp; DOI</h4><p>Immediate global access under <strong>CC BY 4.0</strong> with permanent DOI indexing.</p></div>
          </div>

          <div class="eyebrow" style="margin-top:20px;">ELIGIBLE RESEARCH AREAS</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 22px;">
            ${['Computer Science & AI','Earth & Climate','Molecular & Life Sciences','Applied Physics & Photonics','Multidisciplinary Engineering','Social Innovation'].map((a) => `<span class="badge-area" style="padding:5px 12px;font-size:12px;">${a}</span>`).join('')}
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <a href="#submit" class="btn-primary-burgundy">Submit Manuscript ↗</a>
            <a href="#guide" class="btn-secondary-ivory">Author Guidelines</a>
            <a href="/api/download/template" class="btn-secondary-ivory">Template (.DOCX) ↓</a>
          </div>
        </div>
        <div class="card-surface stagger-item" style="--i:2;">
          <div class="eyebrow">STEPS</div>
          <h3 style="font-family:var(--font-display);font-size:22px;font-weight:800;margin:0 0 12px;">Publication process</h3>
          <div class="process-step-row" onclick="navigate('submit')"><div class="step-num-circle">1</div><div><strong>Submit manuscript</strong><div style="font-size:12.5px;color:var(--ink-muted);">Upload DOCX &amp; metadata</div></div></div>
          <div class="process-step-row" onclick="navigate('lookup')"><div class="step-num-circle">2</div><div><strong>Peer review</strong><div style="font-size:12.5px;color:var(--ink-muted);">Track status by Paper ID</div></div></div>
          <div class="process-step-row" onclick="navigate('payOnline')"><div class="step-num-circle">3</div><div><strong>Fee &amp; documents</strong><div style="font-size:12.5px;color:var(--ink-muted);">Complete after acceptance</div></div></div>
          <div class="process-step-row" onclick="navigate('certs')"><div class="step-num-circle">4</div><div><strong>Certificate</strong><div style="font-size:12.5px;color:var(--ink-muted);">Download official PDF records</div></div></div>
        </div>
      </div>
    </div>
  `;
}

// ---------- 3-STEP SUBMISSION WIZARD (#submit, #authors, #confirm, #sent) ----------
function renderWizardStepper(activeStep) {
  const steps = ['Paper details', 'Authors & files', 'Review & submit'];
  return `
    <div class="wizard-stepper stagger-item" style="--i:0;">
      ${steps.map((lbl, idx) => {
        const n = idx + 1;
        const cls = n < activeStep ? 'done' : n === activeStep ? 'active' : '';
        return `<div class="wizard-step ${cls}"><div class="step-num-circle" style="width:26px;height:26px;font-size:12px;">${n < activeStep ? '✓' : n}</div><span>${lbl}</span></div>`;
      }).join('')}
    </div>
  `;
}

function renderSubmitStep1() {
  const d = state.draftSubmission;
  return `
    <div class="container page-section" style="max-width:860px;">
      <div class="eyebrow">STEP 1 OF 3 &bull; PAPER DETAILS</div>
      <h1 class="section-title" style="margin-bottom:16px;">Submit manuscript</h1>
      ${renderWizardStepper(1)}
      <div class="card-surface stagger-item" style="--i:1;">
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-bottom:14px;">
          <button class="ag-pill-btn" onclick="fillSamplePaper()">Fill sample details</button>
          <button class="ag-pill-btn" onclick="toast('Draft saved locally.')">Save draft</button>
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Journal</label>
            <select class="input-control" onchange="state.draftSubmission.journal=this.value">
              ${state.db.journals.map((j) => `<option value="${esc(j.name)}" ${d.journal===j.name?'selected':''}>${esc(j.name)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Research area</label>
            <select class="input-control" onchange="state.draftSubmission.area=this.value">
              ${['Computer science','Earth science','Life sciences','Physics','Multidisciplinary'].map((a) => `<option value="${a}" ${d.area===a?'selected':''}>${a}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Article type</label>
          <select class="input-control" onchange="state.draftSubmission.articleType=this.value">
            ${['Research article','Review article','Case study','Short communication'].map((t) => `<option value="${t}" ${d.articleType===t?'selected':''}>${t}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Paper title</label>
          <input class="input-control" value="${esc(d.title)}" oninput="state.draftSubmission.title=this.value" placeholder="Enter full manuscript title" />
        </div>
        <div class="form-group">
          <label class="form-label">Abstract (150–250 words)</label>
          <textarea class="input-control" rows="4" oninput="state.draftSubmission.abstract=this.value" placeholder="Summarize objective, method, and key findings">${esc(d.abstract)}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Keywords (comma-separated)</label>
          <input class="input-control" value="${esc(d.keywords)}" oninput="state.draftSubmission.keywords=this.value" placeholder="e.g. Edge AI, Distributed systems, Latency" />
        </div>
        <div style="display:flex;justify-content:space-between;margin-top:20px;">
          <a href="#home" class="btn-secondary-ivory">Cancel</a>
          <button class="btn-primary-burgundy" onclick="navigate('authors')">Continue →</button>
        </div>
      </div>
    </div>
  `;
}

function fillSamplePaper() {
  Object.assign(state.draftSubmission, {
    journal: 'Computing Frontiers',
    area: 'Computer science',
    articleType: 'Research article',
    title: 'Federated anomaly detection for smart microgrids',
    abstract: 'Modern renewable microgrids require privacy-preserving telemetry analytics across distributed substations. We propose a federated autoencoder architecture that detects voltage anomalies with 96.4% precision without centralizing raw consumer meter traces.',
    keywords: 'Federated learning, Microgrids, Anomaly detection, Edge AI'
  });
  render();
}

function renderSubmitStep2() {
  const d = state.draftSubmission;
  const coAuthors = d.coAuthors || [];
  return `
    <div class="container page-section" style="max-width:860px;">
      <div class="eyebrow">STEP 2 OF 3 &bull; AUTHORS &amp; FILES</div>
      <h1 class="section-title" style="margin-bottom:16px;">Authors &amp; manuscript file</h1>
      ${renderWizardStepper(2)}
      <div class="card-surface stagger-item" style="--i:1;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
          <span class="eyebrow" style="margin:0;">CORRESPONDING AUTHOR</span>
          <button class="ag-pill-btn" onclick="fillSampleAuthor()">Fill sample author details</button>
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Full name for certificate</label>
            <input class="input-control" value="${esc(d.authorName)}" oninput="state.draftSubmission.authorName=this.value" />
          </div>
          <div class="form-group">
            <label class="form-label">Academic role</label>
            <input class="input-control" value="${esc(d.academicRole)}" oninput="state.draftSubmission.academicRole=this.value" />
          </div>
          <div class="form-group">
            <label class="form-label">University or organisation</label>
            <input class="input-control" value="${esc(d.affiliation)}" oninput="state.draftSubmission.affiliation=this.value" />
          </div>
          <div class="form-group">
            <label class="form-label">Email address</label>
            <input class="input-control" type="email" value="${esc(d.authorEmail)}" oninput="state.draftSubmission.authorEmail=this.value" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Phone (include country code)</label>
          <input class="input-control" placeholder="+91 98765 43210" value="${esc(d.phone || '')}" oninput="state.draftSubmission.phone=this.value" />
        </div>

        <div style="margin:18px 0;padding:16px;border-radius:14px;background:var(--bg-ivory);border:1px solid var(--border-warm);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;flex-wrap:wrap;">
            <span class="eyebrow" style="margin:0;">CO-AUTHORS (${coAuthors.length})</span>
            <button type="button" class="filter-pill" onclick="state.draftSubmission.coAuthors.push('');render();">+ Add co-author</button>
          </div>
          ${coAuthors.length ? coAuthors.map((ca, idx) => `
            <div style="display:flex;gap:8px;margin-bottom:8px;">
              <input class="input-control" placeholder="Co-author ${idx + 1} full name" value="${esc(ca)}" oninput="state.draftSubmission.coAuthors[${idx}]=this.value" />
              <button type="button" class="ag-pill-btn" onclick="state.draftSubmission.coAuthors.splice(${idx},1);render();">Remove</button>
            </div>
          `).join('') : '<div style="font-size:12.5px;color:var(--ink-soft);">No co-authors added yet.</div>'}
        </div>

        <div class="eyebrow" style="margin:14px 0 10px;">CONTACT ADDRESS</div>
        <div class="form-group">
          <label class="form-label">Address line</label>
          <input class="input-control" value="${esc(d.address || '')}" oninput="state.draftSubmission.address=this.value" placeholder="Department, street address" />
        </div>
        <div class="form-grid">
          <div class="form-group"><label class="form-label">City</label><input class="input-control" value="${esc(d.city)}" oninput="state.draftSubmission.city=this.value" /></div>
          <div class="form-group"><label class="form-label">State or region</label><input class="input-control" value="${esc(d.state || '')}" oninput="state.draftSubmission.state=this.value" /></div>
          <div class="form-group"><label class="form-label">Country</label><input class="input-control" value="${esc(d.country)}" oninput="state.draftSubmission.country=this.value" /></div>
          <div class="form-group"><label class="form-label">Postal code</label><input class="input-control" value="${esc(d.postalCode || '')}" oninput="state.draftSubmission.postalCode=this.value" /></div>
        </div>

        <div class="form-group">
          <label class="form-label">Upload manuscript (DOC or DOCX &bull; Up to 20 MB)</label>
          <div style="border:2px dashed #D5C8B5;border-radius:12px;padding:18px;text-align:center;background:var(--bg-ivory);">
            <input type="file" accept=".doc,.docx,.pdf" onchange="state.draftSubmission.fileName=this.files[0]?.name || 'manuscript.docx';render();" />
            <div style="margin-top:8px;font-size:13px;color:var(--ink-muted);">
              Selected: <strong>${esc(d.fileName || 'None')}</strong> &nbsp;|&nbsp;
              <button type="button" class="ag-pill-btn" onclick="state.draftSubmission.fileName='manuscript.docx';render();">Use sample file</button>
            </div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;margin-top:20px;flex-wrap:wrap;gap:10px;">
          <button class="btn-secondary-ivory" onclick="navigate('submit')">← Back</button>
          <button class="btn-primary-burgundy" onclick="navigate('confirm')">Review →</button>
        </div>
      </div>
    </div>
  `;
}

function fillSampleAuthor() {
  Object.assign(state.draftSubmission, {
    authorName: 'Dr. Kavya Sharma',
    academicRole: 'Associate Professor',
    affiliation: 'National Institute of Engineering',
    authorEmail: 'kavya.sharma@nie.example.edu',
    phone: '+91 98765 43210',
    coAuthors: ['Rohan Deshmukh'],
    address: 'Block C, Computer Engineering Dept.',
    city: 'Pune',
    state: 'Maharashtra',
    country: 'India',
    postalCode: '411005',
    fileName: 'manuscript.docx'
  });
  render();
}

function renderSubmitStep3() {
  const d = state.draftSubmission;
  return `
    <div class="container page-section" style="max-width:820px;">
      <div class="eyebrow">STEP 3 OF 3 &bull; CONFIRMATION</div>
      <h1 class="section-title" style="margin-bottom:16px;">Review submission</h1>
      ${renderWizardStepper(3)}
      <div class="card-surface stagger-item" style="--i:1;">
        <p><strong>Title:</strong> ${esc(d.title || 'Untitled Manuscript')}</p>
        <p><strong>Journal &amp; Area:</strong> ${esc(d.journal)} &bull; ${esc(d.area)} (${esc(d.articleType)})</p>
        <p><strong>Corresponding Author:</strong> ${esc(d.authorName || '—')} (${esc(d.authorEmail || '—')})</p>
        <p><strong>Affiliation:</strong> ${esc(d.affiliation || '—')}</p>
        <p><strong>Manuscript File:</strong> ${esc(d.fileName || 'manuscript.docx')}</p>
        <label style="display:flex;gap:10px;align-items:center;margin:18px 0;padding:12px;background:var(--bg-ivory);border-radius:10px;">
          <input type="checkbox" id="confirm-orig-check" checked />
          <span style="font-size:13.5px;">I confirm the work is original and all authors agree to this submission.</span>
        </label>
        <div style="display:flex;justify-content:space-between;">
          <button class="btn-secondary-ivory" onclick="navigate('authors')">← Back</button>
          <button class="btn-primary-burgundy" onclick="submitFinalManuscript()">Submit paper ↗</button>
        </div>
      </div>
    </div>
  `;
}

async function submitFinalManuscript() {
  const chk = document.getElementById('confirm-orig-check');
  if (chk && !chk.checked) return toast('Please confirm originality before submitting.');
  const d = state.draftSubmission;
  if (!d.title || !d.authorName || !d.authorEmail) {
    return toast('Please fill title, author name, and email (use Fill sample details if testing).');
  }
  try {
    const res = await api('/api/manuscripts', {
      method: 'POST',
      body: JSON.stringify(d)
    });
    state.lastSubmitted = res.manuscript;
    state.trackedManuscriptId = res.manuscript.id;
    await refreshDb();
    toast(`Manuscript ${res.manuscript.id} submitted!`);
    navigate('sent');
  } catch (err) {
    toast(err.message);
  }
}

function renderSent() {
  const m = state.lastSubmitted || state.db.manuscripts[0];
  return `
    <div class="container page-section" style="max-width:740px;text-align:center;">
      <div class="card-surface spotlight-card stagger-item" style="padding:44px 32px;--i:0;">
        <div class="success-ring">
          <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
            <path class="success-check-path" d="M8 19l7 7 13-15" stroke="#F6E6C2" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div class="eyebrow">SUBMISSION RECEIVED</div>
        <h1 class="section-title" style="margin-bottom:10px;">Thank you, ${esc(m.authorName)}!</h1>
        <p style="color:var(--ink-muted);margin-bottom:22px;max-width:480px;margin-left:auto;margin-right:auto;">Your manuscript has been logged for editorial screening and assigned a permanent tracking reference.</p>
        <div style="display:inline-flex;align-items:center;gap:14px;padding:16px 26px;border-radius:14px;background:var(--bg-ivory);border:1px solid var(--gold);margin-bottom:22px;flex-wrap:wrap;justify-content:center;">
          <div style="text-align:left;">
            <div style="font-size:11px;font-weight:700;color:var(--ink-soft);letter-spacing:0.06em;">PAPER ID / REGISTRATION ID</div>
            <div style="font-family:var(--font-display);font-size:26px;font-weight:800;color:var(--bg-burgundy);">${esc(m.id)} / ${esc(m.regId)}</div>
          </div>
          <button class="filter-pill" onclick="navigator.clipboard?.writeText('${esc(m.id)}');toast('Paper ID copied.');">Copy ID</button>
        </div>
        <div class="info-box-grid cols-3" style="text-align:left;margin-bottom:24px;">
          <div class="info-box"><div style="font-size:11px;color:var(--ink-soft);font-weight:700;">JOURNAL</div><div style="font-weight:700;font-size:13.5px;">${esc(m.journal)}</div></div>
          <div class="info-box"><div style="font-size:11px;color:var(--ink-soft);font-weight:700;">STATUS</div><div><span class="status-pill status-Screening">Screening</span></div></div>
          <div class="info-box"><div style="font-size:11px;color:var(--ink-soft);font-weight:700;">EST. DECISION</div><div style="font-weight:700;font-size:13.5px;">~21 Days</div></div>
        </div>
        <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
          <a href="#track?id=${m.id}" class="btn-primary-burgundy">Track submission →</a>
          <a href="#mine" class="btn-secondary-ivory">Author dashboard</a>
        </div>
      </div>
    </div>
  `;
}

// ---------- AUTHOR DASHBOARD (#mine), TRACKING (#lookup, #track, #revision) ----------
function renderMine() {
  const list = state.db.manuscripts;
  const rev = list.find((m) => m.status === 'Revision');
  const inRevCount = list.filter((m) => ['Screening','In review','Decision due'].includes(m.status)).length;
  const revCount = list.filter((m) => m.status === 'Revision').length;
  const pubCount = list.filter((m) => ['Accepted','Published'].includes(m.status)).length;

  return `
    <div class="container page-section">
      <div class="page-hero-banner ivory spotlight-card stagger-item" style="--i:0;">
        <div class="banner-flex">
          <div>
            <div class="banner-eyebrow">✦ AUTHOR PORTAL</div>
            <h1 class="banner-title" style="color:var(--bg-burgundy);">My papers &amp; submissions</h1>
            <p class="banner-desc" style="color:var(--ink-muted);">Manage submissions, respond to peer review feedback, complete publication steps, and download certificates.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <a href="#saved" class="filter-pill">Saved (${state.db.savedPaperIds.length})</a>
            <a href="#lookup" class="filter-pill">Track by ID</a>
            <a href="#submit" class="btn-primary-burgundy" style="padding:9px 18px;font-size:13.5px;">Submit paper ↗</a>
          </div>
        </div>
      </div>

      <div class="stat-mini-grid">
        <div class="stat-mini-box spotlight-card stagger-item" style="--i:0;"><div class="eyebrow" style="margin:0;">TOTAL MANUSCRIPTS</div><div class="stat-mini-val" data-count="${list.length}">${list.length}</div><div style="font-size:12px;color:var(--ink-soft);">Across all journals</div></div>
        <div class="stat-mini-box spotlight-card stagger-item" style="--i:1;"><div class="eyebrow" style="margin:0;">IN PIPELINE</div><div class="stat-mini-val" data-count="${inRevCount}">${inRevCount}</div><div style="font-size:12px;color:var(--ink-soft);">Screening / Review / Decision</div></div>
        <div class="stat-mini-box spotlight-card stagger-item" style="--i:2;"><div class="eyebrow" style="margin:0;">ACTION NEEDED</div><div class="stat-mini-val" style="color:#9E211B;" data-count="${revCount}">${revCount}</div><div style="font-size:12px;color:var(--ink-soft);">Revisions due</div></div>
        <div class="stat-mini-box spotlight-card stagger-item" style="--i:3;"><div class="eyebrow" style="margin:0;">ACCEPTED / PUBLISHED</div><div class="stat-mini-val" style="color:var(--bg-forest);" data-count="${pubCount}">${pubCount}</div><div style="font-size:12px;color:var(--ink-soft);">Ready for records</div></div>
      </div>

      ${rev ? `
        <div class="stagger-item" style="--i:2;background:#FCE8E6;border:1px solid #E2A39D;border-radius:14px;padding:15px 20px;display:flex;justify-content:space-between;align-items:center;margin-bottom:22px;flex-wrap:wrap;gap:12px;">
          <div><strong>Revision requested (${esc(rev.id)}):</strong> Upload your revised manuscript by 2 January 2027.</div>
          <a href="#track?id=${rev.id}" class="btn-primary-burgundy" style="padding:7px 14px;font-size:12.5px;">View feedback</a>
        </div>
      ` : ''}

      <div class="home-split-grid">
        <div class="card-surface spotlight-card stagger-item" style="--i:3;">
          <h3 style="font-family:var(--font-display);font-size:21px;font-weight:800;margin:0 0 14px;">Manuscripts</h3>
          <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>Paper ID</th><th>Title</th><th>Journal</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${list.map((m) => `
                <tr>
                  <td><strong>${esc(m.id)}</strong></td>
                  <td>${esc(m.title)}</td>
                  <td>${esc(m.journal)}</td>
                  <td><span class="status-pill status-${esc(m.status)}">${esc(m.status)}</span></td>
                  <td><a href="#track?id=${m.id}" class="ag-pill-btn">Track →</a></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          </div>
        </div>
        <div class="card-surface stagger-item" style="--i:4;">
          <div class="eyebrow">UPDATES</div>
          <h3 style="font-family:var(--font-display);font-size:21px;font-weight:800;margin:0 0 12px;">Recent activity</h3>
          ${state.db.activity.slice(0, 6).map((a) => `
            <div class="info-box" style="margin-bottom:10px;padding:12px 14px;">
              <div style="font-size:13px;font-weight:600;color:var(--ink);">${esc(a.text)}</div>
              <div style="font-size:11.5px;color:var(--ink-soft);margin-top:3px;">${esc(a.date)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderLookup() {
  const samples = [
    { id: 'NP-2648', label: 'Decision due', title: 'Energy-aware scheduling for distributed edge networks' },
    { id: 'NP-2640', label: 'Accepted', title: 'Optical sensing in thin films' },
    { id: 'NP-2621', label: 'Revision', title: 'Adaptive routing for smart city networks' },
    { id: 'NP-2614', label: 'Published', title: 'Light transport in layered optical materials' }
  ];
  return `
    <div class="container page-section" style="max-width:860px;">
      <div class="page-hero-banner spotlight-card spotlight-dark stagger-item" style="--i:0;">
        <div class="banner-eyebrow">✦ LIVE STATUS CHECKER</div>
        <h1 class="banner-title">Track your manuscript</h1>
        <p class="banner-desc">Enter your Paper ID (e.g. NP-2614) or 6-digit Registration ID (e.g. 102614) to inspect peer review progress and editor updates.</p>
      </div>

      <div class="card-surface spotlight-card stagger-item" style="--i:1;">
        <form onsubmit="event.preventDefault(); const v=this.querySelector('input').value.trim(); if(v) lookupManuscript(v);">
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <input class="input-control" style="flex:1;min-width:220px;" placeholder="e.g. 102614 or NP-2614" value="${esc(state.trackedManuscriptId)}" />
            <button type="submit" class="btn-primary-burgundy">Check status →</button>
          </div>
        </form>

        <div class="eyebrow" style="margin-top:22px;">QUICK SAMPLE MANUSCRIPTS</div>
        <div class="sample-track-grid">
          ${samples.map((s) => `
            <button class="sample-track-card" onclick="navigate('track?id=${s.id}')">
              <div>
                <strong style="font-size:14px;color:var(--bg-burgundy);">${s.id}</strong>
                <div style="font-size:12px;color:var(--ink-muted);margin-top:2px;">${esc(s.title)}</div>
              </div>
              <span class="status-pill status-${esc(s.label)}">${s.label}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="info-box-grid cols-3 stagger-item" style="--i:2;margin-top:20px;">
        <div class="info-box"><div class="info-box-icon">01</div><h4>Instant Lookup</h4><p>Check screening, peer review, or editorial decision in real time.</p></div>
        <div class="info-box"><div class="info-box-icon forest">02</div><h4>Revision Uploads</h4><p>Respond directly to reviewer comments from your status page.</p></div>
        <div class="info-box"><div class="info-box-icon">03</div><h4>Post-Acceptance</h4><p>Unlock fee payment, forms, and PDF certificates upon acceptance.</p></div>
      </div>
    </div>
  `;
}

async function lookupManuscript(q) {
  try {
    const res = await api(`/api/manuscripts/lookup/${encodeURIComponent(q)}`);
    state.trackedManuscriptId = res.manuscript.id;
    navigate(`track?id=${res.manuscript.id}`);
  } catch (err) {
    toast(err.message);
  }
}

function renderTrack() {
  const m = state.db.manuscripts.find((x) => x.id === state.trackedManuscriptId) || state.db.manuscripts[0];
  const steps = [
    { name: 'Submitted', sub: `Received on ${m.submittedDate}` },
    { name: 'Editorial screening', sub: 'Scope, formatting & plagiarism checks' },
    { name: 'Peer review', sub: m.assignedReviewers?.length ? `Assigned: ${m.assignedReviewers.join(', ')}` : 'Double-blind subject evaluation' },
    { name: 'Editorial decision', sub: m.status === 'Revision' ? 'Revision requested by editor' : m.status === 'Decision due' ? 'Reports complete — decision pending' : 'Editor evaluation' },
    { name: 'Publication', sub: m.doi ? `Published • DOI ${m.doi}` : 'DOI minting & certificates' }
  ];
  const activeIdx = m.status === 'Screening' ? 1 : m.status === 'In review' ? 2 : ['Decision due', 'Revision'].includes(m.status) ? 3 : 4;
  const pct = Math.round(((activeIdx + 1) / steps.length) * 100);

  return `
    <div class="container page-section">
      <div class="section-header-row stagger-item" style="--i:0;">
        <div>
          <div class="eyebrow">${esc(m.id)} &bull; REG ${esc(m.regId)}</div>
          <h1 class="section-title">${esc(m.title)}</h1>
        </div>
        <span class="status-pill status-${esc(m.status)} status-pulse-ring" style="font-size:13px;padding:6px 14px;">${esc(m.status)}</span>
      </div>

      <div class="home-split-grid">
        <div class="card-surface stagger-item" style="--i:1;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <h3 style="font-family:var(--font-serif);font-size:22px;margin:0;">Submission timeline</h3>
            <span style="font-size:12px;font-weight:700;color:var(--bg-burgundy);">${pct}% complete</span>
          </div>
          <div class="timeline-progress-bar">
            <div class="timeline-progress-fill" style="width:${pct}%;"></div>
          </div>
          <div class="timeline-track">
          ${steps.map((s, idx) => {
            const isDone = idx < activeIdx;
            const isCurrent = idx === activeIdx;
            return `
              <div class="timeline-step ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}" style="--step-idx:${idx};">
                <div class="step-num-circle ${isCurrent ? 'status-pulse-ring' : ''}" style="background:${isDone || isCurrent ? 'var(--bg-burgundy)' : '#D5C8B5'};color:#fff;">
                  ${isDone ? '✓' : idx + 1}
                </div>
                <div>
                  <div style="font-weight:700;color:var(--ink);">${s.name}</div>
                  <div style="font-size:12px;color:var(--ink-soft);">${esc(s.sub)}</div>
                </div>
              </div>
            `;
          }).join('')}
          </div>

          <div style="margin-top:20px;display:flex;gap:10px;flex-wrap:wrap;">
            ${m.status === 'Revision' ? `<a href="#revision?id=${m.id}" class="btn-primary-burgundy">Submit revision →</a>` : ''}
            ${m.status === 'Accepted' ? `<a href="#payOnline" onclick="state.payPaperId='${m.id}'" class="btn-primary-burgundy">Pay publication fee →</a>` : ''}
            ${m.status === 'Published' ? `<a href="#certificate" onclick="state.certPaperId='${m.id}'" class="btn-primary-burgundy">Get certificate →</a>` : ''}
            <a href="#lookup" class="btn-secondary-ivory">Track another ID</a>
          </div>
        </div>

        <div class="card-surface stagger-item" style="--i:2;">
          <div class="eyebrow">EDITOR UPDATE</div>
          <p style="font-size:14.5px;color:var(--ink);line-height:1.65;">${esc(m.editorNote)}</p>
          ${m.reviews.length ? `
            <hr style="border:none;border-top:1px solid var(--border-warm);margin:16px 0;" />
            <div class="eyebrow">PEER REVIEW FEEDBACK</div>
            ${m.reviews.map((rv) => `
              <div style="margin-bottom:12px;font-size:13.5px;">
                <strong>${esc(rv.recommendation)}</strong> <span style="color:var(--ink-soft);">(${esc(rv.date)})</span>
                <p style="margin:4px 0;color:var(--ink-muted);">${esc(rv.comments)}</p>
              </div>
            `).join('')}
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

function renderRevision() {
  const m = state.db.manuscripts.find((x) => x.id === state.trackedManuscriptId) || state.db.manuscripts[0];
  return `
    <div class="container page-section" style="max-width:760px;">
      <div class="eyebrow">REVISION FOR ${esc(m.id)}</div>
      <h1 class="section-title" style="margin-bottom:18px;">Submit revised manuscript</h1>
      <div class="card-surface">
        <div class="form-group">
          <label class="form-label">Response to reviewers</label>
          <textarea id="rev-response-text" class="input-control" rows="5" placeholder="Describe the changes made in response to reviewer comments..."></textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Revised manuscript file</label>
          <input id="rev-file-name" class="input-control" value="revised-manuscript-v2.docx" />
        </div>
        <button class="btn-primary-burgundy" onclick="submitRevision('${m.id}')">Send revision ↗</button>
      </div>
    </div>
  `;
}

async function submitRevision(id) {
  try {
    await api(`/api/manuscripts/${id}/revision`, {
      method: 'POST',
      body: JSON.stringify({
        responseNote: document.getElementById('rev-response-text')?.value || '',
        fileName: document.getElementById('rev-file-name')?.value || 'revised-manuscript-v2.docx'
      })
    });
    await refreshDb();
    toast('Revised manuscript submitted!');
    navigate(`track?id=${id}`);
  } catch (err) { toast(err.message); }
}

// ---------- PAYMENT, FORMS & CERTIFICATES ----------
function renderPayStepper(activeStep) {
  const steps = ['Select Paper', 'Fee Payment', 'Author Forms'];
  return `
    <div class="wizard-stepper stagger-item" style="--i:0;">
      ${steps.map((lbl, idx) => {
        const n = idx + 1;
        const cls = n < activeStep ? 'done' : n === activeStep ? 'active' : '';
        return `<div class="wizard-step ${cls}"><div class="step-num-circle" style="width:26px;height:26px;font-size:12px;">${n < activeStep ? '✓' : n}</div><span>${lbl}</span></div>`;
      }).join('')}
    </div>
  `;
}

function renderPayOnline() {
  return `
    <div class="container page-section" style="max-width:820px;">
      <div class="page-hero-banner ivory spotlight-card stagger-item" style="--i:0;">
        <div class="banner-eyebrow">✦ POST-ACCEPTANCE WORKFLOW</div>
        <h1 class="banner-title" style="color:var(--bg-burgundy);">Pay publication fees online</h1>
        <p class="banner-desc" style="color:var(--ink-muted);">Article processing charges apply only after formal editorial acceptance.</p>
      </div>
      ${renderPayStepper(1)}
      <div class="fee-grid stagger-item" style="--i:1;">
        <div class="fee-card ${state.payRegion==='India'?'featured':''}" onclick="state.payRegion='India';render();" style="cursor:pointer;">
          <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;opacity:0.8;">INDIAN AUTHORS</div>
          <div class="fee-price">₹599</div>
          <div style="font-size:13px;opacity:0.85;">Includes DOI registration, open-access hosting &amp; digital certificates.</div>
        </div>
        <div class="fee-card ${state.payRegion==='International'?'featured':''}" onclick="state.payRegion='International';render();" style="cursor:pointer;">
          <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;opacity:0.8;">INTERNATIONAL AUTHORS</div>
          <div class="fee-price">US$40</div>
          <div style="font-size:13px;opacity:0.85;">Includes DOI registration, open-access hosting &amp; digital certificates.</div>
        </div>
      </div>
      <div class="card-surface spotlight-card stagger-item" style="--i:2;">
        <div class="form-group">
          <label class="form-label">Accepted Paper ID</label>
          <input class="input-control" value="${esc(state.payPaperId)}" oninput="state.payPaperId=this.value" />
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn-primary-burgundy" onclick="navigate('payment')">Proceed to summary →</button>
          <button class="filter-pill" onclick="state.payPaperId='NP-2640';render();">Use accepted sample (NP-2640)</button>
        </div>
      </div>
    </div>
  `;
}

function renderPayment() {
  const m = state.db.manuscripts.find((x) => x.id === state.payPaperId) || state.db.manuscripts.find((x) => x.id === 'NP-2640');
  const amount = state.payRegion === 'International' ? 'US$40' : '₹599';
  return `
    <div class="container page-section" style="max-width:760px;">
      ${renderPayStepper(2)}
      <div class="card-surface spotlight-card stagger-item" style="--i:1;">
        <div class="eyebrow">INVOICE SUMMARY &bull; ${esc(m.id)}</div>
        <h1 class="section-title" style="margin-bottom:16px;">Publication fee: ${amount}</h1>
        <div class="info-box-grid" style="margin-bottom:20px;">
          <div class="info-box"><div style="font-size:11px;color:var(--ink-soft);font-weight:700;">MANUSCRIPT</div><div style="font-weight:700;">${esc(m.title)}</div></div>
          <div class="info-box"><div style="font-size:11px;color:var(--ink-soft);font-weight:700;">AUTHOR REGION</div><div style="font-weight:700;">${esc(state.payRegion)}</div></div>
          <div class="info-box"><div style="font-size:11px;color:var(--ink-soft);font-weight:700;">PAYMENT STATUS</div><div style="font-weight:700;color:${m.feePaid?'var(--bg-forest)':'#9B3C12'};">${m.feePaid ? 'Paid ✓' : 'Pending payment'}</div></div>
          <div class="info-box"><div style="font-size:11px;color:var(--ink-soft);font-weight:700;">TOTAL DUE</div><div style="font-weight:800;font-size:18px;color:var(--bg-burgundy);">${amount}</div></div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn-primary-burgundy" onclick="simulatePayment('${m.id}')">Simulate payment (${amount}) ✓</button>
          ${m.feePaid ? `<a href="#forms" class="btn-secondary-ivory">Proceed to author forms →</a>` : ''}
          <a href="#payOnline" class="filter-pill">← Back</a>
        </div>
      </div>
    </div>
  `;
}

async function simulatePayment(id) {
  try {
    await api(`/api/manuscripts/${id}/pay`, { method: 'POST', body: JSON.stringify({ region: state.payRegion }) });
    await refreshDb();
    toast('Payment recorded! Author forms unlocked.');
    navigate('forms');
  } catch (err) { toast(err.message); }
}

function renderForms() {
  const m = state.db.manuscripts.find((x) => x.id === state.payPaperId) || state.db.manuscripts.find((x) => x.id === 'NP-2640');
  return `
    <div class="container page-section" style="max-width:780px;">
      ${renderPayStepper(3)}
      <div class="card-surface spotlight-card stagger-item" style="--i:1;">
        <div class="eyebrow">AUTHOR DOCUMENTS &bull; ${esc(m.id)}</div>
        <h1 class="section-title" style="margin-bottom:14px;">Undertaking &amp; copyright forms</h1>
        <div class="info-box-grid" style="margin-bottom:18px;">
          <a href="/api/download/form/undertaking" class="info-box" style="display:flex;justify-content:space-between;align-items:center;">
            <div><h4>Author Undertaking</h4><p>Originality declaration PDF</p></div>
            <span class="filter-pill active">↓ PDF</span>
          </a>
          <a href="/api/download/form/copyright" class="info-box" style="display:flex;justify-content:space-between;align-items:center;">
            <div><h4>Copyright Agreement</h4><p>CC BY 4.0 license PDF</p></div>
            <span class="filter-pill active">↓ PDF</span>
          </a>
        </div>
        <div class="form-grid">
          <div class="form-group"><label class="form-label">Signed undertaking form</label><input id="form-und" class="input-control" value="undertaking-signed.pdf" /></div>
          <div class="form-group"><label class="form-label">Signed copyright form</label><input id="form-cop" class="input-control" value="copyright-signed.pdf" /></div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn-primary-burgundy" onclick="submitForms('${m.id}')">Submit documents ↗</button>
          <button type="button" class="filter-pill" onclick="document.getElementById('form-und').value='undertaking-sample-signed.pdf';document.getElementById('form-cop').value='copyright-sample-signed.pdf';toast('Sample signed documents loaded.');">Use sample documents</button>
        </div>
      </div>
    </div>
  `;
}

async function submitForms(id) {
  try {
    await api(`/api/manuscripts/${id}/forms`, {
      method: 'POST',
      body: JSON.stringify({
        undertakingFile: document.getElementById('form-und')?.value || 'undertaking-signed.pdf',
        copyrightFile: document.getElementById('form-cop')?.value || 'copyright-signed.pdf'
      })
    });
    await refreshDb();
    toast('Author documents submitted!');
    navigate(`track?id=${id}`);
  } catch (err) { toast(err.message); }
}

function renderCerts() {
  return `
    <div class="container page-section" style="max-width:780px;">
      <div class="page-hero-banner spotlight-card spotlight-dark stagger-item" style="--i:0;">
        <div class="banner-eyebrow">✦ VERIFIED PUBLICATION RECORDS</div>
        <h1 class="banner-title">Find certificates &amp; letters</h1>
        <p class="banner-desc">Enter your published Paper ID to preview and download official Certificates of Publication and Confirmation Letters for every co-author.</p>
      </div>
      <div class="card-surface spotlight-card stagger-item" style="--i:1;">
        <div class="form-group">
          <label class="form-label">Published Paper ID</label>
          <input class="input-control" value="${esc(state.certPaperId)}" oninput="state.certPaperId=this.value" />
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn-primary-burgundy" onclick="navigate('certificate')">Find records →</button>
          <button class="filter-pill" onclick="state.certPaperId='NP-2614';navigate('certificate');">Use sample NP-2614</button>
        </div>
      </div>
    </div>
  `;
}

function renderCertificate() {
  const m = state.db.manuscripts.find((x) => x.id === state.certPaperId) || state.db.manuscripts.find((x) => x.id === 'NP-2614');
  const recipients = [m.authorName, ...(m.coAuthors || [])];
  const initialRecipient = recipients[0] || m.authorName;
  return `
    <div class="container page-section" style="max-width:860px;">
      <div class="eyebrow">VERIFIED RECORDS &bull; ${esc(m.id)}</div>
      <h1 class="section-title" style="margin-bottom:18px;">Publication certificate</h1>

      <div class="cert-preview-frame spotlight-card stagger-item" style="--i:0;">
        <div class="eyebrow" style="letter-spacing:0.16em;">NEXORESHA INTERNATIONAL JOURNAL OF MULTIDISCIPLINARY RESEARCH</div>
        <div style="font-family:var(--font-display);font-size:28px;font-weight:800;color:var(--bg-burgundy);margin:8px 0 4px;">Certificate of Publication</div>
        <div style="font-size:13px;color:var(--ink-soft);margin-bottom:14px;">This certifies that the research article below has been published online</div>
        <div id="cert-live-recipient" style="font-family:var(--font-display);font-size:24px;font-weight:800;color:var(--ink);margin:8px 0;border-bottom:1.5px solid var(--gold);display:inline-block;padding:0 24px 4px;">${esc(initialRecipient)}</div>
        <div style="font-size:15px;font-weight:700;color:var(--bg-burgundy);margin:14px auto 8px;max-width:600px;">"${esc(m.title)}"</div>
        <div style="font-size:12.5px;color:var(--ink-muted);">
          ${esc(m.journal)} &bull; Vol. 8, Issue 12 (Dec 2026) &bull; Paper ID: <strong>${esc(m.id)}</strong> &bull; DOI: ${esc(m.doi || '10.5281/nijmr.2026.81204')}
        </div>
        <div class="cert-seal">${ICONS.crest}</div>
      </div>

      <div class="card-surface stagger-item" style="--i:1;">
        <div class="form-group">
          <label class="form-label">Select recipient name (updates live preview)</label>
          <select id="cert-recipient" class="input-control" onchange="document.getElementById('cert-live-recipient').textContent=this.value;">
            ${recipients.map((r) => `<option value="${esc(r)}">${esc(r)}</option>`).join('')}
          </select>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn-primary-burgundy" onclick="window.location.href='/api/download/certificate/${m.id}?recipient='+encodeURIComponent(document.getElementById('cert-recipient').value)">Download certificate ↓</button>
          <button class="btn-secondary-ivory" onclick="window.location.href='/api/download/certificate/${m.id}?kind=confirmation&recipient='+encodeURIComponent(document.getElementById('cert-recipient').value)">Confirmation letter ↓</button>
          <a href="#article?id=art-104" class="filter-pill">View published paper →</a>
        </div>
      </div>
    </div>
  `;
}

function renderSaved() {
  const saved = state.db.papers.filter((p) => state.db.savedPaperIds.includes(p.id));
  return `
    <div class="container page-section">
      <div class="page-hero-banner ivory spotlight-card stagger-item" style="--i:0;">
        <div class="banner-flex">
          <div>
            <div class="banner-eyebrow">✦ READING LIST</div>
            <h1 class="banner-title" style="color:var(--bg-burgundy);">Saved papers</h1>
            <p class="banner-desc" style="color:var(--ink-muted);">Articles bookmarked during your research session for quick citation and PDF download.</p>
          </div>
          <div class="banner-stat-cluster">
            <div class="banner-stat-pill"><strong>${saved.length}</strong><span>Saved</span></div>
          </div>
        </div>
      </div>
      <div class="card-surface stagger-item" style="--i:1;">
        ${saved.length ? saved.map((p, idx) => renderPaperRow(p, idx)).join('') : '<div style="text-align:center;padding:30px 10px;"><p style="color:var(--ink-muted);margin-bottom:14px;">No saved papers yet. Bookmark any paper to build your reading list.</p><a href="#explore" class="btn-primary-burgundy">Explore papers →</a></div>'}
      </div>
    </div>
  `;
}

function renderMessages() {
  return `
    <div class="container page-section" style="max-width:880px;">
      <div class="page-hero-banner ivory spotlight-card stagger-item" style="--i:0;">
        <div class="banner-flex">
          <div>
            <div class="banner-eyebrow">✦ INBOX</div>
            <h1 class="banner-title" style="color:var(--bg-burgundy);">Editorial messages</h1>
            <p class="banner-desc" style="color:var(--ink-muted);">Decisions, revision reminders, and inquiries logged with the NIJMR Editorial Office.</p>
          </div>
          <a href="#contact" class="btn-primary-burgundy" style="padding:9px 18px;font-size:13px;">New message ↗</a>
        </div>
      </div>
      <div class="card-surface stagger-item" style="--i:1;">
        ${state.db.messages.map((m, idx) => `
          <div class="info-box stagger-item" style="--i:${idx};margin-bottom:12px;border-left:4px solid var(--bg-burgundy);">
            <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--ink-soft);flex-wrap:wrap;gap:6px;">
              <span><strong>${esc(m.from)}</strong> &bull; Paper ${esc(m.paperId)}</span>
              <span>${esc(m.date)}</span>
            </div>
            <h4 style="margin:6px 0 4px;font-family:var(--font-display);font-size:16.5px;color:var(--bg-burgundy);">${esc(m.subject)}</h4>
            <p style="margin:0;color:var(--ink-muted);font-size:13.5px;line-height:1.55;">${esc(m.body)}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function statusClass(s) {
  return 'status-' + String(s || '').trim().toLowerCase().replace(/\s+/g, '-');
}

// ---------- INFORMATIONAL GUIDES & BLOGS ----------
function renderInfoPage(route) {
  const pages = {
    about: {
      eyebrow: 'THE JOURNAL',
      title: 'About NIJMR',
      desc: 'Nexoresha International Journal of Multidisciplinary Research (NIJMR) is a monthly, peer-reviewed, open-access scholarly journal dedicated to rigorous original research.',
      stats: [['4.8', 'Impact Factor'], ['21d', 'Avg. Decision'], ['CC BY 4.0', 'Open Access']],
      boxes: [
        { icon: '✦', title: 'Rigorous Peer Review', text: 'Every manuscript undergoes initial scope screening followed by double-blind evaluation by 2+ independent reviewers.' },
        { icon: '◈', title: 'Multidisciplinary Scope', text: 'Bridging Computer Science, Earth & Climate, Life Sciences, Applied Physics, and interdisciplinary innovation.', forest: true },
        { icon: '◎', title: 'Global Open Access', text: 'Immediate, barrier-free readership with persistent DOI assignment and institutional archiving.' },
        { icon: '▣', title: 'Author-First Workflow', text: 'Track every editorial stage online from initial submission to official PDF certificate download.', forest: true }
      ]
    },
    ugc: {
      eyebrow: 'ACCREDITATION & GOVERNANCE',
      title: 'UGC CARE approval',
      desc: 'NIJMR operates under COPE-aligned publishing ethics, transparent peer review, and editorial independence. Note: External registry verification is not connected in this local preview.',
      stats: [['COPE', 'Ethics Standard'], ['Double', 'Blind Review'], ['Monthly', 'Frequency']],
      boxes: [
        { icon: '✓', title: 'Peer-Review Transparency', text: 'Documented reviewer criteria, conflict-of-interest checks, and editorial decision records.' },
        { icon: '⚑', title: 'Preview Disclaimer', text: 'Live external UGC CARE listing lookup is disabled in this prototype environment.', forest: true }
      ]
    },
    indexing: {
      eyebrow: 'LICENSING & DISCOVERY',
      title: 'Approvals, licences & indexing',
      desc: 'All published articles are released under the Creative Commons Attribution 4.0 International (CC BY 4.0) license with structured scholarly metadata.',
      stats: [['CC BY 4.0', 'License'], ['DOI', 'Metadata'], ['ISSN', '2583-3480']],
      boxes: [
        { icon: '©', title: 'CC BY 4.0 Open License', text: 'Readers may share and adapt work freely with proper attribution to the original authors.' },
        { icon: '∞', title: 'Permanent DOI Links', text: 'Every article receives a persistent identifier for accurate academic citation.', forest: true },
        { icon: '▤', title: 'Structured OAI Metadata', text: 'Clean BibTeX/APA citation exports and downloadable archival PDFs.' },
        { icon: '◆', title: 'Plagiarism Screening', text: 'Mandatory similarity checks before manuscripts enter peer review.', forest: true }
      ]
    },
    areas: {
      eyebrow: 'DISCIPLINE DIRECTORY',
      title: 'Research areas',
      desc: 'NIJMR welcomes original research, review articles, case studies, and short communications across five core domains.',
      stats: [['5', 'Core Domains'], ['12+', 'Featured Papers'], ['Monthly', 'Issues']],
      boxes: [
        { icon: '⌘', title: 'Computer science', text: 'AI, graph neural networks, federated learning, distributed systems, and edge computing.', link: '#explore?area=Computer%20science' },
        { icon: '◐', title: 'Earth science', text: 'Urban heat mitigation, coastal ecology, hydrology, climate modeling, and aerosols.', forest: true, link: '#explore?area=Earth%20science' },
        { icon: '✿', title: 'Life sciences', text: 'Single-cell genomics, tissue regeneration, plant metabolomics, and systems biology.', link: '#explore?area=Life%20sciences' },
        { icon: '△', title: 'Physics', text: 'Photonics, thin-film optical sensing, quantum dot detectors, and layered media.', forest: true, link: '#explore?area=Physics' }
      ]
    },
    award: {
      eyebrow: 'ANNUAL RECOGNITION',
      title: 'Best research paper award',
      desc: 'Each volume year, the NIJMR Editorial Board honors one outstanding paper per discipline for originality, reproducibility, and impact.',
      stats: [['Yearly', 'Awards'], ['5', 'Categories'], ['PDF', 'Citation Cert']],
      boxes: [
        { icon: '★', title: 'Evaluation Criteria', text: 'Methodological rigor, reproducible artifacts, clarity of writing, and real-world significance.' },
        { icon: '◈', title: 'Winner Recognition', text: 'Featured spotlight on the NIJMR home page plus official Award Certificate of Excellence.', forest: true }
      ]
    },
    startJournal: {
      eyebrow: 'INSTITUTIONAL PARTNERSHIPS',
      title: 'How to start a new journal',
      desc: 'Academic societies and universities can partner with NexorPub to launch dedicated peer-reviewed journals with full editorial infrastructure.',
      stats: [['3-Portal', 'Platform'], ['RMS', 'Included'], ['DOI', 'Workflow']],
      boxes: [
        { icon: '01', title: 'Proposal & Scope', text: 'Define journal title, disciplines, publication frequency, and founding editorial board.' },
        { icon: '02', title: 'Platform Setup', text: 'Receive branded public portal, Reviewer Management System, and Editorial Admin.', forest: true },
        { icon: '03', title: 'Launch Inaugural Call', text: 'Publish Call for Papers, accept submissions, and mint DOIs for Volume 1, Issue 1.' }
      ]
    },
    books: {
      eyebrow: 'MONOGRAPHS & THESES',
      title: 'Publish a book, dissertation or thesis',
      desc: 'Authors and institutions may submit monographs, edited conference volumes, and doctoral dissertations for digital open-access distribution.',
      stats: [['ISBN', 'Support'], ['PDF', 'Archival'], ['Global', 'Access']],
      boxes: [
        { icon: '▤', title: 'Conference Proceedings', text: 'Bundled peer-reviewed proceedings volumes with individual article DOIs.' },
        { icon: '◈', title: 'Dissertations & Theses', text: 'Permanent archival showcase for graduate and doctoral research.', forest: true }
      ]
    },
    peer: {
      eyebrow: 'QUALITY ASSURANCE',
      title: 'Transparent peer review',
      desc: 'Every manuscript undergoes initial editorial screening followed by double-blind evaluation by at least two independent subject experts.',
      stats: [['Double', 'Blind'], ['2+', 'Reviewers'], ['21 Days', 'Avg. Decision']],
      boxes: [
        { icon: '01', title: 'Initial Screening', text: 'Scope, formatting, ethics disclosures, and similarity check within 3 days.' },
        { icon: '02', title: 'Reviewer Assignment', text: 'Matched with 2+ subject specialists from our global reviewer directory.', forest: true },
        { icon: '03', title: 'Editorial Decision', text: 'Accept, Minor Revision, Major Revision, or Decline with structured comments.' },
        { icon: '04', title: 'Production & DOI', text: 'Accepted papers complete forms and publish with DOI & certificates.', forest: true }
      ]
    },
    guide: {
      eyebrow: 'MANUSCRIPT PREPARATION',
      title: 'Author guidelines',
      desc: 'Prepare your manuscript cleanly for double-blind peer review using the formatting specifications and official templates below.',
      stats: [['150–250', 'Abstract Words'], ['4–6', 'Keywords'], ['12 pt', 'Double Spaced']],
      boxes: [
        { icon: 'T', title: 'Typography & Layout', text: '12 pt serif/readable body, double-spaced, 1-inch margins, editable DOCX format.' },
        { icon: '¶', title: 'Structured Abstract', text: '150–250 words covering context, gap, method, and quantitative findings.', forest: true },
        { icon: '◎', title: 'Anonymized Review Copy', text: 'Remove author names, affiliations, and identifying grant IDs from the main file.' },
        { icon: '⊞', title: 'Figures & Citations', text: '300 DPI legible figures, editable tables, and consistent APA or IEEE references.', forest: true }
      ]
    },
    downloads: {
      eyebrow: 'OFFICIAL TEMPLATES & FORMS',
      title: 'Downloads & forms',
      desc: 'Access official Word manuscript templates and post-acceptance declaration PDFs directly from our portal.',
      stats: [['DOCX', 'Template'], ['2 PDFs', 'Author Forms'], ['Free', 'Instant']],
      downloads: true,
      boxes: [
        { icon: 'W', title: 'Manuscript Template', text: 'Pre-formatted NIJMR-Manuscript.docx with sections, headings, and style cues.' },
        { icon: 'U', title: 'Undertaking Form', text: 'Originality declaration signed by corresponding author after acceptance.', forest: true },
        { icon: '©', title: 'Copyright Agreement', text: 'CC BY 4.0 open-access publishing license signed after acceptance.' }
      ]
    },
    policies: {
      eyebrow: 'ETHICS & INTEGRITY',
      title: 'Journal policies',
      desc: 'NIJMR enforces strict anti-plagiarism screening, COPE-aligned authorship standards, conflict-of-interest disclosures, and fair appeals.',
      stats: [['COPE', 'Aligned'], ['Zero', 'Plagiarism'], ['Fair', 'Appeals']],
      boxes: [
        { icon: '✓', title: 'Authorship & Originality', text: 'All listed authors must approve submission and certify unpublished original work.' },
        { icon: '⚖', title: 'Ethics & Disclosures', text: 'Declare funding sources, competing interests, and IRB/ethics approvals.', forest: true },
        { icon: '⇄', title: 'Appeals & Corrections', text: 'Authors may appeal editorial decisions with point-by-point methodological evidence.' },
        { icon: '⛨', title: 'Data Availability', text: 'Authors are encouraged to cite open repositories for code and datasets.', forest: true }
      ]
    },
    doi: {
      eyebrow: 'PERSISTENT IDENTIFIERS',
      title: 'Digital object identifier (DOI)',
      desc: 'Every accepted article is assigned a permanent DOI upon publication to ensure persistent citation, resolution, and scholarly indexing.',
      stats: [['10.5281', 'Prefix'], ['Included', 'In APC'], ['Lifetime', 'Link']],
      boxes: [
        { icon: '∞', title: 'Permanent Citation', text: 'Even if URLs move, DOI resolution reliably directs readers to your article.' },
        { icon: '★', title: 'Included in Fee', text: 'DOI registration is bundled with standard post-acceptance publication fees.', forest: true }
      ]
    },
    fees: {
      eyebrow: 'TRANSPARENT PRICING',
      title: 'Publication charges',
      desc: 'NIJMR charges zero submission fee. Article processing charges apply only after formal editorial acceptance.',
      stats: [['₹0', 'Submission Fee'], ['₹599', 'India APC'], ['US$40', 'International']],
      fees: true
    },
    india: {
      eyebrow: 'DOMESTIC AUTHORS',
      title: 'Charges for Indian authors',
      desc: 'Standard open-access publication fee for Indian corresponding authors is ₹599, inclusive of DOI registration and digital certificates.',
      stats: [['₹0', 'Submission'], ['₹599', 'Total APC'], ['All-In', 'DOI + Certs']],
      fees: true
    },
    international: {
      eyebrow: 'GLOBAL AUTHORS',
      title: 'International publication charges',
      desc: 'Standard open-access publication fee for international authors is US$40, payable online only after formal acceptance.',
      stats: [['$0', 'Submission'], ['US$40', 'Total APC'], ['CC BY 4.0', 'Open Access']],
      fees: true
    },
    printFees: {
      eyebrow: 'ADD-ON SERVICES',
      title: 'Print copies & DOI charges',
      desc: 'DOI registration and digital certificates are included in the standard publication fee. Optional bound print issues are available on request.',
      stats: [['Included', 'DOI Fee'], ['Included', 'Digital Certs'], ['Optional', 'Print Copy']],
      boxes: [
        { icon: '∞', title: 'DOI Registration', text: 'No extra cost—bundled automatically with every accepted manuscript.' },
        { icon: '▤', title: 'Bound Print Issue', text: 'Request hardcopy print editions through the Editorial Office after publication.', forest: true }
      ]
    },
    fast: {
      eyebrow: 'RAPID TURNAROUND',
      title: 'Fast publication',
      desc: 'Dedicated subject editors and structured reviewer reminders keep our average first decision around 21 days without sacrificing rigor.',
      stats: [['3 Days', 'Screening'], ['21 Days', 'Decision'], ['48 Hrs', 'Production']],
      boxes: [
        { icon: '01', title: 'Rapid Screening', text: 'Formatting and similarity checks completed within 3 business days.' },
        { icon: '02', title: 'Active Review Tracking', text: 'Automated reminders keep peer review on schedule.', forest: true },
        { icon: '03', title: 'Quick Publication', text: 'Accepted papers go live with DOI and PDF certificates within 48 hrs of forms.' }
      ]
    }
  };
  const info = pages[route] || pages.about;

  const sidebarLinks = [
    ['about', 'About NIJMR'],
    ['areas', 'Research areas'],
    ['peer', 'Transparent peer review'],
    ['guide', 'Author guidelines'],
    ['downloads', 'Downloads & templates'],
    ['fees', 'Publication charges'],
    ['policies', 'Journal policies'],
    ['doi', 'DOI information'],
    ['blogs', 'Editorial blogs']
  ];

  return `
    <div class="container page-section">
      <div class="page-hero-banner spotlight-card spotlight-dark stagger-item" style="--i:0;">
        <div class="banner-flex">
          <div style="max-width:680px;">
            <div class="banner-eyebrow">✦ ${esc(info.eyebrow)}</div>
            <h1 class="banner-title">${esc(info.title)}</h1>
            <p class="banner-desc">${esc(info.desc)}</p>
          </div>
          <div class="banner-stat-cluster">
            ${(info.stats || []).map(([v, l]) => `<div class="banner-stat-pill"><strong>${esc(v)}</strong><span>${esc(l)}</span></div>`).join('')}
          </div>
        </div>
      </div>

      <div class="home-split-grid">
        <div class="card-surface spotlight-card stagger-item" style="--i:1;">
          ${renderInfoCustomBody(route, info)}

          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:22px;padding-top:16px;border-top:1px solid var(--border-warm);">
            <a href="#submit" class="btn-primary-burgundy">Submit Manuscript ↗</a>
            <a href="#explore" class="btn-secondary-ivory">Explore Papers</a>
          </div>
        </div>

        <aside class="card-surface stagger-item" style="--i:2;">
          <div class="eyebrow">RELATED LINKS</div>
          <div style="display:flex;flex-direction:column;gap:4px;">
            ${sidebarLinks.map(([key, label]) => `
              <a class="dropdown-link" href="#${key}" style="${route===key?'background:var(--bg-ivory-deep);color:var(--bg-burgundy);font-weight:700;border-left:3px solid var(--bg-burgundy);':''}">${label}</a>
            `).join('')}
          </div>
        </aside>
      </div>
    </div>
  `;
}

function toggleGuideCheck(idx) {
  if (!state.guideChecks) state.guideChecks = {};
  state.guideChecks[idx] = !state.guideChecks[idx];
  const row = document.querySelector(`.checklist-row[data-idx="${idx}"]`);
  if (row) row.classList.toggle('checked', !!state.guideChecks[idx]);
  const total = 6;
  const done = Object.values(state.guideChecks).filter(Boolean).length;
  const pct = Math.round((done / total) * 100);
  const label = document.getElementById('guide-check-label');
  const bar = document.getElementById('guide-check-bar');
  if (label) label.textContent = `${done} / ${total} ready`;
  if (bar) bar.style.width = `${pct}%`;
}

function renderInfoCustomBody(route, info) {
  if (route === 'guide') {
    const checks = [
      'Author names, affiliations, and grant IDs removed for double-blind review',
      'Abstract is strictly between 150 and 250 words with quantitative findings',
      '4 to 6 concise subject keywords listed immediately below the abstract',
      '12 pt readable serif font, double-spaced, 1-inch margins on all sides',
      'All figures exported at 300 DPI+ with sequential captions and citations',
      'References formatted consistently in APA 7th or IEEE numbered style'
    ];
    const done = Object.values(state.guideChecks || {}).filter(Boolean).length;
    const pct = Math.round((done / checks.length) * 100);
    return `
      <div class="eyebrow">MANUSCRIPT PAGE BLUEPRINT</div>
      <h3 style="font-family:var(--font-display);font-size:19px;margin:2px 0 8px;color:var(--bg-burgundy);">Visual Formatting Anatomy</h3>
      <p style="font-size:13.5px;color:var(--ink-muted);margin:0 0 12px;">Follow this exact layout structure so your manuscript clears initial editorial screening on the first pass.</p>
      <div class="guide-blueprint-grid">
        <div class="ms-page-mockup" aria-label="Manuscript page layout mockup">
          <div class="ms-margin-guide">
            <span class="ms-margin-label">1-INCH MARGIN</span>
            <div class="ms-block">Title (16 pt Bold, ≤ 18 words)</div>
            <div class="ms-line" style="width:65%;margin-bottom:8px;"></div>
            <div class="ms-block alt">Abstract (150–250 words)</div>
            <div class="ms-line"></div>
            <div class="ms-line" style="width:92%;"></div>
            <div class="ms-line" style="width:84%;margin-bottom:8px;"></div>
            <div class="ms-block" style="background:#FAF5E9;border-left-color:#B68D40;color:#7A5820;">Keywords: 4–6 terms</div>
            <div class="ms-block">1. Introduction &amp; Methods</div>
            <div class="ms-line"></div>
            <div class="ms-line" style="width:95%;"></div>
            <div class="ms-line" style="width:76%;margin-bottom:8px;"></div>
            <div class="ms-block alt">Figures (300 DPI) &amp; Tables</div>
            <div class="ms-line" style="width:88%;margin-bottom:8px;"></div>
            <div class="ms-block">References (APA / IEEE)</div>
            <div class="ms-line" style="width:82%;"></div>
          </div>
        </div>
        <div style="min-width:0;overflow-x:auto;-webkit-overflow-scrolling:touch;">
          <table class="data-table" style="margin-top:0;">
            <thead>
              <tr><th>Section</th><th>Requirement</th><th>Target Limit</th></tr>
            </thead>
            <tbody>
              <tr><td><strong>File Format</strong></td><td>Editable Microsoft Word (.DOCX)</td><td>&le; 15 MB</td></tr>
              <tr><td><strong>Typography</strong></td><td>12 pt serif, double-spaced, A4/Letter</td><td>1-inch margins</td></tr>
              <tr><td><strong>Title</strong></td><td>Concise, descriptive, no abbreviations</td><td>8–18 words</td></tr>
              <tr><td><strong>Abstract</strong></td><td>Context, gap, method, key results</td><td>150–250 words</td></tr>
              <tr><td><strong>Body Text</strong></td><td>Original Research / Review / Brief</td><td>3,000–8,000 words</td></tr>
              <tr><td><strong>Anonymization</strong></td><td>Strip author metadata &amp; emails</td><td>Required</td></tr>
            </tbody>
          </table>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">
            <a href="/api/download/template" class="btn-primary-burgundy" style="padding:8px 16px;font-size:12.5px;">Download Word Template (.DOCX) ↓</a>
            <a href="#downloads" class="btn-secondary-ivory" style="padding:8px 14px;font-size:12.5px;">All Forms &amp; Templates</a>
          </div>
        </div>
      </div>

      <div class="eyebrow" style="margin-top:8px;">INTERACTIVE PRE-SUBMISSION CHECKLIST</div>
      <div class="checklist-box">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px;flex-wrap:wrap;">
          <strong style="font-size:14px;color:var(--bg-burgundy);">Verify before uploading your file</strong>
          <span id="guide-check-label" class="workflow-sla-pill">${done} / ${checks.length} ready</span>
        </div>
        <div class="speed-track" style="height:8px;margin-bottom:12px;">
          <div id="guide-check-bar" class="speed-fill" style="width:${pct}%;background:linear-gradient(90deg,#B68D40,#4A151B);animation:none;transition:width 0.3s ease;"></div>
        </div>
        ${checks.map((c, idx) => `
          <label class="checklist-row ${(state.guideChecks && state.guideChecks[idx]) ? 'checked' : ''}" data-idx="${idx}">
            <input type="checkbox" ${(state.guideChecks && state.guideChecks[idx]) ? 'checked' : ''} onchange="toggleGuideCheck(${idx})" />
            <span>${esc(c)}</span>
          </label>
        `).join('')}
      </div>
    `;
  }

  if (route === 'peer') {
    const stages = [
      { day: 'Day 1', title: 'Submission', desc: 'Manuscript uploaded & assigned Paper ID.', cls: '' },
      { day: 'Day 3', title: 'Screening', desc: 'Scope, ethics & plagiarism similarity check.', cls: 'forest' },
      { day: 'Days 4–17', title: 'Blind Review', desc: 'Evaluated independently by 2+ specialists.', cls: '' },
      { day: 'Day 21', title: 'Decision', desc: 'Accept, Revise, or Decline with feedback.', cls: 'forest' },
      { day: 'Within 48h', title: 'Publish & DOI', desc: 'Live open-access article & PDF certificate.', cls: '' }
    ];
    return `
      <div class="eyebrow">END-TO-END REVIEW FLOWCHART</div>
      <h3 style="font-family:var(--font-display);font-size:19px;margin:2px 0 8px;color:var(--bg-burgundy);">5-Stage Double-Blind Peer Review</h3>
      <div class="flow-diagram">
        ${stages.map((s) => `
          <div class="flow-node ${s.cls}">
            <span class="flow-day">${esc(s.day)}</span>
            <h4>${esc(s.title)}</h4>
            <p>${esc(s.desc)}</p>
          </div>
        `).join('')}
      </div>

      <div class="eyebrow" style="margin-top:20px;">IDENTITY SEPARATION ARCHITECTURE</div>
      <div class="blind-shield-grid">
        <div class="info-box" style="margin:0;">
          <div class="info-box-icon">A</div>
          <h4>Author Identity Masked</h4>
          <p>Reviewers never see author names, affiliations, emails, or grant identifiers during evaluation.</p>
        </div>
        <div class="shield-hub">
          <div style="font-size:18px;margin-bottom:4px;">⛨</div>
          <div>Editorial</div>
          <div style="color:#E8C77B;">Firewall</div>
        </div>
        <div class="info-box" style="margin:0;">
          <div class="info-box-icon forest">R</div>
          <h4>Reviewer Identity Masked</h4>
          <p>Authors receive constructive, rubric-scored comments without revealing referee identities.</p>
        </div>
      </div>

      <div class="info-box-grid" style="margin-top:16px;">
        ${(info.boxes || []).map((b) => `
          <div class="info-box">
            <div class="info-box-icon ${b.forest ? 'forest' : ''}">${b.icon}</div>
            <h4>${esc(b.title)}</h4>
            <p>${esc(b.text)}</p>
          </div>
        `).join('')}
      </div>
    `;
  }

  if (route === 'about') {
    const journals = [
      { name: 'Computing Frontiers', desc: 'AI, GNNs, distributed & edge systems' },
      { name: 'Earth & Climate', desc: 'Hydrology, urban heat & ecology' },
      { name: 'Molecular Systems', desc: 'Genomics, regeneration & bio-systems' },
      { name: 'Applied Physics', desc: 'Photonics, thin-film & quantum sensing' }
    ];
    return `
      <div class="eyebrow">UMBRELLA EDITORIAL ARCHITECTURE</div>
      <h3 style="font-family:var(--font-display);font-size:19px;margin:2px 0 10px;color:var(--bg-burgundy);">One Flagship Journal &bull; Four Specialist Imprints</h3>
      <div style="background:linear-gradient(135deg,#3E0F15,#26070B);border:1px solid rgba(201,162,84,0.45);border-radius:14px;padding:18px 20px;color:#FAF8F5;display:flex;align-items:center;gap:14px;margin-bottom:14px;">
        <div class="journal-emblem-badge" style="background:rgba(201,162,84,0.16);">${getJournalSymbol('NIJMR')}</div>
        <div>
          <div style="font-size:10.5px;font-weight:800;letter-spacing:0.1em;color:#E8C77B;">FLAGSHIP PORTAL &bull; ISSN: 2583-3480</div>
          <div style="font-family:var(--font-display);font-size:17px;font-weight:800;">Nexoresha International Journal of Multidisciplinary Research</div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-bottom:22px;">
        ${journals.map((j) => `
          <a href="#explore" class="info-box" style="display:flex;flex-direction:row;align-items:center;gap:12px;padding:14px;">
            <div class="journal-emblem-badge" style="background:${journalThumbColor(j.name)};width:40px;height:40px;">${getJournalSymbol(j.name)}</div>
            <div>
              <h4 style="margin:0 0 2px;font-size:13.5px;">${esc(j.name)}</h4>
              <p style="margin:0;font-size:12px;">${esc(j.desc)}</p>
            </div>
          </a>
        `).join('')}
      </div>

      <div class="eyebrow">CORE EDITORIAL PILLARS</div>
      <div class="info-box-grid">
        ${(info.boxes || []).map((b) => `
          <div class="info-box">
            <div class="info-box-icon ${b.forest ? 'forest' : ''}">${b.icon}</div>
            <h4>${esc(b.title)}</h4>
            <p>${esc(b.text)}</p>
          </div>
        `).join('')}
      </div>
    `;
  }

  if (route === 'fees' || route === 'india' || route === 'international') {
    const breakdown = [
      ['Peer Review & Screening Infrastructure', 35, '#4A151B'],
      ['DOI Minting & Indexing Metadata', 25, '#B68D40'],
      ['Copyediting & Archival Typesetting', 25, '#1D3C2B'],
      ['Open-Access Hosting & Preservation', 15, '#6B5E59']
    ];
    return `
      <div class="eyebrow">FEE COMPARISON (AFTER ACCEPTANCE ONLY)</div>
      <div class="fee-grid">
        <div class="fee-card">
          <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:var(--gold);">INDIAN AUTHORS</div>
          <div class="fee-price">₹599</div>
          <p style="font-size:13px;color:var(--ink-muted);margin:0 0 14px;">Includes DOI registration, open-access hosting, PDF article &amp; certificates.</p>
          <a href="#payOnline" onclick="state.payRegion='India'" class="btn-primary-burgundy" style="padding:8px 16px;font-size:12.5px;">Pay India Fee →</a>
        </div>
        <div class="fee-card featured">
          <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:#E8C77B;">INTERNATIONAL AUTHORS</div>
          <div class="fee-price">US$40</div>
          <p style="font-size:13px;color:#DCE8E0;margin:0 0 14px;">Includes DOI registration, open-access hosting, PDF article &amp; certificates.</p>
          <a href="#payOnline" onclick="state.payRegion='International'" class="btn-ci-explore">Pay International Fee →</a>
        </div>
      </div>

      <div class="eyebrow" style="margin-top:22px;">HOW YOUR APC IS ALLOCATED</div>
      <div class="speed-bar-box">
        ${breakdown.map(([label, pct, color]) => `
          <div class="speed-row">
            <div class="speed-meta">
              <span>${esc(label)}</span>
              <span style="color:${color};font-variant-numeric:tabular-nums;">${pct}%</span>
            </div>
            <div class="speed-track">
              <div class="speed-fill" style="width:${pct}%;background:${color};"></div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  if (route === 'areas') {
    const allPapers = state.db.papers || [];
    const matrix = [
      { area: 'Computer science', journal: 'Computing Frontiers', tags: ['AI & ML', 'Graph Networks', 'Edge Systems'] },
      { area: 'Earth science', journal: 'Earth & Climate', tags: ['Urban Heat', 'Hydrology', 'Climate'] },
      { area: 'Life sciences', journal: 'Molecular Systems', tags: ['Genomics', 'Biomedicine', 'Ecology'] },
      { area: 'Physics', journal: 'Applied Physics', tags: ['Photonics', 'Thin Films', 'Quantum'] },
      { area: 'Multidisciplinary', journal: 'NIJMR', tags: ['Policy', 'Sustainability', 'Education'] }
    ];
    return `
      <div class="eyebrow">5-DISCIPLINE VISUAL MATRIX</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px;margin-top:10px;">
        ${matrix.map((m) => {
          const count = allPapers.filter((p) => p.area === m.area).length;
          return `
            <a href="#explore?area=${encodeURIComponent(m.area)}" class="info-box interactive-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
              <div>
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
                  <div class="journal-emblem-badge" style="background:${journalThumbColor(m.journal)};width:40px;height:40px;">${getJournalSymbol(m.journal)}</div>
                  <span class="workflow-sla-pill">${count} ${count === 1 ? 'paper' : 'papers'}</span>
                </div>
                <h4 style="margin:0 0 4px;">${esc(m.area)}</h4>
                <div style="font-size:11.5px;color:var(--ink-soft);margin-bottom:8px;">Imprint: <strong>${esc(m.journal)}</strong></div>
                <div style="display:flex;gap:5px;flex-wrap:wrap;">
                  ${m.tags.map((t) => `<span class="workflow-tag">${esc(t)}</span>`).join('')}
                </div>
              </div>
              <span style="font-size:12px;font-weight:700;color:var(--bg-burgundy);">Browse discipline →</span>
            </a>
          `;
        }).join('')}
      </div>
    `;
  }

  if (route === 'downloads') {
    const docs = [
      { badge: 'DOCX', cls: '', title: 'Manuscript Template', desc: 'Pre-styled Word file with headings, margin guides & citation samples.', href: '/api/download/template', btn: 'Download .DOCX ↓' },
      { badge: 'PDF', cls: 'pdf', title: 'Undertaking Form', desc: 'Originality & authorship declaration required after formal acceptance.', href: '/api/download/form/undertaking', btn: 'Download PDF ↓' },
      { badge: 'PDF', cls: 'pdf', title: 'Copyright Agreement', desc: 'CC BY 4.0 open-access publishing license for accepted manuscripts.', href: '/api/download/form/copyright', btn: 'Download PDF ↓' }
    ];
    return `
      <div class="eyebrow">OFFICIAL DOCUMENT SHELF</div>
      <div class="doc-shelf-grid">
        ${docs.map((d) => `
          <div class="doc-card">
            <div>
              <div class="doc-sheet">
                <span class="doc-badge ${d.cls}">${esc(d.badge)}</span>
                <div>
                  <div class="ms-line" style="width:100%;"></div>
                  <div class="ms-line" style="width:76%;"></div>
                  <div class="ms-line" style="width:88%;"></div>
                </div>
              </div>
              <h4 style="font-family:var(--font-display);font-size:15px;margin:0 0 6px;color:var(--bg-burgundy);">${esc(d.title)}</h4>
              <p style="font-size:12.5px;color:var(--ink-muted);margin:0 0 14px;line-height:1.45;">${esc(d.desc)}</p>
            </div>
            <a href="${d.href}" class="btn-secondary-ivory" style="padding:7px 12px;font-size:12px;text-align:center;">${esc(d.btn)}</a>
          </div>
        `).join('')}
      </div>
      <div class="info-box" style="display:flex;flex-direction:row;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;background:#EEF4F0;border-color:#C7DCD0;">
        <div>
          <span class="doc-badge cert" style="margin-bottom:6px;">CERTIFICATES</span>
          <h4 style="margin:0 0 2px;">Looking for a published certificate?</h4>
          <p style="margin:0;font-size:12.5px;">Search by Paper ID or DOI to download official author certificates &amp; acceptance letters.</p>
        </div>
        <a href="#certs" class="btn-primary-burgundy" style="padding:8px 16px;font-size:12.5px;">Find Certificates →</a>
      </div>
    `;
  }

  if (route === 'fast') {
    return `
      <div class="eyebrow">TURNAROUND SPEED COMPARISON</div>
      <h3 style="font-family:var(--font-display);font-size:19px;margin:2px 0 8px;color:var(--bg-burgundy);">Standard Journal vs. NIJMR Rapid Track</h3>
      <div class="speed-bar-box">
        <div class="speed-row">
          <div class="speed-meta">
            <span>Traditional Print/Online Journal</span>
            <span style="color:#8A7C76;">90–120 days avg.</span>
          </div>
          <div class="speed-track">
            <div class="speed-fill" style="width:96%;background:#B5A99D;"></div>
          </div>
        </div>
        <div class="speed-row">
          <div class="speed-meta">
            <span style="color:#4A151B;">NIJMR Rapid Double-Blind Track</span>
            <span style="color:#1D3C2B;">~21 days avg.</span>
          </div>
          <div class="speed-track">
            <div class="speed-fill" style="width:22%;background:linear-gradient(90deg,#1D3C2B,#B68D40);"></div>
          </div>
        </div>
      </div>

      <div class="eyebrow">3-STAGE RAPID SCHEDULE</div>
      <div class="info-box-grid">
        ${(info.boxes || []).map((b) => `
          <div class="info-box">
            <div class="info-box-icon ${b.forest ? 'forest' : ''}">${b.icon}</div>
            <h4>${esc(b.title)}</h4>
            <p>${esc(b.text)}</p>
          </div>
        `).join('')}
      </div>
    `;
  }

  if (route === 'doi') {
    return `
      <div class="eyebrow">DOI ANATOMY &amp; RESOLUTION</div>
      <h3 style="font-family:var(--font-display);font-size:19px;margin:2px 0 8px;color:var(--bg-burgundy);">How Every NIJMR DOI Is Constructed</h3>
      <div class="doi-anatomy">
        <div class="doi-part">
          <div class="doi-code">https://doi.org/</div>
          <div class="doi-label">Global Resolver Proxy URL</div>
        </div>
        <div class="doi-part gold">
          <div class="doi-code">10.5281</div>
          <div class="doi-label">NIJMR / Registry Prefix</div>
        </div>
        <div class="doi-part forest">
          <div class="doi-code">/nijmr.2026.81204</div>
          <div class="doi-label">Journal &bull; Year &bull; Vol/Issue/ID</div>
        </div>
      </div>
      <div class="info-box-grid">
        ${(info.boxes || []).map((b) => `
          <div class="info-box">
            <div class="info-box-icon ${b.forest ? 'forest' : ''}">${b.icon}</div>
            <h4>${esc(b.title)}</h4>
            <p>${esc(b.text)}</p>
          </div>
        `).join('')}
      </div>
    `;
  }

  return `
    ${info.boxes ? `
      <div class="eyebrow">KEY DETAILS</div>
      <div class="info-box-grid">
        ${info.boxes.map((b) => `
          <${b.link ? `a href="${b.link}"` : 'div'} class="info-box" style="display:block;">
            <div class="info-box-icon ${b.forest ? 'forest' : ''}">${b.icon}</div>
            <h4>${esc(b.title)}</h4>
            <p>${esc(b.text)}</p>
          </${b.link ? 'a' : 'div'}>
        `).join('')}
      </div>
    ` : ''}
  `;
}

function renderBlogs() {
  return `
    <div class="container page-section">
      <div class="page-hero-banner ivory spotlight-card stagger-item" style="--i:0;">
        <div class="banner-eyebrow">✦ EDITORIAL INSIGHTS</div>
        <h1 class="banner-title" style="color:var(--bg-burgundy);">NIJMR Blogs</h1>
        <p class="banner-desc" style="color:var(--ink-muted);">Guides, tips, and behind-the-scenes editorial advice to help researchers write, revise, and publish stronger papers.</p>
      </div>
      <div class="quick-cards-grid" style="margin-top:0;">
        ${state.db.blogs.map((b, idx) => `
          <div class="card-surface interactive-card spotlight-card stagger-item" style="--i:${idx};display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <div class="blog-cover ${idx===1?'v2':idx===2?'v3':''}">
                <span style="font-size:10px;font-weight:800;letter-spacing:0.1em;color:#E8C77B;">${esc(b.readTime.toUpperCase())}</span>
                <div style="font-family:var(--font-display);font-size:17px;font-weight:800;line-height:1.2;">${esc(b.title)}</div>
              </div>
              <div style="font-size:12px;color:var(--ink-soft);margin-bottom:8px;">By <strong>${esc(b.author)}</strong> &bull; ${esc(b.date)}</div>
              <p style="font-size:13.5px;color:var(--ink-muted);margin:0 0 16px;">${esc(b.excerpt)}</p>
            </div>
            <a href="#${b.id}" class="filter-pill" style="align-self:flex-start;">Read article →</a>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderBlogPost(id) {
  const b = state.db.blogs.find((x) => x.id === id) || state.db.blogs[0];
  return `
    <div class="container page-section" style="max-width:800px;">
      <a href="#blogs" class="filter-pill" style="margin-bottom:16px;">← All blogs</a>
      <div class="card-surface spotlight-card stagger-item" style="--i:0;">
        <div class="eyebrow">${esc(b.date)} &bull; ${esc(b.author)} &bull; ${esc(b.readTime)}</div>
        <h1 class="section-title" style="margin:8px 0 18px;">${esc(b.title)}</h1>
        ${b.content.map((p) => `<p style="font-size:15.5px;line-height:1.8;color:var(--ink-muted);">${esc(p)}</p>`).join('')}
        <div class="info-box" style="margin-top:24px;border-left:4px solid var(--gold);">
          <h4>Ready to submit your manuscript?</h4>
          <p style="margin-bottom:12px;">Follow our formatting checklist and submit directly through the NIJMR portal.</p>
          <a href="#submit" class="btn-primary-burgundy" style="padding:8px 16px;font-size:13px;">Submit Manuscript ↗</a>
        </div>
      </div>
    </div>
  `;
}

function renderContact() {
  return `
    <div class="container page-section" style="max-width:980px;">
      <div class="page-hero-banner ivory spotlight-card stagger-item" style="--i:0;">
        <div class="banner-eyebrow">✦ EDITORIAL OFFICE</div>
        <h1 class="banner-title" style="color:var(--bg-burgundy);">Contact the editor</h1>
        <p class="banner-desc" style="color:var(--ink-muted);">Have a question about peer review, publication fees, or certificates? Send a message directly to the Editorial Inbox.</p>
      </div>
      <div class="home-split-grid">
        <div class="card-surface spotlight-card stagger-item" style="--i:1;">
          <div class="form-group"><label class="form-label">Paper ID (optional)</label><input id="c-pid" class="input-control" placeholder="e.g. NP-2648" /></div>
          <div class="form-group"><label class="form-label">Subject</label><input id="c-sub" class="input-control" placeholder="Status inquiry or editorial question" /></div>
          <div class="form-group"><label class="form-label">Message</label><textarea id="c-msg" class="input-control" rows="5" placeholder="Write your message here..."></textarea></div>
          <button class="btn-primary-burgundy" onclick="sendContact()">Send message ↗</button>
        </div>
        <aside style="display:flex;flex-direction:column;gap:14px;">
          <div class="info-box stagger-item" style="--i:2;"><div class="info-box-icon">✉</div><h4>Editorial Response SLA</h4><p>Most author inquiries receive a response within 1–2 business days.</p></div>
          <div class="info-box stagger-item" style="--i:3;"><div class="info-box-icon forest">◎</div><h4>Status Queries</h4><p>Check real-time review progress first on the <a href="#lookup" style="color:var(--bg-burgundy);font-weight:700;">Track Paper</a> page.</p></div>
          <div class="info-box stagger-item" style="--i:4;"><div class="info-box-icon">?</div><h4>Quick Answers</h4><p>Browse our interactive <a href="#help" style="color:var(--bg-burgundy);font-weight:700;">Help &amp; FAQ</a> accordion.</p></div>
        </aside>
      </div>
    </div>
  `;
}

async function sendContact() {
  try {
    await api('/api/contact', {
      method: 'POST',
      body: JSON.stringify({
        paperId: document.getElementById('c-pid').value,
        subject: document.getElementById('c-sub').value,
        message: document.getElementById('c-msg').value
      })
    });
    await refreshDb();
    toast('Message logged in Editorial Inbox.');
    navigate('messages');
  } catch (err) { toast(err.message); }
}

function renderHelp() {
  const faqs = [
    ['How long does peer review take?', 'NIJMR averages 21 days from submission to initial editorial decision. Initial scope and similarity screening completes within 3 business days.'],
    ['Are there submission fees?', 'No. Article processing charges (₹599 for Indian authors / US$40 for international authors) apply only after formal editorial acceptance.'],
    ['How do I track my manuscript?', 'Use your NP-xxxx Paper ID or 6-digit Registration ID on the Track Submission page to view live progress and editor updates.'],
    ['Where do I get my publication certificate?', 'Once published, visit Certificates, enter your Paper ID, preview your certificate live, and download PDF certificates for all co-authors.'],
    ['Can I submit a revised manuscript online?', 'Yes. When your status shows Revision, click Submit Revision directly inside the Tracking Timeline to upload your revised file and response letter.']
  ];
  return `
    <div class="container page-section" style="max-width:880px;">
      <div class="page-hero-banner spotlight-card spotlight-dark stagger-item" style="--i:0;">
        <div class="banner-eyebrow">✦ SUPPORT &amp; KNOWLEDGE BASE</div>
        <h1 class="banner-title">Help &amp; FAQ</h1>
        <p class="banner-desc">Click any question below to expand the answer, or contact the Editorial Office directly.</p>
      </div>
      <div class="stagger-item" style="--i:1;">
        ${faqs.map(([q, a], idx) => `
          <details class="faq-item" ${idx===0?'open':''}>
            <summary><span>${q}</span><span class="faq-chevron">+</span></summary>
            <div class="faq-body">${a}</div>
          </details>
        `).join('')}
      </div>
    </div>
  `;
}

function renderSitemap() {
  const groups = [
    ['Explore', [['Home','home'],['Explore papers','explore'],['Current issue','current'],['Issue archive','archive'],['Journals','journals'],['Call for papers','call']]],
    ['Author Workspace', [['Submit paper','submit'],['Author portal','mine'],['Track paper','lookup'],['Pay fees online','payOnline'],['Certificates','certs'],['Saved papers','saved']]],
    ['Editorial & RMS', [['Editorial board','board'],['Join as reviewer','join'],['Reviewer login (RMS)','rms'],['Editorial admin','admin']]]
  ];
  return `
    <div class="container page-section">
      <div class="eyebrow">DIRECTORY</div>
      <h1 class="section-title" style="margin-bottom:20px;">Site map</h1>
      <div class="quick-cards-grid">
        ${groups.map(([title, links]) => `
          <div class="card-surface">
            <h3 style="font-family:var(--font-serif);font-size:22px;margin:0 0 12px;">${title}</h3>
            ${links.map(([lbl, r]) => `<a class="dropdown-link" href="#${r}">${lbl}</a>`).join('')}
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderMobileMenu() {
  const savedCount = (state.db.savedIds || []).length;
  const msgCount = (state.db.messages || []).length;
  const sections = [
    {
      heading: 'DISCOVER RESEARCH',
      links: [
        { label: 'Journal Home', route: 'home', tag: '' },
        { label: 'Explore Papers', route: 'explore', tag: `${(state.db.papers || []).length}` },
        { label: 'Current Issue', route: 'current', tag: 'Vol. 8' },
        { label: 'Issue Archive', route: 'archive', tag: '' },
        { label: 'Specialist Journals', route: 'journals', tag: '4' },
        { label: 'Call for Papers', route: 'call', tag: 'Open', hot: true },
        { label: 'Research Areas', route: 'areas', tag: '' }
      ]
    },
    {
      heading: 'FOR AUTHORS',
      links: [
        { label: 'Author Guidelines', route: 'guide', tag: 'Blueprint' },
        { label: 'Peer Review Process', route: 'peer', tag: '21d' },
        { label: 'Downloads & Forms', route: 'downloads', tag: 'DOCX' },
        { label: 'Publication Charges', route: 'fees', tag: '₹599' },
        { label: 'DOI Information', route: 'doi', tag: '' },
        { label: 'Fast Publication', route: 'fast', tag: '' },
        { label: 'My Papers & Dashboard', route: 'mine', tag: '' },
        { label: 'Saved Papers', route: 'saved', tag: savedCount > 0 ? String(savedCount) : '' },
        { label: 'Messages', route: 'messages', tag: msgCount > 0 ? String(msgCount) : '' },
        { label: 'Certificates', route: 'certs', tag: 'PDF' }
      ]
    },
    {
      heading: 'EDITORIAL & GOVERNANCE',
      links: [
        { label: 'About NIJMR', route: 'about', tag: '' },
        { label: 'Editorial Board', route: 'board', tag: '' },
        { label: 'Reviewer Roles', route: 'roles', tag: '' },
        { label: 'Join as Reviewer', route: 'join', tag: '' },
        { label: 'Journal Policies', route: 'policies', tag: '' },
        { label: 'Editorial Blogs', route: 'blogs', tag: '' },
        { label: 'Contact & Help', route: 'contact', tag: '' }
      ]
    }
  ];

  return `
    <div class="container mobile-menu-shell">
      <div class="mobile-menu-panel stagger-item" style="--i:0;">
        <div class="mm-head">
          <div class="mm-brand">
            <div class="brand-crest" style="width:36px;height:36px;">${ICONS.crest}</div>
            <div>
              <div class="mm-brand-title">NIJMR</div>
              <div class="mm-brand-sub">ISSN: 2583-3480 &bull; Open Access</div>
            </div>
          </div>
          <a href="#home" class="mm-close" aria-label="Close navigation menu">✕</a>
        </div>

        <button type="button" class="mm-search-bar" onclick="openSearchModal()">
          ${ICONS.search}
          <span>Search papers, authors, DOIs…</span>
        </button>

        <div class="mm-primary-actions">
          <a href="#submit" class="btn-primary-burgundy mm-cta">Submit Manuscript ↗</a>
          <a href="#lookup" class="btn-secondary-ivory mm-cta">Track Submission</a>
        </div>

        <div class="mm-sections">
          ${sections.map((sec) => `
            <div class="mm-group">
              <div class="mm-group-title">${esc(sec.heading)}</div>
              <div class="mm-link-grid">
                ${sec.links.map((item) => `
                  <a href="#${item.route}" class="mm-link-card">
                    <span class="mm-link-label">${esc(item.label)}</span>
                    <span class="mm-link-right">
                      ${item.tag ? `<span class="mm-badge ${item.hot ? 'hot' : ''}">${esc(item.tag)}</span>` : ''}
                      <span class="mm-chevron">›</span>
                    </span>
                  </a>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>

        <div class="mm-portals">
          <div class="mm-group-title" style="color:#E8C77B;margin-bottom:8px;">STAFF &amp; REFEREE PORTALS</div>
          <div class="mm-portal-grid">
            <a href="#rms" class="mm-portal-btn">
              <strong>RMS Login</strong>
              <span>Reviewer workspace</span>
            </a>
            <a href="#admin" class="mm-portal-btn">
              <strong>Editorial Admin</strong>
              <span>Decisions &amp; publishing</span>
            </a>
          </div>
        </div>

        <div class="mm-foot">
          <span>✦ Peer-Reviewed</span>
          <span>&bull;</span>
          <span>CC BY 4.0</span>
          <span>&bull;</span>
          <span>Monthly</span>
        </div>
      </div>
    </div>
  `;
}

// ---------- REVIEWER MANAGEMENT SYSTEM (RMS) ----------
function getInitials(name) {
  return String(name || 'N').replace(/^(Prof\.|Dr\.|Mr\.|Ms\.)\s*/i, '').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

function renderBoard() {
  return `
    <div class="container page-section">
      <div class="page-hero-banner spotlight-card spotlight-dark stagger-item" style="--i:0;">
        <div class="banner-flex">
          <div>
            <div class="banner-eyebrow">✦ GOVERNANCE &amp; SCHOLARLY OVERSIGHT</div>
            <h1 class="banner-title">Editorial board</h1>
            <p class="banner-desc">International editors and domain specialists guiding double-blind peer review across NIJMR journals.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <a href="#rms" class="btn-ci-explore">Log in to RMS</a>
            <a href="#join" class="btn-ci-explore" style="background:rgba(201,162,84,0.22);border-color:#E8C77B;">Join as a reviewer ↗</a>
          </div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:18px;">
        ${state.db.editorialBoard.map((b, idx) => `
          <div class="card-surface interactive-card spotlight-card stagger-item" style="--i:${idx};">
            <div class="board-avatar ${idx % 2 ? 'forest' : ''}">${getInitials(b.name)}</div>
            <div class="eyebrow">${esc(b.title)}</div>
            <h3 style="font-family:var(--font-display);font-size:19px;font-weight:800;margin:4px 0 6px;color:var(--bg-burgundy);">${esc(b.name)}</h3>
            <div style="font-size:13px;color:var(--ink-muted);font-weight:500;">${esc(b.area)}</div>
            <div style="font-size:12px;color:var(--ink-soft);margin-top:6px;">${esc(b.affiliation)}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderRoles() {
  return `
    <div class="container page-section" style="max-width:980px;">
      <div class="page-hero-banner spotlight-card spotlight-dark stagger-item" style="--i:0;">
        <div class="banner-flex">
          <div>
            <div class="banner-eyebrow">✦ PEER REVIEWER PROGRAMME</div>
            <h1 class="banner-title">Reviewer roles &amp; benefits</h1>
            <p class="banner-desc">How NIJMR reviewers uphold research integrity, deliver constructive evaluations, and earn academic recognition.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <a href="#join" class="btn-ci-explore" style="background:rgba(201,162,84,0.22);border-color:#E8C77B;">Apply as Reviewer ↗</a>
            <a href="#rms" class="btn-ci-explore">Log in to RMS</a>
          </div>
        </div>
      </div>
      <div class="info-box-grid cols-3 stagger-item" style="--i:1;">
        <div class="info-box"><div class="info-box-icon">01</div><h4>Accepting Invitations</h4><p>Respond within 3 days based on expertise and disclose any potential conflicts of interest.</p></div>
        <div class="info-box"><div class="info-box-icon forest">02</div><h4>Constructive Reports</h4><p>Evaluate novelty, methodology, reproducibility, clarity, and ethical compliance within 14 days.</p></div>
        <div class="info-box"><div class="info-box-icon">03</div><h4>Benefits &amp; Certificates</h4><p>Receive annual Reviewer Recognition Certificates, board promotion pathways, and APC waivers.</p></div>
      </div>
    </div>
  `;
}

function renderJoinReviewer() {
  return `
    <div class="container page-section" style="max-width:860px;">
      <div class="page-hero-banner forest spotlight-card spotlight-dark stagger-item" style="--i:0;">
        <div class="banner-eyebrow">✦ REVIEWER MANAGEMENT SYSTEM (RMS)</div>
        <h1 class="banner-title">Join as a reviewer</h1>
        <p class="banner-desc">Contribute to rigorous open-access scholarship and earn official reviewer recognition certificates.</p>
      </div>
      <div class="info-box-grid cols-3 stagger-item" style="--i:1;margin-bottom:20px;">
        <div class="info-box"><div class="info-box-icon">★</div><h4>Recognition</h4><p>Annual reviewer certificates and editorial board pathway.</p></div>
        <div class="info-box"><div class="info-box-icon forest">◈</div><h4>Early Access</h4><p>Engage with frontier research in your specialty domain.</p></div>
        <div class="info-box"><div class="info-box-icon">◎</div><h4>Flexible Load</h4><p>Accept or decline review invitations based on your schedule.</p></div>
      </div>
      <div class="card-surface spotlight-card stagger-item" style="--i:2;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:8px;">
          <span class="eyebrow" style="margin:0;">APPLICATION FORM</span>
          <button type="button" class="ag-pill-btn" onclick="fillSampleReviewer()">Fill sample details</button>
        </div>
        <div class="form-grid">
          <div class="form-group"><label class="form-label">Full name</label><input id="jr-name" class="input-control" /></div>
          <div class="form-group"><label class="form-label">Institutional email</label><input id="jr-email" class="input-control" /></div>
          <div class="form-group"><label class="form-label">University or organisation</label><input id="jr-aff" class="input-control" /></div>
          <div class="form-group"><label class="form-label">Research area</label>
            <select id="jr-area" class="input-control">
              <option>Computer science</option><option>Earth science</option><option>Life sciences</option><option>Physics</option><option>Multidisciplinary</option>
            </select>
          </div>
        </div>
        <div class="form-group"><label class="form-label">Expertise &amp; research experience</label><textarea id="jr-exp" class="input-control" rows="3"></textarea></div>
        <div class="form-group"><label class="form-label">ORCID or profile link</label><input id="jr-orcid" class="input-control" placeholder="https://orcid.org/0000-..." /></div>
        <label style="display:flex;gap:10px;align-items:center;margin:14px 0 18px;padding:12px;background:var(--bg-ivory);border-radius:10px;font-size:13px;">
          <input type="checkbox" id="jr-conf" checked />
          <span>I agree to uphold double-blind confidentiality and ethical review guidelines.</span>
        </label>
        <button class="btn-primary-burgundy" onclick="submitReviewerApp()">Submit application ↗</button>
      </div>
    </div>
  `;
}

function fillSampleReviewer() {
  document.getElementById('jr-name').value = 'Dr. Siddharth Mehta';
  document.getElementById('jr-email').value = 's.mehta@iisc.example.edu';
  document.getElementById('jr-aff').value = 'Indian Institute of Science';
  document.getElementById('jr-area').value = 'Computer science';
  document.getElementById('jr-exp').value = 'Distributed systems, graph neural networks, and sustainable edge computing (12+ published papers).';
  document.getElementById('jr-orcid').value = 'https://orcid.org/0000-0002-1825-0097';
  toast('Sample reviewer details filled.');
}

async function submitReviewerApp() {
  try {
    await api('/api/reviewers/apply', {
      method: 'POST',
      body: JSON.stringify({
        name: document.getElementById('jr-name').value,
        email: document.getElementById('jr-email').value,
        affiliation: document.getElementById('jr-aff').value,
        area: document.getElementById('jr-area').value,
        expertise: document.getElementById('jr-exp').value,
        orcid: document.getElementById('jr-orcid').value
      })
    });
    await refreshDb();
    toast('Reviewer application submitted!');
    navigate('board');
  } catch (err) { toast(err.message); }
}

function renderRmsLogin() {
  const profiles = [
    { name: 'Anya Rao', role: 'Associate editor • CS' },
    { name: 'Leo Kim', role: 'Subject reviewer • CS' },
    { name: 'Maya Das', role: 'Subject reviewer • Life Sciences' }
  ];
  return `
    <div class="container page-section" style="max-width:680px;">
      <div class="page-hero-banner spotlight-card spotlight-dark stagger-item" style="--i:0;">
        <div class="banner-eyebrow">✦ REVIEWER MANAGEMENT SYSTEM</div>
        <h1 class="banner-title">Log in to RMS</h1>
        <p class="banner-desc">Choose a demo reviewer profile below to inspect assigned manuscripts and submit peer review reports.</p>
      </div>
      <div class="card-surface spotlight-card stagger-item" style="--i:1;">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px;margin-bottom:20px;">
          ${profiles.map((p, idx) => `
            <button onclick="state.rmsReviewer='${p.name}';render();" class="info-box" style="text-align:left;cursor:pointer;${state.rmsReviewer===p.name?'border:2px solid var(--bg-burgundy);background:#FFFFFF;':''}">
              <div class="board-avatar ${idx%2?'forest':''}" style="width:40px;height:40px;font-size:13px;margin-bottom:8px;">${getInitials(p.name)}</div>
              <h4>${esc(p.name)}</h4>
              <p style="font-size:12px;">${esc(p.role)}</p>
            </button>
          `).join('')}
        </div>
        <button class="btn-primary-burgundy" onclick="navigate('reviewDesk')">Enter workspace as ${esc(state.rmsReviewer)} →</button>
      </div>
    </div>
  `;
}

function renderReviewDesk() {
  const assigned = state.db.manuscripts.filter((m) => (m.assignedReviewers || []).includes(state.rmsReviewer));
  return `
    <div class="container page-section">
      <div class="page-hero-banner forest spotlight-card spotlight-dark stagger-item" style="--i:0;">
        <div class="banner-flex">
          <div>
            <div class="banner-eyebrow">✦ RMS WORKSPACE</div>
            <h1 class="banner-title">Welcome, ${esc(state.rmsReviewer)}</h1>
            <p class="banner-desc">You have <strong>${assigned.length}</strong> manuscript${assigned.length===1?'':'s'} assigned for evaluation.</p>
          </div>
          <a href="#rms" class="btn-ci-explore">Switch reviewer</a>
        </div>
      </div>
      <div class="card-surface stagger-item" style="--i:1;">
        ${assigned.length ? assigned.map((m, idx) => `
          <div class="info-box stagger-item" style="--i:${idx};display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:12px;">
            <div>
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
                <strong style="color:var(--bg-burgundy);">${esc(m.id)}</strong>
                <span class="status-pill ${statusClass(m.status)}">${esc(m.status)}</span>
              </div>
              <div style="font-weight:700;font-size:15px;">${esc(m.title)}</div>
              <div style="font-size:12.5px;color:var(--ink-soft);">${esc(m.journal)} &bull; ${esc(m.area)}</div>
            </div>
            <button class="btn-primary-burgundy" style="padding:8px 16px;font-size:13px;" onclick="state.rmsManuscriptId='${m.id}';navigate('reviewForm');">Open review →</button>
          </div>
        `).join('') : '<p style="color:var(--ink-muted);">No manuscripts currently assigned to you.</p>'}
      </div>
    </div>
  `;
}

function renderReviewForm() {
  const m = state.db.manuscripts.find((x) => x.id === state.rmsManuscriptId) || state.db.manuscripts[0];
  return `
    <div class="container page-section" style="max-width:780px;">
      <a href="#reviewDesk" class="ag-pill-btn" style="margin-bottom:14px;">← Back to desk</a>
      <div class="card-surface">
        <div class="eyebrow">${esc(m.id)} &bull; ${esc(m.journal)}</div>
        <h2 style="font-family:var(--font-serif);margin:4px 0 12px;">${esc(m.title)}</h2>
        <p style="font-size:14px;color:var(--ink-muted);background:var(--bg-ivory);padding:14px;border-radius:10px;">${esc(m.abstract)}</p>
        <div class="form-group" style="margin-top:16px;">
          <label class="form-label">Recommendation</label>
          <select id="rf-rec" class="input-control"><option>Accept</option><option>Minor revision</option><option>Major revision</option><option>Reject</option></select>
        </div>
        <div class="form-group">
          <label class="form-label">Comments for the author</label>
          <textarea id="rf-comm" class="input-control" rows="4" placeholder="Provide constructive methodological feedback..."></textarea>
        </div>
        <button class="btn-primary-burgundy" onclick="submitRmsReview('${m.id}')">Save review report ↗</button>
      </div>
    </div>
  `;
}

async function submitRmsReview(id) {
  try {
    await api(`/api/manuscripts/${id}/review`, {
      method: 'POST',
      body: JSON.stringify({
        reviewer: state.rmsReviewer,
        recommendation: document.getElementById('rf-rec').value,
        comments: document.getElementById('rf-comm').value
      })
    });
    await refreshDb();
    toast('Peer review report saved!');
    navigate('reviewDesk');
  } catch (err) { toast(err.message); }
}

// ---------- EDITORIAL ADMIN PORTAL (NexorPub EDITORIAL) ----------
function renderAdminShell(innerHtml) {
  const r = state.route;
  const mss = state.db.manuscripts;
  const dueCount = mss.filter((m) => m.status === 'Decision due').length;

  return `
    <div class="admin-shell">
      <aside class="admin-sidebar">
        <div>
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:28px;">
            <div class="brand-crest">${ICONS.crest}</div>
            <div>
              <div style="font-family:var(--font-serif);font-size:18px;font-weight:700;color:#fff;">NexorPub</div>
              <div style="font-size:10px;letter-spacing:0.12em;color:#D7C18E;">EDITORIAL</div>
            </div>
          </div>
          <button class="admin-nav-btn ${r==='admin'?'active':''}" onclick="navigate('admin')">Overview</button>
          <button class="admin-nav-btn ${['inbox','screen','assign','decision','publish'].includes(r)?'active':''}" onclick="navigate('inbox')">
            <span>Submissions</span><span class="badge-area">${mss.length}</span>
          </button>
          <button class="admin-nav-btn ${r==='reviewers'?'active':''}" onclick="navigate('reviewers')">Reviewers</button>
          <button class="admin-nav-btn ${r==='catalog'?'active':''}" onclick="navigate('catalog')">Journals</button>
        </div>
        <a href="#home" class="admin-nav-btn" style="border:1px solid rgba(255,255,255,0.2);">← Author site</a>
      </aside>

      <div>
        <div class="admin-topbar">
          <input class="input-control" style="max-width:340px;" placeholder="Search by title, author or ID" value="${esc(state.adminSearch)}" oninput="state.adminSearch=this.value;if(state.route!=='inbox')navigate('inbox');else render();" />
          <div style="display:flex;align-items:center;gap:16px;">
            <button class="ag-pill-btn" onclick="state.adminInboxFilter='Decision due';navigate('inbox');">
              Pending decisions (${dueCount})
            </button>
            <div style="display:flex;align-items:center;gap:8px;font-size:13px;">
              <div style="width:32px;height:32px;border-radius:50%;background:var(--bg-burgundy);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;">MS</div>
              <div><strong>Mira Shah</strong><div style="font-size:11px;color:var(--ink-soft);">Managing editor</div></div>
            </div>
          </div>
        </div>
        <div class="admin-main fade-in-view">${innerHtml}</div>
      </div>
    </div>
  `;
}

function renderAdminOverview() {
  const mss = state.db.manuscripts;
  const inRev = mss.filter((m) => m.status === 'In review').length;
  const due = mss.filter((m) => m.status === 'Decision due').length;
  const pub = mss.filter((m) => m.status === 'Published').length;
  const attention = mss.filter((m) => ['Screening', 'Decision due', 'Accepted'].includes(m.status));
  const total = Math.max(1, mss.length);
  const breakdown = [
    ['Screening', '#B68D40'],
    ['In review', '#1E5470'],
    ['Decision due', '#9B3C12'],
    ['Revision', '#9E211B'],
    ['Accepted', '#1D5C36'],
    ['Published', '#1D3C2B']
  ].map(([lbl, color]) => {
    const count = mss.filter((m) => m.status === lbl).length;
    return { lbl, color, count, pct: Math.round((count / total) * 100) };
  });

  return `
    <div class="eyebrow">SATURDAY, 26 DECEMBER 2026</div>
    <h1 class="section-title" style="margin-bottom:20px;">Editorial overview</h1>
    <div class="kpi-grid">
      <div class="kpi-card spotlight-card interactive-card stagger-item" style="--i:0;"><div class="eyebrow">SUBMISSIONS</div><div class="kpi-val" data-count="${135 + mss.length}">${135 + mss.length}</div><div style="font-size:12px;color:#1D5C36;font-weight:600;">+18% this quarter</div></div>
      <div class="kpi-card spotlight-card interactive-card stagger-item" style="--i:1;"><div class="eyebrow">IN REVIEW</div><div class="kpi-val" data-count="${inRev}">${inRev}</div><div style="font-size:12px;color:var(--ink-soft);">Active peer review</div></div>
      <div class="kpi-card spotlight-card interactive-card stagger-item" style="--i:2;"><div class="eyebrow">DECISIONS DUE</div><div class="kpi-val" style="color:#9B3C12;" data-count="${due}">${due}</div><div style="font-size:12px;color:#9B3C12;font-weight:600;">Requires editor action</div></div>
      <div class="kpi-card spotlight-card interactive-card stagger-item" style="--i:3;"><div class="eyebrow">PUBLISHED</div><div class="kpi-val" style="color:var(--bg-forest);" data-count="${85 + pub}">${85 + pub}</div><div style="font-size:12px;color:#1D5C36;font-weight:600;">+12% YoY</div></div>
    </div>

    <div class="home-split-grid">
      <div class="card-surface spotlight-card stagger-item" style="--i:4;">
        <h3 style="font-family:var(--font-display);font-size:20px;font-weight:800;margin:0 0 12px;">Needs attention</h3>
        <div class="table-scroll">
        <table class="data-table">
          <thead><tr><th>ID</th><th>Title</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            ${attention.map((m) => `
              <tr>
                <td><strong>${esc(m.id)}</strong></td>
                <td>${esc(m.title)}</td>
                <td><span class="status-pill ${statusClass(m.status)}">${esc(m.status)}</span></td>
                <td><a href="#screen?id=${m.id}" class="ag-pill-btn">Open →</a></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:18px;">
        <div class="card-surface spotlight-card stagger-item" style="--i:5;">
          <h3 style="font-family:var(--font-display);font-size:19px;font-weight:800;margin:0 0 12px;">Submission trends (Jul–Dec)</h3>
          <svg viewBox="0 0 340 165" width="100%" style="background:var(--bg-ivory);border:1px solid var(--border-warm);border-radius:12px;padding:6px;">
            <defs>
              <linearGradient id="areaBurgundy" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#4A151B" stop-opacity="0.18"/>
                <stop offset="100%" stop-color="#4A151B" stop-opacity="0"/>
              </linearGradient>
            </defs>
            <!-- Horizontal gridlines & Y-axis labels -->
            <line x1="34" y1="22" x2="322" y2="22" stroke="#E2D8C8" stroke-width="1"/>
            <line x1="34" y1="60" x2="322" y2="60" stroke="#E2D8C8" stroke-width="1"/>
            <line x1="34" y1="98" x2="322" y2="98" stroke="#E2D8C8" stroke-width="1"/>
            <line x1="34" y1="136" x2="322" y2="136" stroke="#CFC4B4" stroke-width="1"/>
            <text x="6" y="26" font-size="9" fill="#7E706A">40</text>
            <text x="6" y="64" font-size="9" fill="#7E706A">25</text>
            <text x="6" y="102" font-size="9" fill="#7E706A">10</text>
            <text x="12" y="139" font-size="9" fill="#7E706A">0</text>
            <!-- Area fill -->
            <polygon fill="url(#areaBurgundy)" points="42,108 96,90 150,80 204,64 258,48 312,26 312,136 42,136"/>
            <!-- Solid burgundy line: Submitted -->
            <polyline class="chart-line-draw" fill="none" stroke="#4A151B" stroke-width="2.8" points="42,108 96,90 150,80 204,64 258,48 312,26"/>
            <!-- Dashed forest line: Published (kept truly dashed!) -->
            <polyline fill="none" stroke="#1D3C2B" stroke-width="2.4" stroke-dasharray="6 4" points="42,124 96,112 150,102 204,92 258,78 312,58"/>
            <!-- Data points -->
            <circle cx="42" cy="108" r="3" fill="#4A151B"/><circle cx="96" cy="90" r="3" fill="#4A151B"/>
            <circle cx="150" cy="80" r="3" fill="#4A151B"/><circle cx="204" cy="64" r="3" fill="#4A151B"/>
            <circle cx="258" cy="48" r="3" fill="#4A151B"/><circle cx="312" cy="26" r="3.5" fill="#B68D40" stroke="#4A151B" stroke-width="1.5"/>
            <!-- X-axis labels -->
            <text x="34" y="152" font-size="9.5" fill="#5C4E4A">Jul</text>
            <text x="88" y="152" font-size="9.5" fill="#5C4E4A">Aug</text>
            <text x="142" y="152" font-size="9.5" fill="#5C4E4A">Sep</text>
            <text x="196" y="152" font-size="9.5" fill="#5C4E4A">Oct</text>
            <text x="250" y="152" font-size="9.5" fill="#5C4E4A">Nov</text>
            <text x="303" y="152" font-size="9.5" fill="#5C4E4A">Dec</text>
          </svg>
          <div style="font-size:11.5px;color:var(--ink-muted);margin-top:8px;display:flex;gap:14px;flex-wrap:wrap;">
            <span><strong style="color:#4A151B;">━━</strong> Submitted</span>
            <span><strong style="color:#1D3C2B;">╌╌</strong> Published</span>
          </div>
        </div>

        <div class="card-surface spotlight-card stagger-item" style="--i:6;">
          <h3 style="font-family:var(--font-display);font-size:18px;font-weight:800;margin:0 0 12px;">Active manuscripts breakdown</h3>
          ${breakdown.map((b) => `
            <div class="breakdown-row">
              <div class="breakdown-meta"><span>${b.lbl}</span><span>${b.count} (${b.pct}%)</span></div>
              <div class="breakdown-track"><div class="breakdown-fill" style="width:${Math.max(b.pct, b.count ? 8 : 0)}%;background:${b.color};"></div></div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderAdminInbox() {
  const tabs = ['All', 'Screening', 'In review', 'Decision due', 'Revision', 'Accepted', 'Published', 'Rejected'];
  const list = state.db.manuscripts.filter((m) => {
    if (state.adminInboxFilter !== 'All' && m.status !== state.adminInboxFilter) return false;
    if (state.adminJournalFilter !== 'All' && m.journal !== state.adminJournalFilter) return false;
    const q = state.adminSearch.trim().toLowerCase();
    if (q && !`${m.id} ${m.title} ${m.authorName}`.toLowerCase().includes(q)) return false;
    return true;
  });

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:12px;">
      <h1 class="section-title">Submissions</h1>
      ${state.adminJournalFilter !== 'All' ? `<button class="ag-pill-btn" onclick="state.adminJournalFilter='All';render();">Clear journal: ${esc(state.adminJournalFilter)} ✕</button>` : ''}
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:18px;">
      ${tabs.map((t) => `
        <button class="ag-pill-btn" style="${state.adminInboxFilter===t?'background:var(--bg-burgundy);color:#fff;':''}" onclick="state.adminInboxFilter='${t}';render();">${t}</button>
      `).join('')}
    </div>
    <div class="card-surface stagger-item" style="--i:0;">
      <div class="table-scroll">
      <table class="data-table">
        <thead><tr><th>ID</th><th>Title</th><th>Author</th><th>Journal</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          ${list.map((m) => `
            <tr>
              <td><strong>${esc(m.id)}</strong></td>
              <td>${esc(m.title)}</td>
              <td>${esc(m.authorName)}</td>
              <td>${esc(m.journal)}</td>
              <td><span class="status-pill status-${esc(m.status)}">${esc(m.status)}</span></td>
              <td><a href="#screen?id=${m.id}" class="ag-pill-btn">Inspect →</a></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      </div>
    </div>
  `;
}

function renderAdminScreen() {
  const m = state.db.manuscripts.find((x) => x.id === state.adminManuscriptId) || state.db.manuscripts[0];
  return `
    <a href="#inbox" class="ag-pill-btn" style="margin-bottom:14px;">← Back to submissions</a>
    <div class="card-surface">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
        <div>
          <div class="eyebrow">${esc(m.id)} &bull; ${esc(m.journal)} &bull; ${esc(m.area)}</div>
          <h1 class="section-title" style="margin-bottom:8px;">${esc(m.title)}</h1>
          <div style="font-size:13.5px;color:var(--ink-muted);">Author: ${esc(m.authorName)} (${esc(m.affiliation)}) &bull; File: ${esc(m.fileName)}</div>
        </div>
        <span class="status-pill status-${esc(m.status)}">${esc(m.status)}</span>
      </div>
      <div class="info-box" style="margin:14px 0 18px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
        <div>
          <div class="eyebrow" style="margin:0;">MANUSCRIPT FILE &bull; v1</div>
          <strong style="font-size:14px;">${esc(m.fileName || 'manuscript.docx')}</strong>
        </div>
        <a href="/api/download/article/${m.id}" class="filter-pill">Download PDF preview ↓</a>
      </div>
      <p style="margin:12px 0 20px;color:var(--ink-muted);line-height:1.65;">${esc(m.abstract)}</p>

      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:20px;">
        ${m.status === 'Screening' ? `<a href="#assign?id=${m.id}" class="btn-primary-burgundy">Assign reviewers →</a><a href="#decision?id=${m.id}" class="btn-secondary-ivory">Return to author</a>` : ''}
        ${m.status === 'In review' ? `<button class="btn-primary-burgundy" onclick="loadSampleReports('${m.id}')">Load sample reports</button>` : ''}
        ${['Decision due', 'In review'].includes(m.status) ? `<a href="#decision?id=${m.id}" class="btn-secondary-ivory">Make decision</a>` : ''}
        ${m.status === 'Accepted' ? `<a href="#publish?id=${m.id}" class="btn-primary-burgundy">Prepare publication →</a>` : ''}
        ${m.status === 'Published' ? `<a href="#article?id=art-104" class="btn-primary-burgundy">Read paper ↗</a>` : ''}
      </div>

      ${m.reviews.length ? `
        <div class="eyebrow">PEER REVIEW REPORTS (${m.reviews.length})</div>
        ${m.reviews.map((rv) => `
          <div style="padding:12px;background:var(--bg-ivory);border-radius:10px;margin-top:8px;">
            <strong>${esc(rv.reviewer)}</strong> &mdash; <span class="badge-area">${esc(rv.recommendation)}</span>
            <p style="margin:6px 0 0;font-size:13.5px;color:var(--ink-muted);">${esc(rv.comments)}</p>
          </div>
        `).join('')}
      ` : ''}
    </div>
  `;
}

async function loadSampleReports(id) {
  try {
    await api(`/api/manuscripts/${id}/review`, { method: 'POST', body: JSON.stringify({ loadSamples: true }) });
    await refreshDb();
    toast('Sample peer review reports loaded.');
    render();
  } catch (err) { toast(err.message); }
}

function renderAdminAssign() {
  const m = state.db.manuscripts.find((x) => x.id === state.adminManuscriptId) || state.db.manuscripts[0];
  return `
    <div class="card-surface spotlight-card stagger-item" style="max-width:720px;--i:0;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
        <div>
          <div class="eyebrow">ASSIGN REVIEWERS &bull; ${esc(m.id)}</div>
          <h2 class="section-title" style="margin:0;">Select up to 2 reviewers</h2>
        </div>
        <span id="assign-count-badge" class="badge-area">0 / 2 selected</span>
      </div>
      ${state.db.reviewers.map((r) => `
        <label style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px;border-bottom:1px solid var(--border-warm);cursor:pointer;flex-wrap:wrap;">
          <span style="display:flex;align-items:center;gap:10px;">
            <input type="checkbox" name="assign-rev" value="${esc(r.name)}" onchange="updateAssignCounter(this)" />
            <span class="board-avatar" style="width:28px;height:28px;font-size:10px;margin:0;">${getInitials(r.name)}</span>
            <span><strong>${esc(r.name)}</strong> &mdash; ${esc(r.affiliation)}</span>
          </span>
          <span class="badge-area">${esc(r.area)}</span>
        </label>
      `).join('')}
      <div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap;">
        <button class="btn-primary-burgundy" onclick="sendReviewerInvites('${m.id}')">Send invitations ↗</button>
        <a href="#screen?id=${m.id}" class="btn-secondary-ivory">Cancel</a>
      </div>
    </div>
  `;
}

function updateAssignCounter(el) {
  const checked = [...document.querySelectorAll('input[name="assign-rev"]:checked')];
  if (checked.length > 2 && el) {
    el.checked = false;
    toast('You can assign up to 2 reviewers per round.');
  }
  const count = document.querySelectorAll('input[name="assign-rev"]:checked').length;
  const badge = document.getElementById('assign-count-badge');
  if (badge) badge.textContent = `${count} / 2 selected`;
}

async function sendReviewerInvites(id) {
  const chosen = [...document.querySelectorAll('input[name="assign-rev"]:checked')].map((el) => el.value);
  try {
    await api(`/api/manuscripts/${id}/assign`, { method: 'POST', body: JSON.stringify({ reviewers: chosen }) });
    await refreshDb();
    toast('Reviewer invitations sent!');
    navigate(`screen?id=${id}`);
  } catch (err) { toast(err.message); }
}

function renderAdminDecision() {
  const m = state.db.manuscripts.find((x) => x.id === state.adminManuscriptId) || state.db.manuscripts[0];
  return `
    <div class="card-surface" style="max-width:700px;">
      <div class="eyebrow">EDITORIAL DECISION &bull; ${esc(m.id)}</div>
      <h2 class="section-title" style="margin-bottom:16px;">${esc(m.title)}</h2>
      <div class="form-group"><label class="form-label">Choose decision</label>
        <select id="dec-choice" class="input-control"><option>Accept</option><option>Minor revision</option><option>Major revision</option><option>Reject</option></select>
      </div>
      <div class="form-group"><label class="form-label">Message to the author</label><textarea id="dec-msg" class="input-control" rows="4"></textarea></div>
      <button class="btn-primary-burgundy" onclick="recordDecision('${m.id}')">Record decision ✓</button>
    </div>
  `;
}

async function recordDecision(id) {
  try {
    await api(`/api/manuscripts/${id}/decision`, {
      method: 'POST',
      body: JSON.stringify({
        decision: document.getElementById('dec-choice').value,
        message: document.getElementById('dec-msg').value
      })
    });
    await refreshDb();
    toast('Editorial decision recorded.');
    navigate(`screen?id=${id}`);
  } catch (err) { toast(err.message); }
}

function renderAdminPublish() {
  const m = state.db.manuscripts.find((x) => x.id === state.adminManuscriptId) || state.db.manuscripts[0];
  return `
    <div class="card-surface" style="max-width:700px;">
      <div class="eyebrow">PRODUCTION &bull; ${esc(m.id)}</div>
      <h2 class="section-title" style="margin-bottom:16px;">Publish article</h2>
      <div class="form-group"><label class="form-label">Journal issue</label>
        <select id="pub-issue" class="input-control">${state.db.issues.map((i) => `<option value="${i.id}">${i.label} (Vol. ${i.volume} Issue ${i.issue})</option>`).join('')}</select>
      </div>
      <div class="form-group"><label class="form-label">Publication date</label><input id="pub-date" class="input-control" type="date" value="2026-12-27" /></div>
      <div class="form-group"><label class="form-label">DOI (optional)</label><input id="pub-doi" class="input-control" placeholder="10.5281/nijmr.2026.81299" /></div>
      <button class="btn-primary-burgundy" onclick="publishArticle('${m.id}')">Publish article ↗</button>
    </div>
  `;
}

async function publishArticle(id) {
  try {
    await api(`/api/manuscripts/${id}/publish`, {
      method: 'POST',
      body: JSON.stringify({
        issueId: document.getElementById('pub-issue').value,
        publishedDate: document.getElementById('pub-date').value,
        doi: document.getElementById('pub-doi').value
      })
    });
    await refreshDb();
    toast('Article published to open-access catalog!');
    navigate(`screen?id=${id}`);
  } catch (err) { toast(err.message); }
}

function renderAdminReviewers() {
  return `
    <h1 class="section-title" style="margin-bottom:18px;">Reviewer directory</h1>
    <div class="card-surface spotlight-card stagger-item" style="--i:0;">
      <div class="table-scroll">
      <table class="data-table">
        <thead><tr><th>Reviewer</th><th>Role</th><th>Area</th><th>Affiliation</th><th>Active</th></tr></thead>
        <tbody>
          ${state.db.reviewers.map((r) => `
            <tr>
              <td style="display:flex;align-items:center;gap:10px;">
                <span class="board-avatar" style="width:32px;height:32px;font-size:11px;margin:0;">${getInitials(r.name)}</span>
                <strong>${esc(r.name)}</strong>
              </td>
              <td>${esc(r.role)}</td>
              <td><span class="badge-area">${esc(r.area)}</span></td>
              <td>${esc(r.affiliation)}</td>
              <td><strong>${r.activeCount}</strong></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      </div>
    </div>
  `;
}

function renderAdminCatalog() {
  return `
    <h1 class="section-title" style="margin-bottom:18px;">Journal management</h1>
    <div class="quick-cards-grid">
      ${state.db.journals.filter((j) => j.id !== 'nijmr').map((j) => `
        <div class="card-surface interactive-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px;">
            <div class="eyebrow" style="margin:0;">${esc(j.area)}</div>
            <div class="journal-emblem-badge" style="background:${j.accent};">${getJournalSymbol(j.name)}</div>
          </div>
          <h3 style="font-family:var(--font-display);font-size:22px;font-weight:800;margin:4px 0 8px;">${esc(j.name)}</h3>
          <p style="font-size:13px;color:var(--ink-muted);margin-bottom:14px;">${esc(j.description)}</p>
          <button class="ag-pill-btn" onclick="state.adminJournalFilter='${esc(j.name)}';state.adminInboxFilter='All';navigate('inbox');">View submissions →</button>
        </div>
      `).join('')}
    </div>
  `;
}

// ---------- Main Router ----------
function render() {
  if (!state.db) return;
  const r = state.route;
  updateDocumentTitle(r);

  const adminRoutes = ['admin', 'inbox', 'screen', 'assign', 'decision', 'publish', 'reviewers', 'catalog'];
  const root = document.getElementById('app');

  if (adminRoutes.includes(r)) {
    let view = '';
    if (r === 'admin') view = renderAdminOverview();
    else if (r === 'inbox') view = renderAdminInbox();
    else if (r === 'screen') view = renderAdminScreen();
    else if (r === 'assign') view = renderAdminAssign();
    else if (r === 'decision') view = renderAdminDecision();
    else if (r === 'publish') view = renderAdminPublish();
    else if (r === 'reviewers') view = renderAdminReviewers();
    else if (r === 'catalog') view = renderAdminCatalog();
    root.innerHTML = renderAdminShell(view);
    initInteractiveEffects();
    return;
  }

  let pageHtml = '';
  if (r === 'home') pageHtml = renderHome();
  else if (r === 'explore') pageHtml = renderExplore();
  else if (r === 'article') pageHtml = renderArticle();
  else if (r === 'current') pageHtml = renderCurrentIssue();
  else if (r === 'archive') pageHtml = renderArchive();
  else if (r === 'journals') pageHtml = renderJournals();
  else if (r === 'call') pageHtml = renderCallForPapers();
  else if (r === 'submit') pageHtml = renderSubmitStep1();
  else if (r === 'authors') pageHtml = renderSubmitStep2();
  else if (r === 'confirm') pageHtml = renderSubmitStep3();
  else if (r === 'sent') pageHtml = renderSent();
  else if (r === 'mine') pageHtml = renderMine();
  else if (r === 'lookup') pageHtml = renderLookup();
  else if (r === 'track') pageHtml = renderTrack();
  else if (r === 'revision') pageHtml = renderRevision();
  else if (r === 'payOnline') pageHtml = renderPayOnline();
  else if (r === 'payment') pageHtml = renderPayment();
  else if (r === 'forms') pageHtml = renderForms();
  else if (r === 'certs') pageHtml = renderCerts();
  else if (r === 'certificate') pageHtml = renderCertificate();
  else if (r === 'saved') pageHtml = renderSaved();
  else if (r === 'messages') pageHtml = renderMessages();
  else if (r === 'blogs') pageHtml = renderBlogs();
  else if (['blogOne', 'blogTwo', 'blogThree'].includes(r)) pageHtml = renderBlogPost(r);
  else if (r === 'contact') pageHtml = renderContact();
  else if (r === 'help') pageHtml = renderHelp();
  else if (r === 'sitemap') pageHtml = renderSitemap();
  else if (r === 'menu') pageHtml = renderMobileMenu();
  else if (r === 'board') pageHtml = renderBoard();
  else if (r === 'join') pageHtml = renderJoinReviewer();
  else if (r === 'roles') pageHtml = renderRoles();
  else if (r === 'rms') pageHtml = renderRmsLogin();
  else if (r === 'reviewDesk') pageHtml = renderReviewDesk();
  else if (r === 'reviewForm') pageHtml = renderReviewForm();
  else pageHtml = renderInfoPage(r);

  root.innerHTML = renderPublicChrome(pageHtml);
  if (r === 'home') initHeroPhysics();
  initInteractiveEffects();
}

function initScrollProgress() {
  if (document.getElementById('scroll-progress-bar')) return;
  const bar = document.createElement('div');
  bar.id = 'scroll-progress-bar';
  bar.className = 'scroll-progress-bar';
  document.body.appendChild(bar);
  window.addEventListener('scroll', () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
    bar.style.width = `${Math.min(100, Math.max(0, pct)).toFixed(1)}%`;
  }, { passive: true });
}

function initInteractiveEffects() {
  // Cursor-tracking specular gold spotlight across cards
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--sx', `${(e.clientX - rect.left).toFixed(0)}px`);
      card.style.setProperty('--sy', `${(e.clientY - rect.top).toFixed(0)}px`);
    });
  });

  // Scroll-reveal IntersectionObserver
  const reveals = document.querySelectorAll('.scroll-reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  // Animated KPI counter tick-up
  document.querySelectorAll('[data-count]').forEach((el) => {
    const raw = el.dataset.count;
    const target = parseInt(raw, 10);
    if (!Number.isFinite(target) || target <= 0) return;
    const hasPlus = el.textContent.trim().endsWith('+');
    const dur = 520;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(eased * target);
      el.textContent = hasPlus ? `${val}+` : String(val);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

function initHeroPhysics() {
  const showcase = document.getElementById('hero-showcase');
  const book = document.getElementById('book-3d');
  if (!showcase) return;
  if (window.matchMedia && window.matchMedia('(max-width: 980px)').matches) return;
  const layers = showcase.querySelectorAll('.parallax-layer');

  showcase.addEventListener('mousemove', (e) => {
    showcase.classList.add('is-interacting');
    const rect = showcase.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    layers.forEach((layer) => {
      const depth = parseFloat(layer.dataset.depth || '12');
      layer.style.transform = `translate3d(${(nx * depth).toFixed(1)}px, ${(ny * depth * 0.7).toFixed(1)}px, 0)`;
    });

    if (book) {
      const pitch = 16 - ny * 18;
      const yaw = -28 + nx * 24;
      book.style.transform = `rotateX(${pitch.toFixed(1)}deg) rotateY(${yaw.toFixed(1)}deg) rotateZ(-4deg)`;
      const bRect = book.getBoundingClientRect();
      const gx = Math.max(0, Math.min(100, ((e.clientX - bRect.left) / bRect.width) * 100));
      const gy = Math.max(0, Math.min(100, ((e.clientY - bRect.top) / bRect.height) * 100));
      book.style.setProperty('--gx', `${gx.toFixed(1)}%`);
      book.style.setProperty('--gy', `${gy.toFixed(1)}%`);
    }
  });

  showcase.addEventListener('mouseleave', () => {
    showcase.classList.remove('is-interacting');
    layers.forEach((layer) => { layer.style.transform = 'translate3d(0, 0, 0)'; });
    if (book) {
      book.style.transform = '';
      book.style.setProperty('--gx', '30%');
      book.style.setProperty('--gy', '25%');
    }
  });
}

function showEditorialPreloader() {
  const el = document.createElement('div');
  el.id = 'editorial-preloader';
  el.className = 'editorial-preloader pro-veil';
  el.innerHTML = `
    <div class="pro-preloader-inner">
      <div class="pro-crest">${ICONS.crest}</div>
      <div class="pro-wordmark">NIJMR</div>
      <div class="pro-hairline"><div class="pro-hairline-fill"></div></div>
    </div>
  `;
  document.body.appendChild(el);
  setTimeout(() => {
    el.classList.add('dissolve');
    setTimeout(() => el.remove(), 420);
  }, 420);
}

function triggerRouteFlash() {
  document.getElementById('route-flash-bar')?.remove();
  const bar = document.createElement('div');
  bar.id = 'route-flash-bar';
  bar.className = 'route-flash-bar';
  document.body.appendChild(bar);
  setTimeout(() => bar.remove(), 600);
}

// Keyboard shortcut ⌘K / Ctrl+K for Search
window.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openSearchModal();
  } else if (e.key === 'Escape' && state.searchModalOpen) {
    closeSearchModal();
  }
});

window.addEventListener('hashchange', () => {
  parseHash();
  triggerRouteFlash();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  render();
});

(async function init() {
  initScrollProgress();
  showEditorialPreloader();
  parseHash();
  await refreshDb();
  render();
})();
