<?php
/**
 * Cart routes: GET/POST /api/cart, PUT/DELETE /api/cart/{id}
 * All cart operations require authentication.
 */
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/jwt.php';
require_once __DIR__ . '/../middleware/auth.php';

$user   = require_auth();
$userId = (int)$user['user_id'];
$method = $_SERVER['REQUEST_METHOD'];

$uri      = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$segments = array_values(array_filter(explode('/', $uri)));
$cIdx     = array_search('cart', $segments);
$id       = isset($segments[$cIdx + 1]) ? (int)$segments[$cIdx + 1] : null;

$db = get_db();

// ── GET /api/cart ──────────────────────────────────────────────────────────
if ($method === 'GET') {
    $stmt = $db->prepare(
        "SELECT ci.id, ci.product_id, ci.quantity, ci.added_at,
                p.name, p.price, p.image_url, p.stock_quantity
         FROM cart_items ci
         JOIN products p ON p.id = ci.product_id
         WHERE ci.user_id = ?
         ORDER BY ci.added_at DESC"
    );
    $stmt->execute([$userId]);
    echo json_encode(['success' => true, 'data' => $stmt->fetchAll()]);

// ── POST /api/cart ─────────────────────────────────────────────────────────
} elseif ($method === 'POST') {
    $body      = json_decode(file_get_contents('php://input'), true) ?? [];
    $productId = (int)($body['product_id'] ?? 0);
    $quantity  = (int)($body['quantity']   ?? 1);

    if (!$productId || $quantity < 1) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Valid product_id and quantity are required.']);
        exit;
    }

    // Check product exists and has enough stock
    $pStmt = $db->prepare('SELECT stock_quantity FROM products WHERE id = ? AND is_active = 1');
    $pStmt->execute([$productId]);
    $product = $pStmt->fetch();

    if (!$product) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Product not found.']);
        exit;
    }
    if ($product['stock_quantity'] < $quantity) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => "Only {$product['stock_quantity']} items left in stock."]);
        exit;
    }

    // Upsert cart item
    $stmt = $db->prepare(
        'INSERT INTO cart_items (user_id, product_id, quantity)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity), updated_at = CURRENT_TIMESTAMP'
    );
    $stmt->execute([$userId, $productId, $quantity]);

    http_response_code(201);
    echo json_encode(['success' => true, 'message' => 'Item added to cart.']);

// ── PUT /api/cart/{id} ─────────────────────────────────────────────────────
} elseif ($method === 'PUT' && $id) {
    $body     = json_decode(file_get_contents('php://input'), true) ?? [];
    $quantity = (int)($body['quantity'] ?? 0);

    if ($quantity < 1) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Quantity must be at least 1.']);
        exit;
    }

    // Verify cart item belongs to user
    $check = $db->prepare('SELECT ci.product_id, p.stock_quantity FROM cart_items ci JOIN products p ON p.id = ci.product_id WHERE ci.id = ? AND ci.user_id = ?');
    $check->execute([$id, $userId]);
    $item = $check->fetch();
    if (!$item) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Cart item not found.']);
        exit;
    }
    if ($item['stock_quantity'] < $quantity) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => "Only {$item['stock_quantity']} items left in stock."]);
        exit;
    }

    $stmt = $db->prepare('UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?');
    $stmt->execute([$quantity, $id, $userId]);

    echo json_encode(['success' => true, 'message' => 'Cart updated.']);

// ── DELETE /api/cart/{id} ──────────────────────────────────────────────────
} elseif ($method === 'DELETE' && $id) {
    $stmt = $db->prepare('DELETE FROM cart_items WHERE id = ? AND user_id = ?');
    $stmt->execute([$id, $userId]);

    echo json_encode(['success' => true, 'message' => 'Item removed from cart.']);

} else {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
}
