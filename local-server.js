const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const DB_FILE = path.join(DATA_DIR, 'db.json');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initial = { members: [], expenses: [], documents: [] };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch {
    return { members: [], expenses: [], documents: [] };
  }
}

function saveDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

let db = loadDB();

// Connected WebSocket clients: Map<userId, { ws, user }>
const clients = new Map();

app.use(express.json({ limit: '25mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(UPLOADS_DIR));

function broadcast(type, payload, excludeUserId = null) {
  const msg = JSON.stringify({ type, payload });
  for (const [uid, client] of clients.entries()) {
    if (uid !== excludeUserId && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(msg);
    }
  }
}

function getPresenceList() {
  return db.members.map(m => ({
    ...m,
    online: clients.has(m.id)
  }));
}

// REST APIs
app.get('/api/state', (req, res) => {
  res.json({
    members: getPresenceList(),
    expenses: db.expenses,
    documents: db.documents
  });
});

app.post('/api/expenses', (req, res) => {
  const { title, amount, date, splitBetween, addedBy, isAdmin } = req.body;
  if (!isAdmin) {
    return res.status(403).json({ error: 'Only admins can add expenses.' });
  }
  if (!title || !amount || isNaN(Number(amount)) || Number(amount) <= 0) {
    return res.status(400).json({ error: 'Valid title and positive amount required.' });
  }
  if (!Array.isArray(splitBetween) || splitBetween.length === 0) {
    return res.status(400).json({ error: 'Select at least one person to split the expense.' });
  }

  const expense = {
    id: crypto.randomUUID(),
    title: String(title).trim(),
    amount: Number(Number(amount).toFixed(2)),
    date: date || new Date().toISOString().slice(0, 10),
    splitBetween,
    addedBy: addedBy || 'Admin',
    createdAt: new Date().toISOString()
  };

  db.expenses.unshift(expense);
  saveDB(db);
  broadcast('expense-added', expense);
  res.status(201).json(expense);
});

app.delete('/api/expenses/:id', (req, res) => {
  const isAdmin = req.headers['x-is-admin'] === 'true';
  if (!isAdmin) {
    return res.status(403).json({ error: 'Only admins can delete expenses.' });
  }
  const idx = db.expenses.findIndex(e => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Expense not found.' });

  const [removed] = db.expenses.splice(idx, 1);
  saveDB(db);
  broadcast('expense-deleted', { id: removed.id });
  res.json({ ok: true });
});

app.post('/api/documents', (req, res) => {
  const { title, ownerName, category, fileName, dataUrl } = req.body;
  if (!title || !fileName || !dataUrl) {
    return res.status(400).json({ error: 'Title, fileName, and file data are required.' });
  }

  const matches = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!matches) {
    return res.status(400).json({ error: 'Invalid file format.' });
  }

  const mimeType = matches[1];
  const buffer = Buffer.from(matches[2], 'base64');
  const safeName = `${Date.now()}-${path.basename(fileName).replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, safeName), buffer);

  const doc = {
    id: crypto.randomUUID(),
    title: String(title).trim(),
    ownerName: ownerName || 'Everyone',
    category: category || 'Other',
    fileName: path.basename(fileName),
    mimeType,
    size: buffer.length,
    url: `/uploads/${safeName}`,
    uploadedAt: new Date().toISOString()
  };

  db.documents.unshift(doc);
  saveDB(db);
  broadcast('document-added', doc);
  res.status(201).json(doc);
});

app.delete('/api/documents/:id', (req, res) => {
  const idx = db.documents.findIndex(d => d.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Document not found.' });

  const [removed] = db.documents.splice(idx, 1);
  const filePath = path.join(__dirname, removed.url);
  if (fs.existsSync(filePath)) {
    try { fs.unlinkSync(filePath); } catch {}
  }
  saveDB(db);
  broadcast('document-deleted', { id: removed.id });
  res.json({ ok: true });
});

// WebSocket handling for Live Location, Presence, and WebRTC Call Signaling
wss.on('connection', (ws) => {
  let currentUserId = null;

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }

    const { type, payload } = msg;

    if (type === 'join') {
      const { id, name, isAdmin } = payload;
      currentUserId = id;

      let member = db.members.find(m => m.id === id || m.name.toLowerCase() === name.toLowerCase());
      if (!member) {
        member = {
          id,
          name,
          isAdmin: Boolean(isAdmin),
          location: null,
          lastSeen: new Date().toISOString()
        };
        db.members.push(member);
      } else {
        currentUserId = member.id;
        member.name = name;
        member.isAdmin = Boolean(isAdmin);
        member.lastSeen = new Date().toISOString();
      }
      saveDB(db);

      clients.set(currentUserId, { ws, user: member });
      ws.send(JSON.stringify({ type: 'joined', payload: { user: member } }));
      broadcast('presence', getPresenceList());
      return;
    }

    if (!currentUserId) return;

    if (type === 'location') {
      const member = db.members.find(m => m.id === currentUserId);
      if (member) {
        member.location = {
          lat: payload.lat,
          lng: payload.lng,
          accuracy: payload.accuracy || null,
          updatedAt: new Date().toISOString()
        };
        member.lastSeen = new Date().toISOString();
        saveDB(db);
        broadcast('presence', getPresenceList());
      }
      return;
    }

    // WebRTC Signaling: forward directly to targetUserId
    if (['call-offer', 'call-answer', 'ice-candidate', 'call-end', 'call-reject'].includes(type)) {
      const target = clients.get(payload.targetUserId);
      if (target && target.ws.readyState === WebSocket.OPEN) {
        target.ws.send(JSON.stringify({
          type,
          payload: {
            ...payload,
            fromUserId: currentUserId
          }
        }));
      } else if (type === 'call-offer') {
        ws.send(JSON.stringify({
          type: 'call-unavailable',
          payload: { targetUserId: payload.targetUserId }
        }));
      }
    }
  });

  ws.on('close', () => {
    if (currentUserId) {
      clients.delete(currentUserId);
      broadcast('presence', getPresenceList());
    }
  });
});

server.listen(PORT, () => {
  console.log(`TripSync server running at http://localhost:${PORT}`);
});
