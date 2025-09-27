import express from 'express';
import cors from 'cors';
import { notesRouter } from './routes/notes.js';

const app = express();

app.use(cors({ origin: '*', methods: ['GET', 'POST', 'PATCH', 'DELETE'] }));
app.use(express.json());

app.use('/', notesRouter);

app.get('/health', (_, res) => res.send('ok'));

const PORT = process.env.PORT || 4002;
app.listen(PORT, () => console.log(`Notes API running on port ${PORT}`));