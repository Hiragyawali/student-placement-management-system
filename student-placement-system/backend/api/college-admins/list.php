<?php

require_once __DIR__ . "/../../helpers/api.php";

require_once __DIR__ . "/../../helpers/session.php";

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "super_admin"
) {
    response(false, "Unauthorized. Super Admin access required.", null, 401);
}

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    response(false, "Method not allowed.", null, 405);
}

try {
    $db = getDatabase();

    $stmt = $db->query("
        SELECT
            u.id,
            u.name,
            u.email,
            u.college_id,
            c.name AS college_name,
            u.status,
            u.last_login,
            u.created_at
        FROM users u
        LEFT JOIN colleges c ON c.id = u.college_id
        WHERE u.role = 'college_admin'
        ORDER BY u.id DESC
    ");

    response(true, "College Admins retrieved successfully.", $stmt->fetchAll());

} catch (PDOException $e) {
    response(false, "Unable to retrieve College Admins.", null, 500);
}
