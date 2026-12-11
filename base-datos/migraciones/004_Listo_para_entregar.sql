USE puntocolor_equipo;

SELECT id_estado, nombre
FROM estado_pedido;

INSERT INTO estado_pedido (nombre, descripcion)
SELECT
    'Listo para entregar',
    'Pedido terminado y disponible para entrega'
WHERE NOT EXISTS (
    SELECT 1
    FROM estado_pedido
    WHERE nombre = 'Listo para entregar'
);