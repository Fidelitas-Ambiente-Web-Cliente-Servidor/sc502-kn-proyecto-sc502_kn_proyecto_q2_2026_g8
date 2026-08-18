<?php

declare(strict_types=1);

require_once __DIR__ . '/../models/CentroModel.php';

final class CentrosController
{
    private CentroModel $model;

    public function __construct()
    {
        $this->model = new CentroModel();
    }

    public function index(): array
    {
        return $this->model->getAll();
    }

    public function show(int $id): array|false
    {
        return $this->model->getById($id);
    }

    public function store(array $input): array
    {
        $data = $this->validate($input);

        return $this->model->create($data);
    }

    public function update(
        int $id,
        array $input
    ): array|false {
        $data = $this->validate($input);

        return $this->model->update($id, $data);
    }

    public function delete(int $id): bool
    {
        return $this->model->delete($id);
    }

    private function validate(array $input): array
    {
        $required = [
            'nombre',
            'direccion',
            'horario',
            'lat',
            'lng'
        ];

        foreach ($required as $field) {
            if (
                !array_key_exists($field, $input) ||
                trim((string) $input[$field]) === ''
            ) {
                throw new InvalidArgumentException(
                    "El campo {$field} es obligatorio."
                );
            }
        }

        $latitude = filter_var(
            $input['lat'],
            FILTER_VALIDATE_FLOAT
        );

        $longitude = filter_var(
            $input['lng'],
            FILTER_VALIDATE_FLOAT
        );

        if (
            $latitude === false ||
            $latitude < -90 ||
            $latitude > 90
        ) {
            throw new InvalidArgumentException(
                'La latitud debe estar entre -90 y 90.'
            );
        }

        if (
            $longitude === false ||
            $longitude < -180 ||
            $longitude > 180
        ) {
            throw new InvalidArgumentException(
                'La longitud debe estar entre -180 y 180.'
            );
        }

        $materials = $input['materiales'] ?? [];

        if (!is_array($materials)) {
            throw new InvalidArgumentException(
                'Los materiales deben enviarse como una lista.'
            );
        }

        $materials = array_values(
            array_filter(
                array_map(
                    static function ($material): string {
                        return substr(
                            trim((string) $material),
                            0,
                            80
                        );
                    },
                    $materials
                )
            )
        );

        if ($materials === []) {
            throw new InvalidArgumentException(
                'Selecciona al menos un material aceptado.'
            );
        }

        $email = trim(
            (string) ($input['correo'] ?? '')
        );

        if (
            $email !== '' &&
            !filter_var($email, FILTER_VALIDATE_EMAIL)
        ) {
            throw new InvalidArgumentException(
                'El correo electrónico no tiene un formato válido.'
            );
        }

        return [
            'nombre' => substr(
                trim((string) $input['nombre']),
                0,
                120
            ),

            'direccion' => substr(
                trim((string) $input['direccion']),
                0,
                200
            ),

            'horario' => substr(
                trim((string) $input['horario']),
                0,
                150
            ),

            'contacto' => substr(
                trim((string) ($input['contacto'] ?? '')),
                0,
                30
            ),

            'correo' => substr(
                $email,
                0,
                120
            ),

            'lat' => (float) $latitude,
            'lng' => (float) $longitude,
            'materiales' => $materials,

            'observaciones' => substr(
                trim((string) ($input['observaciones'] ?? '')),
                0,
                200
            )
        ];
    }
}