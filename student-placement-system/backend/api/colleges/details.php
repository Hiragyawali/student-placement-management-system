<?php

require_once __DIR__ . "/../../helpers/api.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    response(false, "Method not allowed.", null, 405);
}

$id = filter_input(INPUT_GET, "id", FILTER_VALIDATE_INT);

if (!$id || $id < 1) {
    response(false, "Valid college ID is required.", null, 422);
}

try {
    $db = getDatabase();

    $stmt = $db->prepare("
        SELECT
            id, name, code, email, phone, website,
            address, city, state, country, status,
            0 AS students, created_at, updated_at
        FROM colleges
        WHERE id = :id
        LIMIT 1
    ");

    $stmt->execute([":id" => $id]);

    $college = $stmt->fetch();

    if (!$college) {
        response(false, "College not found.", null, 404);
    }

    response(true, "College details fetched successfully.", $college);

} catch (PDOException $e) {
    response(false, "Unable to fetch college details.", null, 500);
}
