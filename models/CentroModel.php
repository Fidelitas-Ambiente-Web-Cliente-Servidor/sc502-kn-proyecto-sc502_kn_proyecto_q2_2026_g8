<?php

declare(strict_types=1);

final class CentroModel
{
    private PDO $db;

    public function __construct()
    {
        $this->db = require __DIR__ . '/../config/database.php';
    }

    public function getAll(): array
    {
        $sql = $this->selectBase() . '
            GROUP BY
                c.id_centro,
                c.nombre,
                c.direccion,
                c.horario,
                c.telefono,
                c.correo,
                c.latitud,
                c.longitud,
                c.estado
            ORDER BY c.nombre ASC
        ';

        $rows = $this->db->query($sql)->fetchAll();

        return array_map(
            [$this, 'hydrate'],
            $rows
        );
    }

    public function getById(int $id): array|false
    {
        $sql = $this->selectBase() . '
            WHERE c.id_centro = :id
            GROUP BY
                c.id_centro,
                c.nombre,
                c.direccion,
                c.horario,
                c.telefono,
                c.correo,
                c.latitud,
                c.longitud,
                c.estado
        ';

        $statement = $this->db->prepare($sql);

        $statement->execute([
            ':id' => $id
        ]);

        $row = $statement->fetch();

        return $row
            ? $this->hydrate($row)
            : false;
    }

    public function create(array $data): array
    {
        $this->db->beginTransaction();

        try {
            $sql = "
                INSERT INTO centros_reciclaje (
                    nombre,
                    direccion,
                    latitud,
                    longitud,
                    telefono,
                    correo,
                    horario,
                    estado,
                    id_usuario
                ) VALUES (
                    :nombre,
                    :direccion,
                    :latitud,
                    :longitud,
                    :telefono,
                    :correo,
                    :horario,
                    'ACTIVO',
                    1
                )
            ";

            $statement = $this->db->prepare($sql);
            $statement->execute(
                $this->centerParameters($data)
            );

            $id = (int) $this->db->lastInsertId();

            $this->syncMaterials(
                $id,
                $data['materiales'],
                $data['observaciones']
            );

            $this->db->commit();

            return $this->getById($id);
        } catch (Throwable $error) {
            $this->db->rollBack();
            throw $error;
        }
    }

    public function update(int $id, array $data): array|false
    {
        if (!$this->getById($id)) {
            return false;
        }

        $this->db->beginTransaction();

        try {
            $parameters = $this->centerParameters($data);
            $parameters[':id'] = $id;

            $sql = "
                UPDATE centros_reciclaje
                SET
                    nombre = :nombre,
                    direccion = :direccion,
                    latitud = :latitud,
                    longitud = :longitud,
                    telefono = :telefono,
                    correo = :correo,
                    horario = :horario
                WHERE id_centro = :id
            ";

            $statement = $this->db->prepare($sql);
            $statement->execute($parameters);

            $this->syncMaterials(
                $id,
                $data['materiales'],
                $data['observaciones']
            );

            $this->db->commit();

            return $this->getById($id);
        } catch (Throwable $error) {
            $this->db->rollBack();
            throw $error;
        }
    }

    public function delete(int $id): bool
    {
        $statement = $this->db->prepare(
            'DELETE FROM centros_reciclaje
             WHERE id_centro = :id'
        );

        $statement->execute([
            ':id' => $id
        ]);

        return $statement->rowCount() > 0;
    }

    private function selectBase(): string
    {
        return <<<'SQL'
            SELECT
                c.id_centro AS id,
                c.nombre,
                c.direccion,
                c.horario,
                c.telefono AS contacto,
                c.correo,
                c.latitud AS lat,
                c.longitud AS lng,
                c.estado,
                MAX(cm.observaciones) AS observaciones,
                GROUP_CONCAT(
                    DISTINCT m.nombre_material
                    ORDER BY m.nombre_material
                    SEPARATOR '||'
                ) AS materiales
            FROM centros_reciclaje c
            LEFT JOIN centro_material cm
                ON cm.id_centro = c.id_centro
            LEFT JOIN materiales m
                ON m.id_material = cm.id_material
        SQL;
    }

    private function centerParameters(array $data): array
    {
        return [
            ':nombre' => $data['nombre'],
            ':direccion' => $data['direccion'],
            ':latitud' => $data['lat'],
            ':longitud' => $data['lng'],
            ':telefono' => $data['contacto'],
            ':correo' => $data['correo'],
            ':horario' => $data['horario']
        ];
    }

    private function syncMaterials(
        int $centerId,
        array $materials,
        string $observations
    ): void {
        $delete = $this->db->prepare(
            'DELETE FROM centro_material
             WHERE id_centro = :id_centro'
        );

        $delete->execute([
            ':id_centro' => $centerId
        ]);

        $findMaterial = $this->db->prepare(
            'SELECT id_material
             FROM materiales
             WHERE nombre_material = :nombre
             LIMIT 1'
        );

        $insertMaterial = $this->db->prepare(
            "INSERT INTO materiales (
                nombre_material,
                descripcion
            ) VALUES (
                :nombre,
                ''
            )"
        );

        $linkMaterial = $this->db->prepare(
            'INSERT INTO centro_material (
                id_centro,
                id_material,
                observaciones
            ) VALUES (
                :id_centro,
                :id_material,
                :observaciones
            )'
        );

        foreach (
            array_values(array_unique($materials))
            as $material
        ) {
            $findMaterial->execute([
                ':nombre' => $material
            ]);

            $materialId = $findMaterial->fetchColumn();

            if ($materialId === false) {
                $insertMaterial->execute([
                    ':nombre' => $material
                ]);

                $materialId = (int) $this->db->lastInsertId();
            }

            $linkMaterial->execute([
                ':id_centro' => $centerId,
                ':id_material' => (int) $materialId,
                ':observaciones' => $observations
            ]);
        }
    }

    private function hydrate(array $row): array
    {
        $row['id'] = (int) $row['id'];
        $row['lat'] = (float) $row['lat'];
        $row['lng'] = (float) $row['lng'];

        $row['estado'] =
            strtoupper((string) $row['estado']) === 'ACTIVO';

        $row['materiales'] = $row['materiales']
            ? explode('||', $row['materiales'])
            : [];

        $row['observaciones'] =
            $row['observaciones'] ?? '';

        return $row;
    }
}