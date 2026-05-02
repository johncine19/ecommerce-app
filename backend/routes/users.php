<?php
/**
 * Users routes: GET /api/users (admin), PUT /api/users/{id} (admin)
 */
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/jwt.php';
require_once __DIR__ . '/../middleware/auth.php';

$user   = require_auth();
require_role($user, ['admin']);

$method   = $_SERVER['REQUEST_METHOD'];
$uri      = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$segments = array_values(array_filter(explode('/', $uri)));
$uIdx     = array_search('users', $segments);
$id       = isset($segments[$uIdx + 1]) ? (int)$segments[$uIdx + 1] : null;

$db = get_db();

// ── GET /api/users ─────────────────────────────────────────────────────────
if ($method === 'GET') {
    $stmt = $db->query(
        'SELECT id, name, email, role, is_active, created_at FROM users ORDER BY created_at DESC'
    );
    echo json_encode(['success' => true, 'data' => $stmt->fetchAll()]);

// ── PUT /api/users/{id} ────────────────────────────────────────────────────
} elseif ($method === 'PUT' && $id) {
    $body     = json_decode(file_get_contents('php://input'), true) ?? [];
    $role     = $body['role']      ?? null;
    $isActive = isset($body['is_active']) ? (int)$body['is_active'] : null;

    $updates = [];
    $params  = [];

    if ($role && in_array($role, ['admin', 'seller', 'customer'], true)) {
        $updates[] = 'role = ?';
        $params[]  = $role;
    }
    if ($isActive !== null) {
        $updates[] = 'is_active = ?';
        $params[]  = $isActive;
    }

    if (!$updates) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Nothing to update.']);
        exit;
    }

    $params[] = $id;
    $stmt = $db->prepare('UPDATE users SET ' . implode(', ', $updates) . ' WHERE id = ?');
    $stmt->execute($params);

    echo json_encode(['success' => true, 'message' => 'User updated.']);

} else {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
}
