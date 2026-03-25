const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

// ── Init data file if missing ──
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify({ posts: [], history: [] }, null, 2));
}

function readData() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); }
  catch (e) { return { posts: [], history: [] }; }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── API Routes ──

// GET all data
app.get('/api/data', (req, res) => {
  res.json(readData());
});

// POST a new post
app.post('/api/posts', (req, res) => {
  const data = readData();
  const post = { id: Date.now().toString(), ...req.body, createdAt: new Date().toISOString() };
  data.posts.push(post);
  data.history.unshift({
    id: Date.now().toString() + 'h',
    action: 'created',
    timestamp: new Date().toISOString(),
    postId: post.id,
    caption: post.caption || '(no topic)',
    platforms: post.platforms || [],
    date: post.date,
    extra: null
  });
  if (data.history.length > 300) data.history = data.history.slice(0, 300);
  writeData(data);
  res.json(post);
});

// PUT (edit) a post
app.put('/api/posts/:id', (req, res) => {
  const data = readData();
  const idx = data.posts.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Post not found' });
  const oldStatus = data.posts[idx].status;
  data.posts[idx] = { ...data.posts[idx], ...req.body, id: req.params.id };
  const extra = oldStatus !== data.posts[idx].status
    ? `status → ${data.posts[idx].status}`
    : null;
  data.history.unshift({
    id: Date.now().toString() + 'h',
    action: 'edited',
    timestamp: new Date().toISOString(),
    postId: req.params.id,
    caption: data.posts[idx].caption || '(no topic)',
    platforms: data.posts[idx].platforms || [],
    date: data.posts[idx].date,
    extra
  });
  if (data.history.length > 300) data.history = data.history.slice(0, 300);
  writeData(data);
  res.json(data.posts[idx]);
});

// DELETE a post
app.delete('/api/posts/:id', (req, res) => {
  const data = readData();
  const post = data.posts.find(p => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  data.posts = data.posts.filter(p => p.id !== req.params.id);
  data.history.unshift({
    id: Date.now().toString() + 'h',
    action: 'deleted',
    timestamp: new Date().toISOString(),
    postId: req.params.id,
    caption: post.caption || '(no topic)',
    platforms: post.platforms || [],
    date: post.date,
    extra: null
  });
  if (data.history.length > 300) data.history = data.history.slice(0, 300);
  writeData(data);
  res.json({ ok: true });
});

// DELETE all history
app.delete('/api/history', (req, res) => {
  const data = readData();
  data.history = [];
  writeData(data);
  res.json({ ok: true });
});

// Serve index.html for all other routes (SPA fallback)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n  Social Media Calendar running at http://localhost:${PORT}\n`);
});
