import pkg from 'pg';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const { Pool } = pkg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Intentar conexión a PostgreSQL con fallback gracioso a Mock DB para ejecución sin fricción
export const config = {
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'gmao_db',
  password: process.env.DB_PASSWORD || 'postgres',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  connectionTimeoutMillis: 2000
};

let pool = null;
let isPgConnected = false;

// Estado de base de datos en memoria (Fallback Demo Storage)
const memoryStore = {
  equipos: [
    { id: 1, codigo: 'EQ-CON-001', nombre: 'Prensa Hidráulica 200T', tipo: 'Conformado Mecánico', ubicacion: 'Área de conformado mecánico', marca: 'Enerpac', modelo: 'H-Frame 200', estado: 'operativo', created_at: new Date().toISOString() },
    { id: 2, codigo: 'EQ-CON-002', nombre: 'Máquina de Extrusión', tipo: 'Conformado Mecánico', ubicacion: 'Área de conformado mecánico', marca: 'Battenfeld-cincinnati', modelo: 'BEX-90', estado: 'detenido', created_at: new Date().toISOString() },
    { id: 3, codigo: 'EQ-MEC-001', nombre: 'Torno CNC Paralelo', tipo: 'Mecanizado', ubicacion: 'Mecanizado', marca: 'Haas', modelo: 'TL-2', estado: 'operativo', created_at: new Date().toISOString() },
    { id: 4, codigo: 'EQ-MEC-002', nombre: 'Fresadora Vertical Universal', tipo: 'Mecanizado', ubicacion: 'Mecanizado', marca: 'Lagun', modelo: 'FUV-150', estado: 'en mantenimiento', created_at: new Date().toISOString() },
    { id: 5, codigo: 'EQ-COR-001', nombre: 'Cortadora Láser de Fibra', tipo: 'Corte Industrial', ubicacion: 'Área de calderería', marca: 'Bystronic', modelo: 'ByStar 10kW', estado: 'operativo', created_at: new Date().toISOString() }
  ],
  solicitudes: [
    { id: 1, equipo_id: 2, equipo_nombre: 'Máquina de Extrusión', equipo_codigo: 'EQ-CON-002', fecha: '2026-07-26', descripcion: 'Fuga de aceite hidráulico en cilindro principal de la extrusora y sobrecalentamiento.', prioridad: 'alta', estado: 'Pendiente', created_at: new Date().toISOString() },
    { id: 2, equipo_id: 4, equipo_nombre: 'Fresadora Vertical Universal', equipo_codigo: 'EQ-MEC-002', fecha: '2026-07-23', descripcion: 'Ruido inusual en el husillo principal al operar a más de 1200 RPM.', prioridad: 'media', estado: 'Atendida', created_at: new Date().toISOString() },
    { id: 3, equipo_id: 1, equipo_nombre: 'Prensa Hidráulica 200T', equipo_codigo: 'EQ-CON-001', fecha: '2026-07-27', descripcion: 'Calibración de manómetro de presión de trabajo.', prioridad: 'baja', estado: 'Pendiente', created_at: new Date().toISOString() }
  ],
  ordenes: [
    { id: 1, solicitud_id: 2, equipo_id: 4, equipo_nombre: 'Fresadora Vertical Universal', equipo_codigo: 'EQ-MEC-002', tipo: 'correctivo', tecnico: 'Ing. Carlos Mendoza', fecha_programada: '2026-07-25', actividades: 'Reemplazo de rodamientos de husillo, alineación y prueba de balanceo dinámico.', estado: 'en proceso', fecha_finalizacion: null, costo_total: 350.00, created_at: new Date().toISOString() },
    { id: 2, solicitud_id: null, equipo_id: 1, equipo_nombre: 'Prensa Hidráulica 200T', equipo_codigo: 'EQ-CON-001', tipo: 'preventivo', tecnico: 'Téc. Roberto Gómez', fecha_programada: '2026-07-29', actividades: 'Cambio de filtro hidráulico, lubricación de guías y revisión de nivel de fluido.', estado: 'pendiente', fecha_finalizacion: null, costo_total: 120.00, created_at: new Date().toISOString() },
    { id: 3, solicitud_id: null, equipo_id: 3, equipo_nombre: 'Torno CNC Paralelo', equipo_codigo: 'EQ-MEC-001', tipo: 'preventivo', tecnico: 'Téc. Ana Martínez', fecha_programada: '2026-07-18', actividades: 'Limpieza profunda de virutas, cambio de refrigerante y verificación de ceros de ejes X/Z.', estado: 'finalizada', fecha_finalizacion: '2026-07-19', costo_total: 85.50, created_at: new Date().toISOString() }
  ],
  mantenimiento_preventivo: [
    { id: 1, equipo_id: 1, equipo_nombre: 'Prensa Hidráulica 200T', equipo_codigo: 'EQ-CON-001', nombre: 'Inspección de presión y purga de sistema hidráulico', frecuencia: 'mensual', fecha_ultimo: '2026-07-13', fecha_proximo: '2026-08-12', created_at: new Date().toISOString() },
    { id: 2, equipo_id: 2, equipo_nombre: 'Máquina de Extrusión', equipo_codigo: 'EQ-CON-002', nombre: 'Cambio de bandas de transmisión y lubricación de motores', frecuencia: 'trimestral', fecha_ultimo: '2026-05-19', fecha_proximo: '2026-08-17', created_at: new Date().toISOString() },
    { id: 3, equipo_id: 3, equipo_nombre: 'Torno CNC Paralelo', equipo_codigo: 'EQ-MEC-001', nombre: 'Revisión y calibración del torreta portaherramientas CNC', frecuencia: 'semestral', fecha_ultimo: '2026-03-29', fecha_proximo: '2026-09-26', created_at: new Date().toISOString() },
    { id: 4, equipo_id: 4, equipo_nombre: 'Fresadora Vertical Universal', equipo_codigo: 'EQ-MEC-002', nombre: 'Verificación de nivel de aceite de cabezal y limpieza de filtros', frecuencia: 'semanal', fecha_ultimo: '2026-07-23', fecha_proximo: '2026-07-30', created_at: new Date().toISOString() },
    { id: 5, equipo_id: 5, equipo_nombre: 'Cortadora Láser de Fibra', equipo_codigo: 'EQ-COR-001', nombre: 'Limpieza de lentes ópticas y alineación del resonador láser', frecuencia: 'anual', fecha_ultimo: '2025-10-01', fecha_proximo: '2026-10-01', created_at: new Date().toISOString() }
  ],
  repuestos: [
    { id: 1, codigo: 'REP-HYD-01', nombre: 'Filtro de Aceite Hidráulico Enerpac', cantidad: 12, precio_unitario: 45.50, created_at: new Date().toISOString() },
    { id: 2, codigo: 'REP-BEA-05', nombre: 'Rodamiento Cónico SKF 6208-2RS', cantidad: 8, precio_unitario: 28.00, created_at: new Date().toISOString() },
    { id: 3, codigo: 'REP-OIL-10', nombre: 'Aceite Hidráulico ISO VG 68 (20L)', cantidad: 5, precio_unitario: 85.00, created_at: new Date().toISOString() },
    { id: 4, codigo: 'REP-BLD-02', nombre: 'Juego de Cuchillas de Extrusión 90mm', cantidad: 3, precio_unitario: 210.00, created_at: new Date().toISOString() },
    { id: 5, codigo: 'REP-BEL-08', nombre: 'Banda de Transmisión Trapezoidal V-Belt', cantidad: 15, precio_unitario: 14.25, created_at: new Date().toISOString() }
  ],
  counters: { equipos: 6, solicitudes: 4, ordenes: 4, mantenimiento_preventivo: 6, repuestos: 6 }
};

