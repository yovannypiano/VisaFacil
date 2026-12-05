import 'dotenv/config';
import { app } from './app';

const parsedPort = Number.parseInt(process.env.PORT || '4410', 10);
const PORT = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 4410;

app.listen(PORT, () => {
  console.log(`[VisaFácil Server] API escuchando en puerto ${PORT}`);
});
