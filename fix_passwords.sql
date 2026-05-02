-- ============================================================
-- Fix password hashes for all seeded users
-- Password for ALL accounts: Password@123
-- Generated with: password_hash('Password@123', PASSWORD_BCRYPT, ['cost'=>12])
-- ============================================================

USE ecommerce_db;

-- Update all users that have the placeholder hash
UPDATE users
SET password_hash = '$2y$12$u3TyaGSjJfZKSpt0c61l8OfE/SOHBDu1iY3S.5HHWC7LUCRP08lEG'
WHERE password_hash = '$2y$12$wK8qJ3mN5pL9vR2xT6yUeOHQ1sA4dF7gB0cE3hI6jM9nP2qS5uW8z'
   OR password_hash = '$2y$12$eUwH3Y5pHkb5RjPLosFqVOR33k1m4jKZMf5IKkjJ9WPjX.G4iyHN2';

-- Verify
SELECT id, name, email, role, is_active FROM users ORDER BY id;
