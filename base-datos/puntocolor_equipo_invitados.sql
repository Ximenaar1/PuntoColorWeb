USE puntocolor_equipo;

-- Agregar relación entre pedidos e invitados.
ALTER TABLE pedido
ADD COLUMN id_invitado INT NULL;

-- Crear la clave foránea.
ALTER TABLE pedido
ADD CONSTRAINT fk_pedido_invitado
FOREIGN KEY (id_invitado)
REFERENCES invitado(id_invitado);

USE puntocolor_equipo;

SHOW COLUMNS FROM pedido LIKE 'id_invitado';
SELECT
    p.id_pedido,
    p.folio,
    p.id_usuario,
    p.id_invitado,
    COALESCE(u.nombre, i.nombre) AS cliente,
    ep.nombre AS estado
FROM pedido p
LEFT JOIN usuario u
    ON u.id_usuario = p.id_usuario
LEFT JOIN invitado i
    ON i.id_invitado = p.id_invitado
INNER JOIN estado_pedido ep
    ON ep.id_estado = p.id_estado
ORDER BY p.id_pedido DESC;

SHOW CREATE TABLE puntocolor_equipo.pedido;