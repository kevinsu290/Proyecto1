import express from 'express';
import cors from 'cors';
import solicitudes from './routes/solicitudes.js';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/solicitudes', solicitudes);

export default app;
