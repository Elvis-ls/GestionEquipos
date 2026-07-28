import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDatabase } from './shared/database.js';

// Importar Rutas de Módulos
import equiposRoutes from './modules/equipos/equipos.routes.js';
import solicitudesRoutes from './modules/solicitudes/solicitudes.routes.js';
import ordenesRoutes from './modules/ordenes/ordenes.routes.js';
import preventivoRoutes from './modules/mantenimiento-preventivo/preventivo.routes.js';
import repuestosRoutes from './modules/repuestos/repuestos.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globales
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir frontend de forma estática desde frontend/public
const frontendPath = path.join(__dirname, '..', '..', 'frontend', 'public');
app.use(express.static(frontendPath));

// Rutas de API RESTful
app.use('/api/equipos', equiposRoutes);
app.use('/api/solicitudes', solicitudesRoutes);
app.use('/api/ordenes', ordenesRoutes);
app.use('/api/mantenimiento-preventivo', preventivoRoutes);
app.use('/api/repuestos', repuestosRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Ruta de Salud / Healthcheck
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    app: 'GMAO / CMMS System API',
    time: new Date().toISOString()
  });
});

// Fallback para SPA en cualquier otra ruta
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Inicializar DB y Arrancar Servidor
async function startServer() {
  await initDatabase();
  app.listen(PORT, () => {
    console.log(`\n==================================================`);
    console.log(`🚀 GMAO Backend Server iniciado en puerto ${PORT}`);
    console.log(`🔗 URL App Client: http://localhost:${PORT}`);
    console.log(`📡 URL REST API:    http://localhost:${PORT}/api`);
    console.log(`==================================================\n`);
  });
}

startServer();
