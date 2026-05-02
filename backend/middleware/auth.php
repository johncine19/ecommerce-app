<?php
require_once __DIR__ . '/../config/jwt.php';

/**
 * Require a valid JWT. Returns decoded payload or sends 401 and exits.
 */
function require_auth(): array {
    $headers = getallheaders();
    $auth = $headers['Authorization'] ?? $headers['authorization'] ?? '';

    if (!preg_match('/^Bearer\s+(.+)$/i', $auth, $m)) {
        send_error(401, 'Authorization token missing.');
    }

    $payload = jwt_decode($m[1]);
    if (!$payload) {
        send_error(401, 'Token is invalid or has expired. Please log in again.');
    }

    return $payload;
}

/**
 * Require a specific role (or array of roles).
 */
function require_role(array $user, $roles): void {
    $roles = (array) $roles;
    if (!in_array($user['role'], $roles, true)) {
        send_error(403, 'You do not have permission to perform this action.');
    }
}

/**
 * Helper — send JSON error and exit.
 */
function send_error(int $code, string $message): void {
    http_response_code($code);
    echo json_encode(['success' => false, 'message' => $message]);
    exit;
}
