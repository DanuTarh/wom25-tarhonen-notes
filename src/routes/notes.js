import express from 'express';
import { prisma } from '../prisma.js';
import { auth } from '../middleware/auth.js';

export const notesRouter = express.Router();

// GET /boards/:boardId/notes
notesRouter.get('/boards/:boardId/notes', auth(true), async (req, res) => {
  const boardId = parseInt(req.params.boardId, 10);
  if (!req.user.boards || !req.user.boards.includes(boardId)) {
    return res.status(403).json({ error: 'Forbidden: no access to this board' });
  }
  const notes = await prisma.note.findMany({ where: { boardId } });
  res.json({ notes });
});

// POST /boards/:boardId/notes
notesRouter.post('/boards/:boardId/notes', auth(true), async (req, res) => {
  const boardId = parseInt(req.params.boardId, 10);
  if (!req.user.boards || !req.user.boards.includes(boardId)) {
    return res.status(403).json({ error: 'Forbidden: no access to this board' });
  }
  const { title, content, x, y, color } = req.body || {};
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Title required' });
  }
  const note = await prisma.note.create({
    data: { boardId, title: title.trim(), content, x: x || 0, y: y || 0, color }
  });
  res.status(201).json(note);
});

// PATCH /notes/:id
notesRouter.patch('/notes/:id', auth(true), async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const note = await prisma.note.findUnique({ where: { id } });
  if (!note) return res.status(404).json({ error: 'Note not found' });
  if (!req.user.boards || !req.user.boards.includes(note.boardId)) {
    return res.status(403).json({ error: 'Forbidden: no access to this board' });
  }
  const { title, content, x, y, color } = req.body || {};
  const updated = await prisma.note.update({
    where: { id },
    data: { title, content, x, y, color }
  });
  res.json(updated);
});

// DELETE /notes/:id
notesRouter.delete('/notes/:id', auth(true), async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const note = await prisma.note.findUnique({ where: { id } });
  if (!note) return res.status(404).json({ error: 'Note not found' });
  if (!req.user.boards || !req.user.boards.includes(note.boardId)) {
    return res.status(403).json({ error: 'Forbidden: no access to this board' });
  }
  await prisma.note.delete({ where: { id } });
  res.status(204).send();
});