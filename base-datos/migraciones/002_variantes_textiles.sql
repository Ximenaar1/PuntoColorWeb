-- MIGRACION 002: VARIANTES TEXTILES
-- Ejecutar una sola vez.
-- Requiere respaldo previo de la base de datos.

USE puntocolor_equipo;

-- 1. Crear catálogo de públicos.

CREATE TABLE publico (
    id_publico INT NOT NULL AUTO_INCREMENT,
    nombre VARCHAR(30) NOT NULL,
    PRIMARY KEY (id_publico),
    UNIQUE KEY uq_publico_nombre (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

INSERT INTO publico (id_publico, nombre)
VALUES
    (1, 'Adulto'),
    (2, 'Juvenil'),
    (3, 'Infantil');

-- 2. Crear catálogo de cortes.

CREATE TABLE corte (
    id_corte INT NOT NULL AUTO_INCREMENT,
    nombre VARCHAR(30) NOT NULL,
    PRIMARY KEY (id_corte),
    UNIQUE KEY uq_corte_nombre (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

INSERT INTO corte (id_corte, nombre)
VALUES
    (1, 'Unisex'),
    (2, 'Dama'),
    (3, 'Caballero'),
    (4, 'No aplica');

-- 3. Ampliar la tabla de variantes.
-- Los valores predeterminados conservan
-- la compatibilidad con las variantes existentes.

ALTER TABLE producto_variante
    ADD COLUMN id_publico INT NOT NULL DEFAULT 1
        AFTER id_producto,
    ADD COLUMN id_corte INT NOT NULL DEFAULT 1
        AFTER id_publico,
    ADD CONSTRAINT fk_variante_publico
        FOREIGN KEY (id_publico)
        REFERENCES publico(id_publico),
    ADD CONSTRAINT fk_variante_corte
        FOREIGN KEY (id_corte)
        REFERENCES corte(id_corte);

-- 4. Sustituir la restricción anterior.

ALTER TABLE producto_variante
    ADD UNIQUE KEY uq_variante_textil (
        id_producto,
        id_publico,
        id_corte,
        id_talla,
        id_color
    ),
    DROP INDEX uq_producto_talla_color;

-- 5. Ampliar catálogo de tallas.

INSERT INTO talla (nombre, descripcion)
VALUES
    ('XCH', 'Talla extra chica'),
    ('XG', 'Talla extra grande'),
    ('2XG', 'Talla doble extra grande'),
    ('3XG', 'Talla triple extra grande'),
    ('Unitalla', 'Talla única'),
    ('4', 'Talla infantil 4'),
    ('6', 'Talla infantil 6'),
    ('8', 'Talla infantil 8'),
    ('10', 'Talla infantil 10'),
    ('12', 'Talla 12'),
    ('14', 'Talla 14'),
    ('16', 'Talla 16')
ON DUPLICATE KEY UPDATE
    nombre = VALUES(nombre);

-- 6. Verificar la migración.

SELECT * FROM publico;

SELECT * FROM corte;

SELECT * FROM talla;

SELECT * FROM producto_variante;

SHOW INDEX FROM producto_variante;