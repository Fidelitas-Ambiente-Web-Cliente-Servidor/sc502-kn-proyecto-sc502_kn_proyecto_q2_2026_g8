CREATE DATABASE IF NOT EXISTS ECOMAP
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE ECOMAP;

CREATE TABLE IF NOT EXISTS roles (
    id_rol INT NOT NULL AUTO_INCREMENT,
    nombre_rol VARCHAR(50) NOT NULL,
    descripcion VARCHAR(150) NULL,

    PRIMARY KEY (id_rol),
    UNIQUE KEY uq_rol_nombre (nombre_rol)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario INT NOT NULL AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(120) NOT NULL,
    contrasena VARCHAR(255) NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'ACTIVO',
    id_rol INT NOT NULL,

    PRIMARY KEY (id_usuario),
    UNIQUE KEY uq_usuario_correo (correo),

    CONSTRAINT fk_usuario_rol
        FOREIGN KEY (id_rol)
        REFERENCES roles (id_rol)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS centros_reciclaje (
    id_centro INT NOT NULL AUTO_INCREMENT,
    nombre VARCHAR(120) NOT NULL,
    direccion VARCHAR(200) NOT NULL,
    latitud DECIMAL(10,8) NOT NULL,
    longitud DECIMAL(11,8) NOT NULL,
    telefono VARCHAR(30) NULL,
    correo VARCHAR(120) NULL,
    horario VARCHAR(150) NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'ACTIVO',
    id_usuario INT NOT NULL,

    PRIMARY KEY (id_centro),

    CONSTRAINT fk_centro_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES usuarios (id_usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS materiales (
    id_material INT NOT NULL AUTO_INCREMENT,
    nombre_material VARCHAR(80) NOT NULL,
    descripcion VARCHAR(150) NULL,

    PRIMARY KEY (id_material),
    UNIQUE KEY uq_material_nombre (nombre_material)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS centro_material (
    id_centro_material INT NOT NULL AUTO_INCREMENT,
    id_centro INT NOT NULL,
    id_material INT NOT NULL,
    observaciones VARCHAR(200) NULL,

    PRIMARY KEY (id_centro_material),

    UNIQUE KEY uq_centro_material (
        id_centro,
        id_material
    ),

    CONSTRAINT fk_centro_material_centro
        FOREIGN KEY (id_centro)
        REFERENCES centros_reciclaje (id_centro)
        ON DELETE CASCADE,

    CONSTRAINT fk_centro_material_material
        FOREIGN KEY (id_material)
        REFERENCES materiales (id_material)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS ubicaciones_usuario (
    id_ubicacion INT NOT NULL AUTO_INCREMENT,
    latitud DECIMAL(10,8) NOT NULL,
    longitud DECIMAL(11,8) NOT NULL,
    fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id_ubicacion)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS consultas_busqueda (
    id_consulta INT NOT NULL AUTO_INCREMENT,
    texto_busqueda VARCHAR(150) NULL,
    tipo_material VARCHAR(80) NULL,
    zona VARCHAR(100) NULL,
    fecha_consulta DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id_consulta)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS estadisticas_ambientales (
    id_estadistica INT NOT NULL AUTO_INCREMENT,
    zona VARCHAR(100) NOT NULL,
    cantidad_centros INT NOT NULL DEFAULT 0,
    nivel_cobertura VARCHAR(50) NULL,
    fecha_analisis DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id_estadistica)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


INSERT IGNORE INTO roles (
    id_rol,
    nombre_rol,
    descripcion
) VALUES (
    1,
    'Administrador',
    'Gestiona usuarios, centros y materiales del sistema'
);


INSERT IGNORE INTO usuarios (
    id_usuario,
    nombre,
    correo,
    contrasena,
    estado,
    id_rol
) VALUES (
    1,
    'Administrador EcoMap',
    'admin@ecomap.com',
    SHA2('123456', 256),
    'ACTIVO',
    1
);


INSERT IGNORE INTO materiales (
    id_material,
    nombre_material,
    descripcion
) VALUES
    (1, 'Papel', 'Papel limpio y seco'),
    (2, 'Cartón', 'Cartón limpio y compactado'),
    (3, 'Plástico', 'Envases plásticos lavados'),
    (4, 'Vidrio', 'Botellas y recipientes de vidrio'),
    (5, 'Aluminio', 'Envases y piezas de aluminio'),
    (6, 'Latas', 'Latas limpias y comprimidas'),
    (7, 'Electrónicos', 'Equipos y accesorios electrónicos'),
    (8, 'Baterías', 'Baterías de uso doméstico'),
    (9, 'Metal', 'Piezas y residuos metálicos'),
    (10, 'Ropa', 'Textiles limpios y reutilizables');


INSERT IGNORE INTO centros_reciclaje (
    id_centro,
    nombre,
    direccion,
    latitud,
    longitud,
    telefono,
    correo,
    horario,
    estado,
    id_usuario
) VALUES
    (
        1,
        'Centro de Reciclaje San José',
        'San José Centro, Costa Rica',
        9.92810000,
        -84.09070000,
        '2222-0001',
        'sanjose@ecomap.cr',
        'Lunes a sábado, 8:00 a.m. - 5:00 p.m.',
        'ACTIVO',
        1
    ),
    (
        2,
        'Punto Verde Heredia',
        'Heredia Centro, Costa Rica',
        9.99810000,
        -84.11700000,
        '2260-0002',
        'heredia@ecomap.cr',
        'Lunes a viernes, 7:00 a.m. - 4:00 p.m.',
        'ACTIVO',
        1
    ),
    (
        3,
        'Centro Ambiental Cartago',
        'Cartago Centro, Costa Rica',
        9.86440000,
        -83.91940000,
        '2550-0003',
        'cartago@ecomap.cr',
        'Lunes a viernes, 8:00 a.m. - 4:30 p.m.',
        'ACTIVO',
        1
    ),
    (
        4,
        'Eco Punto Alajuela',
        'Alajuela Centro, Costa Rica',
        10.01630000,
        -84.21160000,
        '2440-0004',
        'alajuela@ecomap.cr',
        'Lunes a domingo, 9:00 a.m. - 6:00 p.m.',
        'ACTIVO',
        1
    ),
    (
        5,
        'Green Point San Pedro',
        'San Pedro, Montes de Oca, Costa Rica',
        9.93470000,
        -84.05000000,
        '2280-0005',
        'sanpedro@ecomap.cr',
        'Lunes a sábado, 7:00 a.m. - 5:00 p.m.',
        'ACTIVO',
        1
    );


INSERT IGNORE INTO centro_material (
    id_centro_material,
    id_centro,
    id_material,
    observaciones
) VALUES
    (1, 1, 1, 'Entregar limpio y seco'),
    (2, 1, 2, 'Entregar limpio y seco'),
    (3, 1, 3, 'Entregar limpio y seco'),
    (4, 1, 4, 'Entregar limpio y seco'),

    (5, 2, 2, 'Separar por tipo de material'),
    (6, 2, 5, 'Separar por tipo de material'),
    (7, 2, 7, 'Separar por tipo de material'),

    (8, 3, 1, 'No entregar material contaminado'),
    (9, 3, 3, 'No entregar material contaminado'),
    (10, 3, 4, 'No entregar material contaminado'),

    (11, 4, 2, 'Compactar antes de entregar'),
    (12, 4, 3, 'Compactar antes de entregar'),
    (13, 4, 6, 'Compactar antes de entregar'),

    (14, 5, 1, 'Consultar antes de llevar electrónicos'),
    (15, 5, 7, 'Consultar antes de llevar electrónicos'),
    (16, 5, 8, 'Consultar antes de llevar electrónicos');


INSERT IGNORE INTO estadisticas_ambientales (
    id_estadistica,
    zona,
    cantidad_centros,
    nivel_cobertura
) VALUES (
    1,
    'Gran Área Metropolitana',
    5,
    'Cobertura inicial'
);