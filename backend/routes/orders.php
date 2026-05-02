<?php
/**
 * Orders routes:
 *   POST   /api/orders           — place order (customer)
 *   GET    /api/orders           — list orders
 *   GET    /api/orders/{id}      — single order detail
 *   PUT    /api/orders/{id}/status — update status (admin/seller)
 */
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/jwt.php';
require_once __DIR__ . '/../middleware/auth.php';

$user   = require_auth();
$userId = (int)$user['user_id'];
$role   = $user['role'];
$method = $_SERVER['REQUEST_METHOD'];

$uri      = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$segments = array_values(array_filter(explode('/', $uri)));
$oIdx     = array_search('orders', $segments);
$id       = isset($segments[$oIdx + 1]) ? (int)$segments[$oIdx + 1] : null;
$action   = $segments[$oIdx + 2] ?? null; // e.g. 'status'

$db = get_db();

// ── POST /api/orders ───────────────────────────────────────────────────────
if ($method === 'POST' && !$id) {
    if ($role !== 'customer') {
        send_error(403, 'Only customers can place orders.');
    }

    $body    = json_decode(file_get_contents('php://input'), true) ?? [];
    $notes   = trim($body['notes'] ?? '');

    // Delivery info fields
    $fullName   = trim($body['full_name']   ?? '');
    $phone      = trim($body['phone']       ?? '');
    $address    = trim($body['address']     ?? '');
    $city       = trim($body['city']        ?? '');
    $province   = trim($body['province']    ?? '');
    $postalCode = trim($body['postal_code'] ?? '');

    if (!$fullName || !$phone || !$address || !$city || !$province || !$postalCode) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'All delivery fields are required.']);
        exit;
    }

    try {
        $db->beginTransaction();

        // Insert delivery info
        $stmt = $db->prepare(
            'INSERT INTO delivery_info (user_id, full_name, phone, address, city, province, postal_code)
             VALUES (?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([$userId, $fullName, $phone, $address, $city, $province, $postalCode]);
        $deliveryId = (int)$db->lastInsertId();

        // Call stored procedure
        $proc = $db->prepare('CALL sp_place_order(?, ?, ?, @order_id, @error)');
        $proc->execute([$userId, $deliveryId, $notes]);
        $proc->closeCursor();

        $result = $db->query('SELECT @order_id AS order_id, @error AS error')->fetch();

        if ($result['error']) {
            $db->rollBack();
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => $result['error']]);
            exit;
        }

        $orderId = (int)$result['order_id'];

        // Log status history
        $hist = $db->prepare(
            'INSERT INTO order_status_history (order_id, changed_by, old_status, new_status)
             VALUES (?, ?, NULL, ?)'
        );
        $hist->execute([$orderId, $userId, 'Pending']);

        $db->commit();

        http_response_code(201);
        echo json_encode([
            'success'  => true,
            'message'  => 'Order placed successfully.',
            'order_id' => $orderId,
        ]);

    } catch (Exception $e) {
        $db->rollBack();
        error_log('Order error: ' . $e->getMessage());
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'An unexpected error occurred.']);
    }

// ── GET /api/orders ────────────────────────────────────────────────────────
} elseif ($method === 'GET' && !$id) {
    if (in_array($role, ['admin', 'seller'])) {
        $stmt = $db->query(
            "SELECT o.id, o.order_status, o.payment_method, o.payment_status,
                    o.subtotal, o.total_amount, o.placed_at,
                    u.name AS customer_name, u.email AS customer_email,
                    d.full_name AS recipient_name, d.phone, d.city, d.province
             FROM orders o
             JOIN users u ON u.id = o.user_id
             JOIN delivery_info d ON d.id = o.delivery_info_id
             ORDER BY o.placed_at DESC"
        );
    } else {
        $stmt = $db->prepare(
            "SELECT o.id, o.order_status, o.payment_method, o.payment_status,
                    o.subtotal, o.total_amount, o.placed_at,
                    d.full_name AS recipient_name, d.phone, d.city, d.province
             FROM orders o
             JOIN delivery_info d ON d.id = o.delivery_info_id
             WHERE o.user_id = ?
             ORDER BY o.placed_at DESC"
        );
        $stmt->execute([$userId]);
    }
    echo json_encode(['success' => true, 'data' => $stmt->fetchAll()]);

// ── GET /api/orders/{id} ───────────────────────────────────────────────────
} elseif ($method === 'GET' && $id) {
    $stmt = $db->prepare(
        "SELECT o.id, o.order_status, o.payment_method, o.payment_status,
                o.subtotal, o.total_amount, o.notes, o.placed_at,
                u.name AS customer_name, u.email AS customer_email,
                d.full_name AS recipient_name, d.phone, d.address,
                d.city, d.province, d.postal_code
         FROM orders o
         JOIN users u ON u.id = o.user_id
         JOIN delivery_info d ON d.id = o.delivery_info_id
         WHERE o.id = ?"
    );
    $stmt->execute([$id]);
    $order = $stmt->fetch();

    if (!$order) {
        send_error(404, 'Order not found.');
    }

    // Restrict customers to their own orders
    if ($role === 'customer') {
        $ownerCheck = $db->prepare('SELECT user_id FROM orders WHERE id = ?');
        $ownerCheck->execute([$id]);
        $ownerRow = $ownerCheck->fetch();
        if (!$ownerRow || (int)$ownerRow['user_id'] !== $userId) {
            send_error(403, 'Access denied.');
        }
    }

    // Fetch order items
    $itemStmt = $db->prepare(
        'SELECT oi.id, oi.product_id, oi.product_name, oi.unit_price, oi.quantity, oi.subtotal,
                p.image_url
         FROM order_items oi
         LEFT JOIN products p ON p.id = oi.product_id
         WHERE oi.order_id = ?'
    );
    $itemStmt->execute([$id]);
    $order['items'] = $itemStmt->fetchAll();

    echo json_encode(['success' => true, 'data' => $order]);

// ── PUT /api/orders/{id}/status ────────────────────────────────────────────
} elseif ($method === 'PUT' && $id && $action === 'status') {
    require_role($user, ['admin', 'seller']);

    $body      = json_decode(file_get_contents('php://input'), true) ?? [];
    $newStatus = $body['status'] ?? '';

    $allowed = ['Pending', 'Shipped', 'Delivered', 'Cancelled'];
    if (!in_array($newStatus, $allowed, true)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid status value.']);
        exit;
    }

    // Get current status
    $current = $db->prepare('SELECT order_status FROM orders WHERE id = ?');
    $current->execute([$id]);
    $row = $current->fetch();
    if (!$row) send_error(404, 'Order not found.');

    $oldStatus = $row['order_status'];

    $stmt = $db->prepare('UPDATE orders SET order_status = ? WHERE id = ?');
    $stmt->execute([$newStatus, $id]);

    // Log status change
    $hist = $db->prepare(
        'INSERT INTO order_status_history (order_id, changed_by, old_status, new_status)
         VALUES (?, ?, ?, ?)'
    );
    $hist->execute([$id, $userId, $oldStatus, $newStatus]);

    echo json_encode(['success' => true, 'message' => "Order status updated to {$newStatus}."]);

} else {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
}
