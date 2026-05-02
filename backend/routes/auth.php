<?php
/**
 * Auth routes: /api/auth/register, /api/auth/login
 */
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/jwt.php';

$method   = $_SERVER['REQUEST_METHOD'];
$segments = explode('/', trim(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/'));
// segments: [..., 'api', 'auth', 'action']
$action   = end($segments); // 'register' or 'login'

$body = json_decode(file_get_contents('php://input'), true) ?? [];

if ($method === 'POST' && $action === 'register') {
    // ── Register ──────────────────────────────────────────────────────────
    $name     = trim($body['name']     ?? '');
    $email    = trim($body['email']    ?? '');
    $password = trim($body['password'] ?? '');
    $role     = $body['role'] ?? 'customer';

    if (!$name || !$email || !$password) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Name, email, and password are required.']);
        exit;
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid email address.']);
        exit;
    }
    if (strlen($password) < 6) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Password must be at least 6 characters.']);
        exit;
    }
    // Only allow customer self-registration
    if (!in_array($role, ['customer'], true)) $role = 'customer';

    $db = get_db();

    // Check duplicate email
    $stmt = $db->prepare('SELECT id FROM users WHERE email = ?');
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'An account with this email already exists.']);
        exit;
    }

    $hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
    $stmt = $db->prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)');
    $stmt->execute([$name, $email, $hash, $role]);
    $userId = $db->lastInsertId();

    $token = jwt_encode(['user_id' => (int)$userId, 'email' => $email, 'role' => $role, 'name' => $name]);

    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'Registration successful.',
        'token'   => $token,
        'user'    => ['id' => (int)$userId, 'name' => $name, 'email' => $email, 'role' => $role],
    ]);

} elseif ($method === 'POST' && $action === 'login') {
    // ── Login ─────────────────────────────────────────────────────────────
    $email    = trim($body['email']    ?? '');
    $password = trim($body['password'] ?? '');

    if (!$email || !$password) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Email and password are required.']);
        exit;
    }

    $db   = get_db();
    $stmt = $db->prepare('SELECT id, name, email, password_hash, role, is_active FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Invalid email or password.']);
        exit;
    }
    if (!$user['is_active']) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Your account has been deactivated.']);
        exit;
    }

    $token = jwt_encode([
        'user_id' => (int)$user['id'],
        'email'   => $user['email'],
        'role'    => $user['role'],
        'name'    => $user['name'],
    ]);

    echo json_encode([
        'success' => true,
        'message' => 'Login successful.',
        'token'   => $token,
        'user'    => [
            'id'    => (int)$user['id'],
            'name'  => $user['name'],
            'email' => $user['email'],
            'role'  => $user['role'],
        ],
    ]);

} else {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Auth endpoint not found.']);
}
