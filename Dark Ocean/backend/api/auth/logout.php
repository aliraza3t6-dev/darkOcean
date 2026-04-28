<?php
declare(strict_types=1);

require __DIR__ . '/../../lib/bootstrap.php';
require __DIR__ . '/../../lib/response.php';
require __DIR__ . '/../../lib/auth.php';

if (!in_array($_SERVER['REQUEST_METHOD'] ?? 'GET', ['POST', 'GET'], true)) {
    json_response(405, ['ok' => false, 'message' => 'Method not allowed.']);
}

logout_user();

json_response(200, [
    'ok' => true,
    'message' => 'Logged out successfully.',
]);

