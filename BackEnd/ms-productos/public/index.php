<?php
// CORS siempre primero: así el navegador recibe las cabeceras aunque luego falle algo.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '*';
header("Access-Control-Allow-Origin: $origin");
header('Vary: Origin');
header('Access-Control-Allow-Headers: X-Requested-With, Content-Type, Accept, Origin, Authorization');
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Credentials: true');
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if (!file_exists(__DIR__ . '/../vendor/autoload.php')) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Faltan dependencias: ejecuta "composer install" en ' . basename(dirname(__DIR__))]);
    exit;
}

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\Factory\AppFactory;

require __DIR__ . '/../vendor/autoload.php';
require __DIR__ . '/../App/global/database_config.php';

$cors = require __DIR__.'/../App/Middlewares/cors.php';
$productos_routers = require __DIR__.'/../App/Presentation/Routers/endpoints.php';

$app = AppFactory::create();
$app->addBodyParsingMiddleware();
$errorMiddleware = $app->addErrorMiddleware(true, true, true);
$errorMiddleware->getDefaultErrorHandler()->forceContentType('application/json');

$cors($app);

$productos_routers($app);


$app->get('/inicio', function (Request $request, Response $response, $args) {
    $response->getBody()->write("ms-productos - Hello world!");
    return $response;
});

$app->run();
