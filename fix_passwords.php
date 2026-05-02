<?php
/**
 * One-time password fix script.
 * Run: http://localhost/ecommerce-app/fix_passwords.php
 * DELETE this file after running it!
 */
require_once __DIR__ . '/backend/config/db.php';

$hash = '$2y$12$u3TyaGSjJfZKSpt0c61l8OfE/SOHBDu1iY3S.5HHWC7LUCRP08lEG';

$db = get_db();

// Update ALL users to use the correct password hash for "Password@123"
$stmt = $db->prepare('UPDATE users SET password_hash = ?');
$stmt->execute([$hash]);

$affected = $stmt->rowCount();

// Also verify by showing users
$users = $db->query('SELECT id, name, email, role, is_active FROM users ORDER BY id')->fetchAll();

echo "<h2>Password Fix Complete — {$affected} users updated</h2>";
echo "<p>All users now have password: <strong>Password@123</strong></p>";
echo "<table border='1' cellpadding='8' style='border-collapse:collapse'>";
echo "<tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Active</th></tr>";
foreach ($users as $u) {
    echo "<tr><td>{$u['id']}</td><td>{$u['name']}</td><td>{$u['email']}</td><td>{$u['role']}</td><td>{$u['is_active']}</td></tr>";
}
echo "</table>";
echo "<p style='color:red'><strong>DELETE this file now!</strong></p>";
