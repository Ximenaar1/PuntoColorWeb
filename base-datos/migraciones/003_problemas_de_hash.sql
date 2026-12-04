-- problemas del hash

USE puntocolor_equipo;

ALTER TABLE pedido
ADD COLUMN seguimiento_hash CHAR(64) NULL;

ALTER TABLE pedido
ADD UNIQUE KEY uq_pedido_seguimiento_hash (seguimiento_hash);

DESCRIBE pedido;
SHOW COLUMNS FROM pedido LIKE 'seguimiento_hash';