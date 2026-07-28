-- Seeders con datos iniciales para la base de datos GMAO

INSERT INTO equipos (codigo, nombre, tipo, ubicacion, marca, modelo, estado) VALUES
('EQ-CON-001', 'Prensa Hidráulica 200T', 'Conformado Mecánico', 'Área de conformado mecánico', 'Enerpac', 'H-Frame 200', 'operativo'),
('EQ-CON-002', 'Máquina de Extrusión', 'Conformado Mecánico', 'Área de conformado mecánico', 'Battenfeld-cincinnati', 'BEX-90', 'detenido'),
('EQ-MEC-001', 'Torno CNC Pararelo', 'Mecanizado', 'Mecanizado', 'Haas', 'TL-2', 'operativo'),
('EQ-MEC-002', 'Fresadora Vertical Universal', 'Mecanizado', 'Mecanizado', 'Lagun', 'FUV-150', 'en mantenimiento'),
('EQ-COR-001', 'Cortadora Láser de Fibra', 'Corte Industrial', 'Área de calderería', 'Bystronic', 'ByStar 10kW', 'operativo')
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO solicitudes (equipo_id, fecha, descripcion, prioridad, estado) VALUES
(2, CURRENT_DATE - INTERVAL '2 days', 'Fuga de aceite hidráulico en cilindro principal de la extrusora y sobrecalentamiento.', 'alta', 'Pendiente'),
(4, CURRENT_DATE - INTERVAL '5 days', 'Ruido inusual en el husillo principal al operar a más de 1200 RPM.', 'media', 'Atendida'),
(1, CURRENT_DATE - INTERVAL '1 day', 'Calibración de manómetro de presión de trabajo.', 'baja', 'Pendiente');

INSERT INTO ordenes (solicitud_id, equipo_id, tipo, tecnico, fecha_programada, actividades, estado, fecha_finalizacion, costo_total) VALUES
(2, 4, 'correctivo', 'Ing. Carlos Mendoza', CURRENT_DATE - INTERVAL '3 days', 'Reemplazo de rodamientos de husillo, alineación y prueba de balanceo dinámico.', 'en proceso', NULL, 350.00),
(NULL, 1, 'preventivo', 'Téc. Roberto Gómez', CURRENT_DATE + INTERVAL '1 day', 'Cambio de filtro hidráulico, lubricación de guías y revisión de nivel de fluido.', 'pendiente', NULL, 120.00),
(NULL, 3, 'preventivo', 'Téc. Ana Martínez', CURRENT_DATE - INTERVAL '10 days', 'Limpieza profunda de virutas, cambio de refrigerante y verificación de ceros de ejes X/Z.', 'finalizada', CURRENT_DATE - INTERVAL '9 days', 85.50);

INSERT INTO mantenimiento_preventivo (equipo_id, nombre, frecuencia, fecha_ultimo, fecha_proximo) VALUES
(1, 'Inspección de presión y purga de sistema hidráulico', 'mensual', CURRENT_DATE - INTERVAL '15 days', CURRENT_DATE + INTERVAL '15 days'),
(2, 'Cambio de bandas de transmisión y lubricación de motores', 'trimestral', CURRENT_DATE - INTERVAL '70 days', CURRENT_DATE + INTERVAL '20 days'),
(3, 'Revisión y calibración del torreta portaherramientas CNC', 'semestral', CURRENT_DATE - INTERVAL '120 days', CURRENT_DATE + INTERVAL '60 days'),
(4, 'Verificación de nivel de aceite de cabezal y limpieza de filtros', 'semanal', CURRENT_DATE - INTERVAL '5 days', CURRENT_DATE + INTERVAL '2 days'),
(5, 'Limpieza de lentes ópticas y alineación del resonador láser', 'anual', CURRENT_DATE - INTERVAL '300 days', CURRENT_DATE + INTERVAL '65 days');

INSERT INTO repuestos (codigo, nombre, cantidad, precio_unitario) VALUES
('REP-HYD-01', 'Filtro de Aceite Hidráulico Enerpac', 12, 45.50),
('REP-BEA-05', 'Rodamiento Cónico SKF 6208-2RS', 8, 28.00),
('REP-OIL-10', 'Aceite Hidráulico ISO VG 68 (20L)', 5, 85.00),
('REP-BLD-02', 'Juego de Cuchillas de Extrusión 90mm', 3, 210.00),
('REP-BEL-08', 'Banda de Transmisión Trapezoidal V-Belt', 15, 14.25)
ON CONFLICT (codigo) DO NOTHING;
