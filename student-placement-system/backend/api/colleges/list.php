<?php

require_once __DIR__ . "/../../helpers/api.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    response(false, "Method not allowed.", null, 405);
}

try {
    $db = getDatabase();

    $stmt = $db->query("
        SELECT
            id, name, code, email, phone, website,
            address, city, state, country, status,
            0 AS students, created_at, updated_at
        FROM colleges
        ORDER BY id DESC
    ");

    $colleges = $stmt->fetchAll();

    response(true, "Colleges fetched successfully.", $colleges);

} catch (PDOException $e) {
    response(false, "Unable to fetch colleges.", null, 500);
}
