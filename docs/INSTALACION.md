# Guía de Instalación y Despliegue - GMAO / CMMS System

Este documento describe los pasos detallados para instalar, configurar y ejecutar la aplicación de Gestión de Mantenimiento Asistido por Ordenador (GMAO).

---

## 📋 Requisitos Previos

1. **Entorno de Ejecución Backend**:
   - **Node.js**: v18.0 o superior (verificado con Node.js v24+), O
   - **Bun**: v1.0.0 o superior (`bun` ejecutable).
2. **Base de Datos**:
   - **PostgreSQL**: v12.0 o superior.
3. **Navegador Web**:
   - Google Chrome, Firefox, Safari o Microsoft Edge moderno.

---

## 🛠️ Paso 1: Configuración de Base de Datos PostgreSQL

1. Inicie su servidor de PostgreSQL.
2. Cree la base de datos para el proyecto:
   ```sql
   CREATE DATABASE gmao_db;
   ```
3. Ejecute el script de estructura inicial `backend/database/init.sql`:
   ```bash
   psql -U postgres -d gmao_db -f backend/database/init.sql
   ```
4. (Opcional) Cargue los datos de prueba iniciales:
   ```bash
   psql -U postgres -d gmao_db -f backend/database/seeders/seed.sql
   ```

---

## ⚙️ Paso 2: Configuración de Variables de Entorno

En la carpeta `backend/`, copie o edite el archivo `.env`:

```ini
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=gmao_db
DB_USER=postgres
DB_PASSWORD=postgres
```

> **Nota de Resiliencia**: Si PostgreSQL no está instalado o activo en el equipo de desarrollo, la aplicación cuenta con un motor de almacenamiento demo automático en memoria, permitiendo evaluar e interactuar con toda la suite sin errores de arranque.

---

## 🚀 Paso 3: Instalación de Dependencias e Invocación

Navegue al directorio `backend/`:

```bash
cd backend
npm install
```

### Ejecutar con Node.js:
```bash
npm start
```
O para modo desarrollo con recarga automática:
```bash
npm run dev
```

### Ejecutar con Bun:
```bash
bun run bun:start
```
O para modo desarrollo:
```bash
bun run bun:dev
```

---

## 🌐 Paso 4: Acceso al Sistema

Una vez iniciado el servidor, abra su navegador e ingrese a:

```http
http://localhost:3000
```

El frontend web se servirá automáticamente de forma unificada en dicho puerto.
