<?php
declare(strict_types=1);

require __DIR__ . '/../../lib/bootstrap.php';
require __DIR__ . '/../../lib/response.php';
require __DIR__ . '/../../lib/db.php';
require __DIR__ . '/../../lib/passwords.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    json_response(405, ['ok' => false, 'message' => 'Method not allowed.']);
}

$data = request_data();
require_fields($data, ['email', 'newPassword']);

$email = strtolower(trim((string)$data['email']));
$newPassword = trim((string)$data['newPassword']);

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json_response(422, ['ok' => false, 'message' => 'Enter a valid email address.']);
}

if (strlen($newPassword) < 8) {
    json_response(422, ['ok' => false, 'message' => 'Password should be at least 8 characters.']);
}

$pdo = db();
$stmt = $pdo->prepare('UPDATE users SET password_hash = :hash WHERE email = :email AND is_active = 1');
$stmt->execute([
    'hash' => make_password_hash($newPassword),
    'email' => $email,
]);

if ($stmt->rowCount() === 0) {
    json_response(404, ['ok' => false, 'message' => 'No account found with this email.']);
}

json_response(200, [
    'ok' => true,
    'message' => 'Password updated successfully.',
]);

