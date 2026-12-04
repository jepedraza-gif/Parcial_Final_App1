<?php

use App\Middlewares\CorsMiddleware;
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

$productos_routers = require __DIR__.'/../App/Presentation/Routers/endpoints.php';

$app = AppFactory::create();
$app->addBodyParsingMiddleware();
$errorMiddleware = $app->addErrorMiddleware(true, true, true);
$errorMiddleware->getDefaultErrorHandler()->forceContentType('application/json');

$productos_routers($app);


$app->get('/inicio', function (Request $request, Response $response, $args) {
    $response->getBody()->write("ms-productos - Hello world!");
    return $response;
});

$app->add(new CorsMiddleware());
$app->run();
