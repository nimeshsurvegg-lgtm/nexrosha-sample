const express = require('express');
const fs = require('fs');
const path = require('path');
const INITIAL_DATA = require('./data/seed');

const app = express();
const PORT = process.env.PORT || 3456;
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

app.use(express.json({ limit: '5mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Ensure data directory and db.json exist
function loadDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DATA, null, 2), 'utf8');
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DATA, null, 2), 'utf8');
    return JSON.parse(JSON.stringify(INITIAL_DATA));
  }
}

function saveDb(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}

function formatToday() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

function formatDisplayDate(iso) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const m = parseInt(parts[1], 10) - 1;
  return `${parts[2]} ${months[m] || parts[1]} ${parts[0]}`;
}

// Generate a minimal valid PDF buffer with custom title and body lines
function buildSimplePdf(title, lines) {
  const safe = (str) => String(str).replace(/[()\\]/g, (ch) => '\\' + ch);
  let y = 740;
  let contentStream = `BT\n/F1 18 Tf\n54 ${y} Td\n(${safe(title)}) Tj\n`;
  y -= 28;
  contentStream += `/F1 10 Tf\n0 -28 Td\n(NIJMR - Nexoresha International Journal of Multidisciplinary Research | ISSN: 2583-3480) Tj\n`;
  for (const line of lines) {
    contentStream += `0 -18 Td\n(${safe(line)}) Tj\n`;
  }
  contentStream += 'ET';

  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
    `4 0 obj << /Length ${Buffer.byteLength(contentStream, 'utf8')} >> stream\n${contentStream}\nendstream endobj`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj'
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj + '\n';
  }
  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf8');
}

// --- API ROUTES ---

// Bootstrap full state for SPA
app.get('/api/bootstrap', (req, res) => {
  const db = loadDb();
  res.json(db);
});

// Toggle saved paper
app.post('/api/saved/toggle', (req, res) => {
  const { paperId } = req.body || {};
  if (!paperId) return res.status(400).json({ error: 'paperId is required' });
  const db = loadDb();
  const idx = db.savedPaperIds.indexOf(paperId);
  let saved = false;
  if (idx >= 0) {
    db.savedPaperIds.splice(idx, 1);
    saved = false;
  } else {
    db.savedPaperIds.push(paperId);
    saved = true;
  }
  saveDb(db);
  res.json({ saved, savedPaperIds: db.savedPaperIds });
});

// Submit a new manuscript
app.post('/api/manuscripts', (req, res) => {
  const body = req.body || {};
  if (!body.title || !body.authorName || !body.authorEmail) {
    return res.status(400).json({ error: 'Title, author name, and email are required.' });
  }
  const db = loadDb();
  const nextNum = 2654 + db.manuscripts.filter((m) => parseInt(m.id.replace('NP-', ''), 10) >= 2654).length;
  const id = `NP-${nextNum}`;
  const regId = `10${nextNum}`;
  const today = formatToday();

  const newManuscript = {
    id,
    regId,
    title: String(body.title).trim(),
    journal: body.journal || 'NIJMR',
    area: body.area || 'Multidisciplinary',
    articleType: body.articleType || 'Research article',
    authorName: String(body.authorName).trim(),
    authorEmail: String(body.authorEmail).trim(),
    affiliation: body.affiliation || 'Independent Researcher',
    coAuthors: Array.isArray(body.coAuthors) ? body.coAuthors : [],
    abstract: body.abstract || '',
    keywords: Array.isArray(body.keywords)
      ? body.keywords
      : String(body.keywords || '').split(',').map((s) => s.trim()).filter(Boolean),
    fileName: body.fileName || 'manuscript.docx',
    status: 'Screening',
    submittedDate: today,
    updatedDate: today,
    assignedReviewers: [],
    reviews: [],
    editorNote: 'Manuscript received. Initial editorial screening is underway.',
    feePaid: false,
    formsSubmitted: false
  };

  db.manuscripts.unshift(newManuscript);
  db.activity.unshift({
    id: `act-${Date.now()}`,
    paperId: id,
    text: `New manuscript ${id} submitted to ${newManuscript.journal}`,
    date: formatDisplayDate(today)
  });
  saveDb(db);
  res.status(201).json({ manuscript: newManuscript });
});

// Track / Lookup manuscript by NP-xxxx or 10xxxx
app.get('/api/manuscripts/lookup/:query', (req, res) => {
  const q = String(req.params.query || '').trim().toLowerCase();
  const db = loadDb();
  const found = db.manuscripts.find(
    (m) => m.id.toLowerCase() === q || m.regId.toLowerCase() === q
  );
  if (!found) {
    return res.status(404).json({ error: 'No manuscript found matching that Paper ID or Registration ID.' });
  }
  res.json({ manuscript: found });
});

