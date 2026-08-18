<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

require_once __DIR__ .
    '/../controllers/CentrosController.php';

function respond(
    mixed $data,
    int $status = 200
): never {
    http_response_code($status);

    echo json_encode(
        [
            'success' =>
                $status >= 200 &&
                $status < 300,

            'data' => $data
        ],
        JSON_UNESCAPED_UNICODE |
        JSON_UNESCAPED_SLASHES
    );

    exit;
}

function requestBody(): array
{
    $content = file_get_contents('php://input');

    if ($content === '' || $content === false) {
        return $_POST;
    }

    $data = json_decode($content, true);

    if (!is_array($data)) {
        throw new InvalidArgumentException(
            'El cuerpo de la solicitud no contiene JSON válido.'
        );
    }

    return $data;
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = $_GET['action'] ?? 'index';
$id = isset($_GET['id'])
    ? (int) $_GET['id']
    : 0;

try {
    $controller = new CentrosController();

    if (
        $action === 'index' &&
        $method === 'GET'
    ) {
        respond($controller->index());
    }

    if (
        $action === 'show' &&
        $method === 'GET' &&
        $id > 0
    ) {
        $center = $controller->show($id);

        if ($center) {
            respond($center);
        }

        respond(
            ['message' => 'Centro no encontrado.'],
            404
        );
    }

    if (
        $action === 'store' &&
        $method === 'POST'
    ) {
        respond(
            $controller->store(requestBody()),
            201
        );
    }

    if (
        $action === 'update' &&
        in_array(
            $method,
            ['PUT', 'PATCH', 'POST'],
            true
        ) &&
        $id > 0
    ) {
        $center = $controller->update(
            $id,
            requestBody()
        );

        if ($center) {
            respond($center);
        }

        respond(
            ['message' => 'Centro no encontrado.'],
            404
        );
    }

    if (
        $action === 'delete' &&
        in_array(
            $method,
            ['DELETE', 'POST'],
            true
        ) &&
        $id > 0
    ) {
        if ($controller->delete($id)) {
            respond(['id' => $id]);
        }

        respond(
            ['message' => 'Centro no encontrado.'],
            404
        );
    }

    respond(
        ['message' => 'Ruta o método no permitido.'],
        405
    );
} catch (InvalidArgumentException $error) {
    respond(
        ['message' => $error->getMessage()],
        422
    );
} catch (Throwable $error) {
    error_log($error->getMessage());

    respond(
        ['message' => 'No fue posible procesar la solicitud.'],
        500
    );
}