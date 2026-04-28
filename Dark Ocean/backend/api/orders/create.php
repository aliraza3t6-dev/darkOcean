<?php
declare(strict_types=1);

require __DIR__ . '/../../lib/bootstrap.php';
require __DIR__ . '/../../lib/response.php';
require __DIR__ . '/../../lib/db.php';
require __DIR__ . '/../../lib/auth.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    json_response(405, ['ok' => false, 'message' => 'Method not allowed.']);
}

$user = require_auth();
$data = request_data();
require_fields($data, ['items', 'shipping', 'payment']);

if (!is_array($data['items']) || count($data['items']) === 0) {
    json_response(422, ['ok' => false, 'message' => 'Order items are required.']);
}

if (!is_array($data['shipping'])) {
    json_response(422, ['ok' => false, 'message' => 'Shipping details are required.']);
}

if (!is_array($data['payment'])) {
    json_response(422, ['ok' => false, 'message' => 'Payment details are required.']);
}

$shipping = $data['shipping'];
$payment = $data['payment'];
$items = $data['items'];

// Basic validation (demo-grade)
$fullName = trim((string)($shipping['fullName'] ?? ''));
$email = trim((string)($shipping['email'] ?? ''));
$phone = preg_replace('/\D+/', '', (string)($shipping['phone'] ?? ''));
$address = trim((string)($shipping['address'] ?? ''));
$city = trim((string)($shipping['city'] ?? ''));
$postalCode = preg_replace('/\D+/', '', (string)($shipping['postalCode'] ?? ''));

if (strlen($fullName) < 3) {
    json_response(422, ['ok' => false, 'message' => 'Enter your full name.']);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json_response(422, ['ok' => false, 'message' => 'Enter a valid email address.']);
}
if (strlen($phone) !== 10) {
    json_response(422, ['ok' => false, 'message' => 'Enter a valid 10-digit phone number.']);
}
if (strlen($address) < 6 || $city === '' || strlen($postalCode) !== 6) {
    json_response(422, ['ok' => false, 'message' => 'Enter complete shipping details.']);
}

$paymentMethod = trim((string)($payment['method'] ?? ''));
$paymentStatus = trim((string)($payment['status'] ?? 'success'));
if ($paymentMethod === '') {
    json_response(422, ['ok' => false, 'message' => 'Payment method is required.']);
}

$pdo = db();

// Compute totals from items (do not trust client totals)
$total = 0.0;
$normalizedItems = [];

foreach ($items as $item) {
    if (!is_array($item)) {
        continue;
    }
    $productId = (int)($item['productId'] ?? 0);
    $quantity = (int)($item['quantity'] ?? 1);
    $size = isset($item['size']) ? trim((string)$item['size']) : null;

    if ($productId <= 0 || $quantity <= 0) {
        continue;
    }

    $productStmt = $pdo->prepare('SELECT id, name, price FROM products WHERE id = :id AND is_active = 1 LIMIT 1');
    $productStmt->execute(['id' => $productId]);
    $productRow = $productStmt->fetch();
    if (!$productRow) {
        json_response(404, ['ok' => false, 'message' => "Product not found: {$productId}"]);
    }

    $unitPrice = (float)$productRow['price'];
    $lineTotal = $unitPrice * $quantity;
    $total += $lineTotal;

    $normalizedItems[] = [
        'productId' => (int)$productRow['id'],
        'productName' => (string)$productRow['name'],
        'size' => $size,
        'quantity' => $quantity,
        'unitPrice' => $unitPrice,
        'lineTotal' => $lineTotal,
    ];
}

if (count($normalizedItems) === 0) {
    json_response(422, ['ok' => false, 'message' => 'No valid order items found.']);
}

$orderCode = 'DO-' . (string)time() . '-' . (string)random_int(100, 999);
$timeline = [
    ['label' => 'Placed', 'at' => gmdate('c')],
    ['label' => 'Payment Confirmed', 'at' => gmdate('c')],
];

$pdo->beginTransaction();
try {
    $orderStmt = $pdo->prepare(
        'INSERT INTO orders (order_code, user_id, status, total_amount, payment_method, payment_status, shipping_json, timeline_json)
         VALUES (:order_code, :user_id, :status, :total_amount, :payment_method, :payment_status, :shipping_json, :timeline_json)'
    );
    $orderStmt->execute([
        'order_code' => $orderCode,
        'user_id' => (int)$user['id'],
        'status' => 'placed',
        'total_amount' => $total,
        'payment_method' => $paymentMethod,
        'payment_status' => $paymentStatus !== '' ? $paymentStatus : 'success',
        'shipping_json' => json_encode($shipping, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        'timeline_json' => json_encode($timeline, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
    ]);

    $orderId = (int)$pdo->lastInsertId();
    $itemStmt = $pdo->prepare(
        'INSERT INTO order_items (order_id, product_id, product_name, size, quantity, unit_price, line_total)
         VALUES (:order_id, :product_id, :product_name, :size, :quantity, :unit_price, :line_total)'
    );

    foreach ($normalizedItems as $ni) {
        $itemStmt->execute([
            'order_id' => $orderId,
            'product_id' => (int)$ni['productId'],
            'product_name' => (string)$ni['productName'],
            'size' => $ni['size'],
            'quantity' => (int)$ni['quantity'],
            'unit_price' => (float)$ni['unitPrice'],
            'line_total' => (float)$ni['lineTotal'],
        ]);
    }

    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    json_response(500, ['ok' => false, 'message' => 'Failed to create order.']);
}

json_response(201, [
    'ok' => true,
    'message' => 'Order created successfully.',
    'order' => [
        'id' => $orderId,
        'orderCode' => $orderCode,
        'total' => $total,
        'itemCount' => count($normalizedItems),
        'status' => 'placed',
        'payment' => [
            'method' => $paymentMethod,
            'status' => $paymentStatus !== '' ? $paymentStatus : 'success',
        ],
        'shipping' => $shipping,
        'timeline' => $timeline,
        'createdAt' => gmdate('c'),
        'items' => array_map(function ($it) {
            return [
                'productId' => (int)$it['productId'],
                'name' => (string)$it['productName'],
                'size' => $it['size'],
                'quantity' => (int)$it['quantity'],
                'price' => (float)$it['unitPrice'],
            ];
        }, $normalizedItems),
    ],
]);