// Submit revision
app.post('/api/manuscripts/:id/revision', (req, res) => {
  const { id } = req.params;
  const { responseNote, fileName } = req.body || {};
  const db = loadDb();
  const ms = db.manuscripts.find((m) => m.id === id);
  if (!ms) return res.status(404).json({ error: 'Manuscript not found' });

  const today = formatToday();
  ms.status = 'In review';
  ms.updatedDate = today;
  if (fileName) ms.fileName = fileName;
  ms.revisionResponse = responseNote || 'Revised manuscript uploaded.';
  ms.editorNote = 'Revision received from author and forwarded to assigned reviewers.';
  db.activity.unshift({
    id: `act-${Date.now()}`,
    paperId: ms.id,
    text: `Revised manuscript uploaded for ${ms.id}`,
    date: formatDisplayDate(today)
  });
  saveDb(db);
  res.json({ manuscript: ms });
});

// Simulate fee payment
app.post('/api/manuscripts/:id/pay', (req, res) => {
  const { id } = req.params;
  const { region } = req.body || {};
  const db = loadDb();
  const ms = db.manuscripts.find((m) => m.id === id);
  if (!ms) return res.status(404).json({ error: 'Manuscript not found' });

  const today = formatToday();
  ms.feePaid = true;
  ms.paymentRegion = region || 'India';
  ms.paymentAmount = region === 'International' ? 'US$40' : '₹599';
  ms.updatedDate = today;
  ms.editorNote = 'Publication fee received. Please upload the signed undertaking and copyright forms.';
  db.activity.unshift({
    id: `act-${Date.now()}`,
    paperId: ms.id,
    text: `Publication fee (${ms.paymentAmount}) recorded for ${ms.id}`,
    date: formatDisplayDate(today)
  });
  saveDb(db);
  res.json({ manuscript: ms });
});

// Submit undertaking & copyright forms
app.post('/api/manuscripts/:id/forms', (req, res) => {
  const { id } = req.params;
  const { undertakingFile, copyrightFile } = req.body || {};
  const db = loadDb();
  const ms = db.manuscripts.find((m) => m.id === id);
  if (!ms) return res.status(404).json({ error: 'Manuscript not found' });

  const today = formatToday();
  ms.formsSubmitted = true;
  ms.undertakingFile = undertakingFile || 'undertaking-signed.pdf';
  ms.copyrightFile = copyrightFile || 'copyright-signed.pdf';
  ms.updatedDate = today;
  ms.editorNote = 'Author undertaking and copyright forms received. Ready for final production.';
  db.activity.unshift({
    id: `act-${Date.now()}`,
    paperId: ms.id,
    text: `Author forms submitted for ${ms.id}`,
    date: formatDisplayDate(today)
  });
  saveDb(db);
  res.json({ manuscript: ms });
});

// Admin: Assign reviewers
app.post('/api/manuscripts/:id/assign', (req, res) => {
  const { id } = req.params;
  const { reviewers } = req.body || {};
  if (!Array.isArray(reviewers) || reviewers.length === 0) {
    return res.status(400).json({ error: 'Select at least one reviewer.' });
  }
  const db = loadDb();
  const ms = db.manuscripts.find((m) => m.id === id);
  if (!ms) return res.status(404).json({ error: 'Manuscript not found' });

  const today = formatToday();
  ms.assignedReviewers = reviewers;
  ms.status = 'In review';
  ms.updatedDate = today;
  ms.editorNote = `Invitations sent to ${reviewers.join(', ')}.`;
  db.activity.unshift({
    id: `act-${Date.now()}`,
    paperId: ms.id,
    text: `Reviewers assigned to ${ms.id}: ${reviewers.join(', ')}`,
    date: formatDisplayDate(today)
  });
  saveDb(db);
  res.json({ manuscript: ms });
});

