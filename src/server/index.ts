import dotenv from 'dotenv';
dotenv.config();

import { app } from './app';

const PORT = Number(process.env.PORT || 4410);

app.listen(PORT, () => {
  console.log(`[VisaFácil Server] API escuchando en http://localhost:${PORT}`);
});
