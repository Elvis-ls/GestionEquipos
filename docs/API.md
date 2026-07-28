# Especificación de API RESTful - GMAO / CMMS System

Todas las respuestas de la API siguen una estructura JSON unificada:

```json
{
  "success": true,
  "message": "Mensaje descriptivo",
  "data": [...],
  "timestamp": "2026-07-28T11:40:00.000Z"
}
```

---

## 1. ⚙️ Equipos (`/api/equipos`)

| Método | Endpoint | Descripción | Body (JSON) |
|---|---|---|---|
| `GET` | `/api/equipos` | Obtener listado de todos los equipos | N/A |
| `GET` | `/api/equipos/:id` | Consultar equipo por ID | N/A |
| `POST` | `/api/equipos` | Registrar nuevo equipo | `{ codigo, nombre, tipo, ubicacion, marca, modelo, estado }` |
| `PUT` | `/api/equipos/:id` | Editar equipo existente | `{ codigo, nombre, tipo, ubicacion, marca, modelo, estado }` |
| `DELETE` | `/api/equipos/:id` | Eliminar equipo | N/A |

*Valores válidos de `estado`: `operativo`, `detenido`, `en mantenimiento`.*

---

## 2. 🚨 Solicitudes de Mantenimiento (`/api/solicitudes`)

| Método | Endpoint | Descripción | Body (JSON) |
|---|---|---|---|
| `GET` | `/api/solicitudes` | Listar solicitudes registradas | N/A |
| `GET` | `/api/solicitudes/:id` | Consultar solicitud por ID | N/A |
| `POST` | `/api/solicitudes` | Crear solicitud por avería | `{ equipo_id, fecha, descripcion, prioridad, estado }` |
| `PUT` | `/api/solicitudes/:id` | Editar solicitud | `{ equipo_id, fecha, descripcion, prioridad, estado }` |
| `DELETE` | `/api/solicitudes/:id` | Eliminar solicitud | N/A |

*Valores válidos de `prioridad`: `baja`, `media`, `alta`.*  
*Valores válidos de `estado`: `Pendiente`, `Atendida`, `Cancelada`.*

---

## 3. 🛠️ Órdenes de Trabajo (`/api/ordenes`)

| Método | Endpoint | Descripción | Query Params / Body |
|---|---|---|---|
| `GET` | `/api/ordenes` | Listar u obtener con filtros | `?equipo_id=&tipo=&estado=&fecha_inicio=&fecha_fin=` |
| `GET` | `/api/ordenes/:id` | Consultar OT por ID | N/A |
| `POST` | `/api/ordenes` | Crear OT (directa o desde solicitud) | `{ solicitud_id?, equipo_id, tipo, tecnico, fecha_programada, actividades, estado, fecha_finalizacion?, costo_total? }` |
| `PUT` | `/api/ordenes/:id` | Editar OT | Payload completo de OT |
| `DELETE` | `/api/ordenes/:id` | Eliminar OT | N/A |

*Valores válidos de `tipo`: `preventivo`, `correctivo`.*  
*Valores válidos de `estado`: `pendiente`, `en proceso`, `finalizada`.*

---

## 4. 📅 Mantenimiento Preventivo (`/api/mantenimiento-preventivo`)

| Método | Endpoint | Descripción | Body (JSON) |
|---|---|---|---|
| `GET` | `/api/mantenimiento-preventivo` | Listar tareas preventivas | N/A |
| `POST` | `/api/mantenimiento-preventivo` | Registrar tarea preventiva | `{ equipo_id, nombre, frecuencia, fecha_ultimo, fecha_proximo }` |
| `PUT` | `/api/mantenimiento-preventivo/:id` | Editar tarea preventiva | Payload completo |
| `DELETE` | `/api/mantenimiento-preventivo/:id` | Eliminar tarea preventiva | N/A |

*Frecuencias válidas: `semanal`, `mensual`, `trimestral`, `semestral`, `anual`.*

---

## 5. 📦 Repuestos / Inventario (`/api/repuestos`)

| Método | Endpoint | Descripción | Body (JSON) |
|---|---|---|---|
| `GET` | `/api/repuestos` | Consultar inventario completo | N/A |
| `POST` | `/api/repuestos` | Registrar nuevo repuesto | `{ codigo, nombre, cantidad, precio_unitario }` |
| `PUT` | `/api/repuestos/:id` | Editar repuesto | `{ codigo, nombre, cantidad, precio_unitario }` |
| `DELETE` | `/api/repuestos/:id` | Eliminar repuesto | N/A |

---

## 6. 📊 Dashboard (`/api/dashboard/summary`)

| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/api/dashboard/summary` | Retorna los conteos ejecutivos consolidated para el panel principal |
