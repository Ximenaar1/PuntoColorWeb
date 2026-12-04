SELECT TABLE_SCHEMA, TABLE_NAME, COLUMN_NAME
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA IN ('puntocolor', 'puntocolor_equipo')
  AND TABLE_NAME = 'pedido'
  AND COLUMN_NAME IN ('id_invitado', 'seguimiento_hash', 'id_usuario')
ORDER BY TABLE_SCHEMA, COLUMN_NAME;

USE puntocolor_equipo;

SHOW COLUMNS FROM pedido LIKE 'id_invitado';
SHOW COLUMNS FROM pedido LIKE 'seguimiento_hash';
SHOW COLUMNS FROM pedido LIKE 'id_usuario';

SHOW TABLES LIKE 'invitado';
SHOW TABLES LIKE 'diseno_pedido';

SHOW COLUMNS FROM usuario
SELECT
u.id_usuario,
u.nombre,
u.contrasena
FROM usuario u

