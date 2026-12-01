-- PUNTO COLOR EQUIPO - MIGRACION 001: pedidos de invitados
-- PRERREQUISITO: instalar el SQL de Xime en puntocolor_equipo primero.
-- HACER RESPALDO. Ejecutar UNA SOLA VEZ en MySQL Workbench.
-- No elimina tablas ni pedidos; no ejecutar sobre puntocolor (base original).
USE puntocolor_equipo;

CREATE TABLE invitado (
  id_invitado INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  telefono VARCHAR(20) NOT NULL,
  correo VARCHAR(150) NULL,
  fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE pedido MODIFY COLUMN id_usuario INT NULL;
ALTER TABLE pedido ADD COLUMN id_invitado INT NULL;
ALTER TABLE pedido ADD COLUMN seguimiento_hash CHAR(64) NULL;
ALTER TABLE pedido ADD CONSTRAINT fk_pedido_invitado
  FOREIGN KEY (id_invitado) REFERENCES invitado(id_invitado);
ALTER TABLE pedido ADD UNIQUE KEY uq_pedido_seguimiento_hash (seguimiento_hash);

CREATE TABLE diseno_pedido (
  id_diseno INT AUTO_INCREMENT PRIMARY KEY,
  id_detalle INT NOT NULL,
  posicion ENUM('frente', 'espalda') NOT NULL,
  archivo VARCHAR(255) NOT NULL,
  CONSTRAINT fk_diseno_detalle FOREIGN KEY (id_detalle)
    REFERENCES detalle_pedido(id_detalle),
  CONSTRAINT uq_diseno_posicion UNIQUE (id_detalle, posicion)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO estado_pedido (nombre, descripcion)
SELECT 'Listo para entregar', 'Pedido terminado y disponible para recoger'
WHERE NOT EXISTS (
  SELECT 1 FROM estado_pedido WHERE nombre = 'Listo para entregar'
);

-- Verificacion
SHOW COLUMNS FROM pedido LIKE 'id_invitado';
SHOW COLUMNS FROM pedido LIKE 'seguimiento_hash';
SHOW COLUMNS FROM pedido LIKE 'id_usuario';
SHOW TABLES LIKE 'invitado';
SHOW TABLES LIKE 'diseno_pedido';
