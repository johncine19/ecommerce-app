<?php
/**
 * Products routes: GET/POST /api/products, GET/PUT/DELETE /api/products/{id}
 */
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/jwt.php';
require_once __DIR__ . '/../middleware/auth.php';

$method   = $_SERVER['REQUEST_METHOD'];
$uri      = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$segments = array_values(array_filter(explode('/', $uri)));
// Find 'products' segment index
$pIdx = array_search('products', $segments);
$id   = isset($segments[$pIdx + 1]) ? (int)$segments[$pIdx + 1] : null;

$db = get_db();

// ── GET /api/products ──────────────────────────────────────────────────────
if ($method === 'GET' && !$id) {
    $conditions = ['p.is_active = 1'];
    $params     = [];

    if (!empty($_GET['category'])) {
        $conditions[] = 'c.slug = ?';
        $params[]     = $_GET['category'];
    }
    if (!empty($_GET['search'])) {
        $conditions[] = '(p.name LIKE ? OR p.description LIKE ?)';
        $like         = '%' . $_GET['search'] . '%';
        $params[]     = $like;
        $params[]     = $like;
    }
    if (isset($_GET['min_price'])) {
        $conditions[] = 'p.price >= ?';
        $params[]     = (float)$_GET['min_price'];
    }
    if (isset($_GET['max_price'])) {
        $conditions[] = 'p.price <= ?';
        $params[]     = (float)$_GET['max_price'];
    }

    $where = 'WHERE ' . implode(' AND ', $conditions);
    $sql   = "SELECT p.id, p.name, p.description, p.price, p.stock_quantity,
                     p.image_url, p.is_active, p.seller_id,
                     c.name AS category_name, c.slug AS category_slug,
                     u.name AS seller_name
              FROM products p
              JOIN categories c ON c.id = p.category_id
              JOIN users u ON u.id = p.seller_id
              {$where}
              ORDER BY p.created_at DESC";

    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    $products = $stmt->fetchAll();

    echo json_encode(['success' => true, 'data' => $products]);

// ── GET /api/products/{id} ─────────────────────────────────────────────────
} elseif ($method === 'GET' && $id) {
    $stmt = $db->prepare(
        "SELECT p.id, p.name, p.description, p.price, p.stock_quantity,
                p.image_url, p.is_active, p.seller_id,
                c.name AS category_name, c.slug AS category_slug,
                u.name AS seller_name
         FROM products p
         JOIN categories c ON c.id = p.category_id
         JOIN users u ON u.id = p.seller_id
         WHERE p.id = ?"
    );
    $stmt->execute([$id]);
    $product = $stmt->fetch();

    if (!$product) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Product not found.']);
        exit;
    }
    echo json_encode(['success' => true, 'data' => $product]);

// ── POST /api/products ─────────────────────────────────────────────────────
} elseif ($method === 'POST') {
    $user = require_auth();
    require_role($user, ['admin', 'seller']);

    $body        = json_decode(file_get_contents('php://input'), true) ?? [];
    $name        = trim($body['name']        ?? '');
    $description = trim($body['description'] ?? '');
    $price       = (float)($body['price']    ?? 0);
    $stock       = (int)($body['stock_quantity'] ?? 0);
    $categoryId  = (int)($body['category_id']    ?? 0);
    $imageUrl    = trim($body['image_url']    ?? '');

    if (!$name || $price <= 0 || !$categoryId) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Name, price, and category are required.']);
        exit;
    }

    $stmt = $db->prepare(
        'INSERT INTO products (seller_id, category_id, name, description, price, stock_quantity, image_url)
         VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([$user['user_id'], $categoryId, $name, $description, $price, $stock, $imageUrl]);
    $newId = $db->lastInsertId();

    http_response_code(201);
    echo json_encode(['success' => true, 'message' => 'Product created.', 'data' => ['id' => (int)$newId]]);

// ── PUT /api/products/{id} ─────────────────────────────────────────────────
} elseif ($method === 'PUT' && $id) {
    $user = require_auth();
    require_role($user, ['admin', 'seller']);

    $body        = json_decode(file_get_contents('php://input'), true) ?? [];
    $name        = trim($body['name']           ?? '');
    $description = trim($body['description']    ?? '');
    $price       = (float)($body['price']       ?? 0);
    $stock       = (int)($body['stock_quantity'] ?? 0);
    $categoryId  = (int)($body['category_id']   ?? 0);
    $imageUrl    = trim($body['image_url']       ?? '');
    $isActive    = isset($body['is_active']) ? (int)$body['is_active'] : 1;

    // Sellers can only edit their own products
    if ($user['role'] === 'seller') {
        $check = $db->prepare('SELECT seller_id FROM products WHERE id = ?');
        $check->execute([$id]);
        $row = $check->fetch();
        if (!$row || (int)$row['seller_id'] !== (int)$user['user_id']) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'You can only edit your own products.']);
            exit;
        }
    }

    $stmt = $db->prepare(
        'UPDATE products SET name=?, description=?, price=?, stock_quantity=?, category_id=?, image_url=?, is_active=?
         WHERE id=?'
    );
    $stmt->execute([$name, $description, $price, $stock, $categoryId, $imageUrl, $isActive, $id]);

    echo json_encode(['success' => true, 'message' => 'Product updated.']);

// ── DELETE /api/products/{id} ──────────────────────────────────────────────
} elseif ($method === 'DELETE' && $id) {
    $user = require_auth();
    require_role($user, ['admin']);

    $stmt = $db->prepare('DELETE FROM products WHERE id = ?');
    $stmt->execute([$id]);

    echo json_encode(['success' => true, 'message' => 'Product deleted.']);

} else {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
}
