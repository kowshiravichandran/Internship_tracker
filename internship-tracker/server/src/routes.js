import { Router } from 'express';
import mongoose from 'mongoose';
import Application, { STATUSES } from './model.js';

const router = Router();
const FIELDS = ['company', 'role', 'status', 'deadline', 'notes'];

// Accept only known fields, so clients cannot set _id or timestamps.
const pick = (body = {}) =>
  Object.fromEntries(FIELDS.filter((f) => f in body).map((f) => [f, body[f]]));

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function findOr404(req, res) {
  const found = mongoose.isValidObjectId(req.params.id) && (await Application.findById(req.params.id));
  if (!found) res.status(404).json({ error: 'Application not found' });
  return found;
}

router.get('/', async (req, res) => {
  const { status, q } = req.query;
  const filter = {};
  if (STATUSES.includes(status)) filter.status = status;
  if (typeof q === 'string' && q.trim()) {
    const rx = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ company: rx }, { role: rx }];
  }
  res.json(await Application.find(filter).sort({ createdAt: -1 }));
});

router.get('/stats', async (req, res) => {
  const rows = await Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const stats = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  rows.forEach((r) => (stats[r._id] = r.count));
  res.json(stats);
});

router.post('/', async (req, res) => {
  res.status(201).json(await Application.create(pick(req.body)));
});

router.put('/:id', async (req, res) => {
  const doc = await findOr404(req, res);
  if (!doc) return;
  doc.set(pick(req.body));
  res.json(await doc.save());
});

router.delete('/:id', async (req, res) => {
  const doc = await findOr404(req, res);
  if (!doc) return;
  await doc.deleteOne();
  res.status(204).end();
});

export default router;