export const initDatabase = async () => {
  try {
    pool = new Pool(config);
    const client = await pool.connect();
    isPgConnected = true;
    console.log(`[DB] Conectado exitosamente a PostgreSQL (${config.host}:${config.port}/${config.database})`);
    
    // Crear tablas si no existen
    const initSqlPath = path.join(__dirname, '..', '..', 'database', 'init.sql');
    if (fs.existsSync(initSqlPath)) {
      const sql = fs.readFileSync(initSqlPath, 'utf8');
      await client.query(sql);
      console.log('[DB] Tablas inicializadas correctamente en PostgreSQL');
    }
    
    client.release();
  } catch (err) {
    isPgConnected = false;
    console.warn(`[DB WARNING] No se pudo conectar a PostgreSQL (${err.message}). Usando almacenamiento demo en memoria para ejecución instantánea.`);
  }
};

export const query = async (text, params = []) => {
  if (isPgConnected && pool) {
    try {
      const res = await pool.query(text, params);
      return res;
    } catch (error) {
      console.error('[DB Error]', error.message);
      throw error;
    }
  } else {
    // Si no hay PostgreSQL activo, responder mediante el memoryStore helper
    return executeMemoryQuery(text, params);
  }
};

export const isPgActive = () => isPgConnected;
export const getMemoryStore = () => memoryStore;

// Ejecutor de consultas simulado para fallback sin Postgres
function executeMemoryQuery(text, params) {
  const queryStr = text.trim();
  const lowerQuery = queryStr.toLowerCase();

  // DASHBOARD COUNTS
  if (lowerQuery.includes('count(') && lowerQuery.includes('equipos')) {
    const totalEquipos = memoryStore.equipos.length;
    const operativos = memoryStore.equipos.filter(e => e.estado === 'operativo').length;
    const detenidos = memoryStore.equipos.filter(e => e.estado === 'detenido').length;
    const enMantenimiento = memoryStore.equipos.filter(e => e.estado === 'en mantenimiento').length;
    return { rows: [{ total_equipos: totalEquipos, operativos, detenidos, en_mantenimiento: enMantenimiento }] };
  }

  return { rows: [], rowCount: 0 };
}