// Admin / RMS: Submit review report or load sample reports
app.post('/api/manuscripts/:id/review', (req, res) => {
  const { id } = req.params;
  const { reviewer, recommendation, comments, loadSamples } = req.body || {};
  const db = loadDb();
  const ms = db.manuscripts.find((m) => m.id === id);
  if (!ms) return res.status(404).json({ error: 'Manuscript not found' });

  const today = formatToday();
  if (loadSamples) {
    const revNames = ms.assignedReviewers.length ? ms.assignedReviewers : ['Maya Das', 'Nisha Roy'];
    ms.reviews = revNames.map((name, idx) => ({
      reviewer: name,
      recommendation: idx === 0 ? 'Minor revision' : 'Accept',
      comments: idx === 0
        ? 'Solid methodology and clear presentation. Recommend minor clarification on parameter sensitivity.'
        : 'Rigorous experimental results and well-contextualized literature review.',
      date: today
    }));
  } else {
    ms.reviews.push({
      reviewer: reviewer || 'Anya Rao',
      recommendation: recommendation || 'Accept',
      comments: comments || 'No additional comments.',
      date: today
    });
  }
  ms.status = 'Decision due';
  ms.updatedDate = today;
  ms.editorNote = 'Peer review reports completed. Ready for editorial decision.';
  saveDb(db);
  res.json({ manuscript: ms });
});

// Admin: Make editorial decision
app.post('/api/manuscripts/:id/decision', (req, res) => {
  const { id } = req.params;
  const { decision, message } = req.body || {};
  const db = loadDb();
  const ms = db.manuscripts.find((m) => m.id === id);
  if (!ms) return res.status(404).json({ error: 'Manuscript not found' });

  const today = formatToday();
  if (decision === 'Accept') ms.status = 'Accepted';
  else if (decision === 'Minor revision' || decision === 'Major revision') ms.status = 'Revision';
  else if (decision === 'Reject') ms.status = 'Rejected';
  else ms.status = decision || 'Decision due';

  ms.updatedDate = today;
  ms.editorNote = message || `Editorial decision recorded: ${decision}.`;
  db.messages.unshift({
    id: `msg-${Date.now()}`,
    paperId: ms.id,
    subject: `Editorial decision (${ms.status}) — ${ms.id}`,
    from: 'Prof. Mira Shah (Managing Editor)',
    date: today,
    body: ms.editorNote
  });
  db.activity.unshift({
    id: `act-${Date.now()}`,
    paperId: ms.id,
    text: `Editorial decision (${ms.status}) recorded for ${ms.id}`,
    date: formatDisplayDate(today)
  });
  saveDb(db);
  res.json({ manuscript: ms });
});

// Admin: Publish accepted manuscript
app.post('/api/manuscripts/:id/publish', (req, res) => {
  const { id } = req.params;
  const { issueId, publishedDate, doi } = req.body || {};
  const db = loadDb();
  const ms = db.manuscripts.find((m) => m.id === id);
  if (!ms) return res.status(404).json({ error: 'Manuscript not found' });

  const pubDate = publishedDate || formatToday();
  const chosenIssue = issueId || 'v8-i12';
  const assignedDoi = doi || `10.5281/nijmr.2026.${Math.floor(81210 + Math.random() * 800)}`;

  ms.status = 'Published';
  ms.issueId = chosenIssue;
  ms.publishedDate = pubDate;
  ms.doi = assignedDoi;
  ms.updatedDate = pubDate;
  ms.editorNote = `Published in ${chosenIssue}. DOI: ${assignedDoi}. Certificates are now available.`;

  // Also add to public papers catalog if not already there
  if (!db.papers.some((p) => p.manuscriptId === ms.id)) {
    db.papers.unshift({
      id: `art-${Date.now()}`,
      manuscriptId: ms.id,
      title: ms.title,
      authors: [ms.authorName, ...(ms.coAuthors || [])],
      journal: ms.journal,
      area: ms.area,
      issueId: chosenIssue,
      publishedDate: pubDate,
      displayDate: formatDisplayDate(pubDate),
      year: parseInt(pubDate.slice(0, 4), 10) || 2026,
      reads: 1,
      doi: assignedDoi,
      keywords: ms.keywords || [],
      abstract: ms.abstract
    });
  }

  db.activity.unshift({
    id: `act-${Date.now()}`,
    paperId: ms.id,
    text: `${ms.id} published online (DOI: ${assignedDoi})`,
    date: formatDisplayDate(pubDate)
  });
  saveDb(db);
  res.json({ manuscript: ms, papers: db.papers });
});

// Reviewer application
app.post('/api/reviewers/apply', (req, res) => {
  const body = req.body || {};
  if (!body.name || !body.email) {
    return res.status(400).json({ error: 'Full name and institutional email are required.' });
  }
  const db = loadDb();
  const application = {
    id: `app-${Date.now()}`,
    name: body.name,
    email: body.email,
    affiliation: body.affiliation || '',
    area: body.area || 'Multidisciplinary',
    expertise: body.expertise || '',
    orcid: body.orcid || '',
    date: formatToday()
  };
  db.reviewerApplications.unshift(application);
  saveDb(db);
  res.status(201).json({ application });
});

