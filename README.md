# GMAO / CMMS System - Gestión de Mantenimiento Asistido por Ordenador

Sistema web integral de Gestión de Mantenimiento Asistido por Ordenador (GMAO / CMMS) desarrollado bajo arquitectura modular de 3 capas con backend en **Express / Bun + PostgreSQL** y frontend interactivo de alto impacto visual (**HTML5 + Vanilla JS + CSS3 Dark Slate Modern UI**).

---

## 🚀 Alcance Funcional Incorporado

1. **Gestión de Equipos**: Registro, edición, eliminación y consulta de activos industriales. Campos: Código, Nombre, Tipo, Ubicación por área (ej. *Área de conformado mecánico*, *Mecanizado*), Marca, Modelo y Estado (`operativo`, `detenido`, `en mantenimiento`).
2. **Solicitudes de Mantenimiento**: Registro de averías indicando equipo afectado, fecha, descripción del problema, prioridad (`baja`, `media`, `alta`) y estado (`Pendiente`, `Atendida`, `Cancelada`). Permite conversión a Orden de Trabajo con 1-click.
3. **Órdenes de Trabajo (OT)**: Creación de órdenes directas o derivadas de una solicitud. Registro de tipo (`preventivo` o `correctivo`), técnico responsable, fecha programada, actividades realizada/por realizar, estado (`pendiente`, `en proceso`, `finalizada`), fecha de finalización y costo total.
4. **Mantenimiento Preventivo**: Planificación de rutinas periódicas con frecuencia (`semanal`, `mensual`, `trimestral`, `semestral`, `anual`), fecha de último mantenimiento y cálculo/alerta del próximo mantenimiento.
5. **Inventario de Repuestos**: Control de stock y valoración con código, nombre, cantidad disponible y precio unitario.
6. **Panel Principal (Dashboard)**: KPIs ejecutivos en tiempo real con contadores de equipos (total, operativos, detenidos, en mantenimiento), solicitudes pendientes, estado de órdenes, total de mantenimientos preventivos e inventario.
7. **Módulo de Reportes Básicos**: Filtro dinámico multicriterio por equipo, tipo de mantenimiento, estado y fecha. Herramientas de exportación instantánea a **CSV** e **Impresión estructurada**.

---

## 📂 Arquitectura del Proyecto

```
gmao-project/
├── backend/
│   ├── src/
│   │   ├── modules/
│   │   │   ├── equipos/
│   │   │   ├── solicitudes/
│   │   │   ├── ordenes/
│   │   │   ├── mantenimiento-preventivo/
│   │   │   ├── repuestos/
│   │   │   └── dashboard/
│   │   ├── shared/
│   │   │   ├── database.js
│   │   │   ├── helpers.js
│   │   │   └── validators.js
│   │   └── app.js
│   ├── database/
│   │   ├── init.sql
│   │   └── seeders/
│   └── package.json
├── frontend/
│   └── public/
│       ├── index.html
│       ├── css/
│       │   └── style.css
│       └── js/
│           ├── app.js
│           ├── dashboard.js
│           ├── equipos.js
│           ├── solicitudes.js
│           ├── ordenes.js
│           ├── preventivo.js
│           ├── repuestos.js
│           └── reportes.js
├── docs/
│   ├── INSTALACION.md
│   ├── ARQUITECTURA.md
│   └── API.md
└── README.md
```

---

## ⚡ Inicio Rápido

1. Clone o navegue a la carpeta del proyecto:
   ```bash
   cd backend
   ```
2. Instale las dependencias:
   ```bash
   npm install
   ```
3. Inicie el servidor:
   ```bash
   npm run dev
   ```
   o con Bun:
   ```bash
   bun run bun:dev
   ```
4. Abra su navegador en `http://localhost:3000`.

Para más detalles sobre la configuración de PostgreSQL, consulte [docs/INSTALACION.md](docs/INSTALACION.md).
