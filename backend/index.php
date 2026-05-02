<?php
/**
 * Backend entry point — handles CORS, routing, and dispatching to route files.
 */

// ─── CORS Headers ──────────────────────────────────────────────────────────
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=UTF-8');

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// ─── Router ────────────────────────────────────────────────────────────────
$requestUri    = $_SERVER['REQUEST_URI'];
$scriptName    = dirname($_SERVER['SCRIPT_NAME']);
$path          = str_replace($scriptName, '', parse_url($requestUri, PHP_URL_PATH));
$path          = trim($path, '/');

// Remove "api" prefix: api/auth/login → auth/login
$path = preg_replace('#^api/?#', '', $path);

$segments = explode('/', $path);
$resource = $segments[0] ?? '';

switch ($resource) {
    case 'auth':
        require __DIR__ . '/routes/auth.php';
        break;
    case 'products':
        require __DIR__ . '/routes/products.php';
        break;
    case 'cart':
        require __DIR__ . '/routes/cart.php';
        break;
    case 'orders':
        require __DIR__ . '/routes/orders.php';
        break;
    case 'users':
        require __DIR__ . '/routes/users.php';
        break;
    default:
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Endpoint not found.']);
        break;
}