// Contact Editor message
app.post('/api/contact', (req, res) => {
  const { paperId, subject, message, senderEmail } = req.body || {};
  if (!subject || !message) {
    return res.status(400).json({ error: 'Subject and message are required.' });
  }
  const db = loadDb();
  const msg = {
    id: `msg-${Date.now()}`,
    paperId: paperId || 'General',
    subject,
    from: senderEmail || 'Author Inquiry',
    date: formatToday(),
    body: message
  };
  db.messages.unshift(msg);
  saveDb(db);
  res.status(201).json({ message: msg });
});

// --- REAL DOWNLOADABLE ASSETS ---

app.get('/api/download/template', (req, res) => {
  res.setHeader('Content-Disposition', 'attachment; filename="NIJMR-Manuscript.docx"');
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  const content = Buffer.from(
    'NIJMR MANUSCRIPT TEMPLATE (Vol. 8 / 2026)\n\n' +
    'Title: [16pt Bold Serif, Centered]\n' +
    'Abstract: [150-250 words, 11pt]\n' +
    'Keywords: [4-6 comma-separated indexing terms]\n\n' +
    '1. Introduction\n2. Methodology\n3. Results and Discussion\n4. Conclusion\n5. References (APA / IEEE)\n',
    'utf8'
  );
  res.send(content);
});

app.get('/api/download/article/:id', (req, res) => {
  const db = loadDb();
  const paper = db.papers.find((p) => p.id === req.params.id || p.manuscriptId === req.params.id) || db.papers[0];
  const pdf = buildSimplePdf(paper.title, [
    `Authors: ${(paper.authors || []).join(', ')}`,
    `Journal: ${paper.journal} | Area: ${paper.area}`,
    `Published: ${paper.displayDate} | DOI: ${paper.doi}`,
    '',
    'ABSTRACT:',
    ...(paper.abstract.match(/.{1,82}(\s|$)/g) || [paper.abstract])
  ]);
  res.setHeader('Content-Disposition', `attachment; filename="NIJMR-Article-${paper.manuscriptId || paper.id}.pdf"`);
  res.setHeader('Content-Type', 'application/pdf');
  res.send(pdf);
});

app.get('/api/download/form/:type', (req, res) => {
  const type = req.params.type === 'copyright' ? 'Copyright' : 'Undertaking';
  const pdf = buildSimplePdf(`NIJMR Author ${type} Form`, [
    'Manuscript ID: __________________________',
    'Corresponding Author: ___________________',
    '',
    type === 'Copyright'
      ? 'I hereby transfer non-exclusive Open Access (CC BY 4.0) publishing rights to NIJMR.'
      : 'I certify that this manuscript is original, unpublished, and not under review elsewhere.',
    '',
    'Signature: ______________________   Date: ______________'
  ]);
  res.setHeader('Content-Disposition', `attachment; filename="NIJMR-${type}-Form.pdf"`);
  res.setHeader('Content-Type', 'application/pdf');
  res.send(pdf);
});

app.get('/api/download/certificate/:paperId', (req, res) => {
  const db = loadDb();
  const ms = db.manuscripts.find((m) => m.id === req.params.paperId) || db.manuscripts.find((m) => m.id === 'NP-2614');
  const recipient = req.query.recipient || ms.authorName;
  const kind = req.query.kind === 'confirmation' ? 'Confirmation Letter' : 'Certificate of Publication';
  const pdf = buildSimplePdf(kind, [
    `Awarded to: ${recipient}`,
    `Manuscript ID: ${ms.id} (Reg: ${ms.regId})`,
    `Title: ${ms.title}`,
    `Journal: ${ms.journal}`,
    `DOI: ${ms.doi || '10.5281/nijmr.2026.81204'}`,
    `Issue: Volume 8, Issue 12 (December 2026)`,
    '',
    'Signed: Prof. Mira Shah, Editor-in-Chief, NIJMR'
  ]);
  res.setHeader('Content-Disposition', `attachment; filename="NIJMR-${kind.replace(/\s+/g, '-')}-${ms.id}.pdf"`);
  res.setHeader('Content-Type', 'application/pdf');
  res.send(pdf);
});

// Fallback to index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  loadDb();
  console.log(`NIJMR Portal running at http://localhost:${PORT}`);
});
