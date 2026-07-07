CREATE DATABASE IF NOT EXISTS ECOMAP;
USE ECOMAP;

CREATE TABLE roles (
    id_rol INT AUTO_INCREMENT PRIMARY KEY,
    nombre_rol VARCHAR(50) NOT NULL,
    descripcion VARCHAR(150)
);

CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(120) NOT NULL UNIQUE,
    contrasena VARCHAR(255) NOT NULL,
    estado VARCHAR(20) DEFAULT 'ACTIVO',
    id_rol INT NOT NULL,
    FOREIGN KEY (id_rol) REFERENCES roles(id_rol)
);

CREATE TABLE centros_reciclaje (
    id_centro INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    direccion VARCHAR(200) NOT NULL,
    latitud DECIMAL(10,8) NOT NULL,
    longitud DECIMAL(11,8) NOT NULL,
    telefono VARCHAR(30),
    correo VARCHAR(120),
    horario VARCHAR(150),
    estado VARCHAR(20) DEFAULT 'ACTIVO',
    id_usuario INT NOT NULL,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
);

CREATE TABLE materiales (
    id_material INT AUTO_INCREMENT PRIMARY KEY,
    nombre_material VARCHAR(80) NOT NULL,
    descripcion VARCHAR(150)
);

CREATE TABLE centro_material (
    id_centro_material INT AUTO_INCREMENT PRIMARY KEY,
    id_centro INT NOT NULL,
    id_material INT NOT NULL,
    observaciones VARCHAR(200),
    FOREIGN KEY (id_centro) REFERENCES centros_reciclaje(id_centro),
    FOREIGN KEY (id_material) REFERENCES materiales(id_material)
);

CREATE TABLE consultas_busqueda (
    id_consulta INT AUTO_INCREMENT PRIMARY KEY,
    texto_busqueda VARCHAR(150),
    tipo_material VARCHAR(80),
    zona VARCHAR(100),
    fecha_consulta DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ubicaciones_usuario (
    id_ubicacion INT AUTO_INCREMENT PRIMARY KEY,
    latitud DECIMAL(10,8) NOT NULL,
    longitud DECIMAL(11,8) NOT NULL,
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE estadisticas_ambientales (
    id_estadistica INT AUTO_INCREMENT PRIMARY KEY,
    zona VARCHAR(100) NOT NULL,
    cantidad_centros INT NOT NULL,
    nivel_cobertura VARCHAR(50),
    fecha_analisis DATETIME DEFAULT CURRENT_TIMESTAMP
);