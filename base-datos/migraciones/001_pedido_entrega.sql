/* =========================================================
   MIGRACIÓN 001 — Datos de entrega en pedido
   Agrega tipo_entrega y direccion_entrega, que el backend
   (server.js, POST/GET /api/pedidos) ya utiliza.
   Ejecutar UNA sola vez. Requiere MySQL 8.0.16+ (CHECK).
   ========================================================= */

USE `puntocolor`;

/* Antes de ejecutar, comprobar que NO existan:
   SHOW COLUMNS FROM pedido LIKE '%entrega%';   -- debe salir vacío */

ALTER TABLE `pedido`
  ADD COLUMN `tipo_entrega` varchar(20)
    COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'recoger'
    AFTER `fecha_requerida`,
  ADD COLUMN `direccion_entrega` text
    COLLATE utf8mb4_unicode_ci NULL
    AFTER `tipo_entrega`,
  ADD CONSTRAINT `chk_pedido_tipo_entrega`
    CHECK (`tipo_entrega` IN ('recoger', 'envio'));

/* Verificación:
   SHOW COLUMNS FROM pedido LIKE '%entrega%';   -- 2 filas
   SELECT id_pedido, folio, tipo_entrega, direccion_entrega FROM pedido;
                                                -- todos 'recoger' / NULL */

/* REVERTIR (solo si hace falta):
   ALTER TABLE `pedido`
     DROP CHECK `chk_pedido_tipo_entrega`,
     DROP COLUMN `direccion_entrega`,
     DROP COLUMN `tipo_entrega`; */
