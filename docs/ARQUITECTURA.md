# Documentación de Arquitectura - GMAO / CMMS System

## 📐 Visión General de Arquitectura

El sistema adopta una arquitectura desacoplada por capas **Modular Monolith / RESTful Client-Server**, diseñada para optimizar la mantenibilidad, escalabilidad y claridad organizativa de código.

```
┌─────────────────────────────────────────────────────────┐
│              FRONTEND - SPA (Client Web)                 │
│      (HTML5 + Vanilla JS Modular + Vanilla CSS3)        │
└──────────────────────────┬──────────────────────────────┘
                           │  HTTP / REST JSON API
┌──────────────────────────▼──────────────────────────────┐
│              BACKEND - Express / Bun Server             │
│  ┌──────────────────────────────────────────────────┐   │
│  │ Modules: Equipos | Solicitudes | Órdenes         │   │
│  │          Preventivo | Repuestos | Dashboard       │   │
│  └──────────────────────────┬───────────────────────┘   │
│                             │                           │
│  ┌──────────────────────────▼───────────────────────┐   │
│  │ Shared Services: database.js | helpers | valid.  │   │
│  └──────────────────────────┬───────────────────────┘   │
└─────────────────────────────┼───────────────────────────┘
                              │ SQL Queries (pg Pool)
┌─────────────────────────────▼───────────────────────────┐
│               BASE DE DATOS - PostgreSQL                │
└─────────────────────────────────────────────────────────┘
```

---

## 📂 Estructura de Directorios

```
gmao-project/
├── backend/
│   ├── src/
│   │   ├── modules/
│   │   │   ├── equipos/
│   │   │   │   ├── equipos.routes.js
│   │   │   │   ├── equipos.model.js
│   │   │   │   └── equipos.controller.js
│   │   │   ├── solicitudes/
│   │   │   │   ├── solicitudes.routes.js
│   │   │   │   ├── solicitudes.model.js
│   │   │   │   └── solicitudes.controller.js
│   │   │   ├── ordenes/
│   │   │   │   ├── ordenes.routes.js
│   │   │   │   ├── ordenes.model.js
│   │   │   │   └── ordenes.controller.js
│   │   │   ├── mantenimiento-preventivo/
│   │   │   │   ├── preventivo.routes.js
│   │   │   │   ├── preventivo.model.js
│   │   │   │   └── preventivo.controller.js
│   │   │   ├── repuestos/
│   │   │   │   ├── repuestos.routes.js
│   │   │   │   ├── repuestos.model.js
│   │   │   │   └── repuestos.controller.js
│   │   │   └── dashboard/
│   │   │       ├── dashboard.routes.js
│   │   │       └── dashboard.controller.js
│   │   ├── shared/
│   │   │   ├── database.js     (Conexión a Postgres / Pool)
│   │   │   ├── helpers.js      (Respuestas estándar)
│   │   │   └── validators.js   (Validaciones de datos)
│   │   └── app.js              (Punto de entrada Express)
│   ├── database/
│   │   ├── init.sql            (Script DDL de tablas e índices)
│   │   ├── seeders/            (Datos de prueba por área)
│   │   └── migrations/
│   ├── .env
│   ├── .env.example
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

## 🗄️ Modelo Relacional de Datos

```mermaid
erDiagram
    EQUIPOS ||--o{ SOLICITUDES : "genera"
    EQUIPOS ||--o{ ORDENES : "requiere"
    EQUIPOS ||--o{ MANTENIMIENTO_PREVENTIVO : "programa"
    SOLICITUDES ||--o| ORDENES : "deriva en"
    
    EQUIPOS {
        int id PK
        string codigo UK
        string nombre
        string tipo
        string ubicacion
        string marca
        string modelo
        string estado
    }

    SOLICITUDES {
        int id PK
        int equipo_id FK
        date fecha
        string descripcion
        string prioridad
        string estado
    }

    ORDENES {
        int id PK
        int solicitud_id FK
        int equipo_id FK
        string tipo
        string tecnico
        date fecha_programada
        string actividades
        string estado
        date fecha_finalizacion
        decimal costo_total
    }

    MANTENIMIENTO_PREVENTIVO {
        int id PK
        int equipo_id FK
        string nombre
        string frecuencia
        date fecha_ultimo
        date fecha_proximo
    }

    REPUESTOS {
        int id PK
        string codigo UK
        string nombre
        int cantidad
        decimal precio_unitario
    }
```
