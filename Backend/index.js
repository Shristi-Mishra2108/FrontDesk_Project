// backend/index.js
const express = require('express');
const { PrismaClient } = require('@prisma/client');
const bodyParser = require('body-parser');
const cors = require('cors');
const { saveSupervisorAnswer } = require('./worker');

const prisma = new PrismaClient();
const PORT = process.env.PORT || 4000;
const app = express();

app.use(cors());
app.use(bodyParser.json());

// --- Create help-request ---
app.post('/api/help-requests', async (req, res) => {
  try {
    const { customer, question, aiAnswer } = req.body;
    if (!customer?.phone) return res.status(400).json({ error: 'customer.phone required' });
    if (!question) return res.status(400).json({ error: 'question required' });

    const customerRec = await prisma.customer.upsert({
      where: { phone: customer.phone },
      update: { name: customer.name || customer.phone },
      create: { name: customer.name || customer.phone, phone: customer.phone },
    });

    const timeoutAt = new Date(Date.now() + 1000 * 60 * 5); // 5 minutes

    const hr = await prisma.helpRequest.create({
      data: { customerId: customerRec.id, question, aiAnswer, timeoutAt },
      include: { customer: true },
    });

    console.log(`SUPERVISOR NOTIFY: Request ${hr.id} from ${customerRec.phone}: "${question}"`);
    res.json(hr);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// --- Get pending requests ---
app.get('/api/help-requests/pending', async (req, res) => {
  try {
    const pending = await prisma.helpRequest.findMany({
      where: { status: 'PENDING' },
      include: { customer: true },
      orderBy: { createdAt: 'asc' },
    });
    res.json(pending);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// --- Get single request ---
app.get('/api/help-requests/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const r = await prisma.helpRequest.findUnique({ where: { id }, include: { customer: true } });
    if (!r) return res.status(404).json({ error: 'Not found' });
    res.json(r);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// --- Supervisor answers a request ---
app.post('/api/help-requests/:id/answer', async (req, res) => {
  try {
    const { id } = req.params;
    const { supervisorId, answer } = req.body;
    if (!answer) return res.status(400).json({ error: 'answer required' });

    const updated = await saveSupervisorAnswer(id, supervisorId, answer);
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// --- List learned answers ---
app.get('/api/learned-answers', async (req, res) => {
  try {
    const list = await prisma.learnedAnswer.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// --- Start server ---
app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
