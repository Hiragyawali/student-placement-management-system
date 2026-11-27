<?php
require_once __DIR__ . "/../../helpers/api.php";
require_once __DIR__ . "/../../helpers/session.php";

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "college_admin" ||
    empty($_SESSION["college_id"])
) {
    response(false, "Unauthorized access.", null, 401);
}

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    response(false, "Method not allowed.", null, 405);
}

$id = filter_input(INPUT_GET, "id", FILTER_VALIDATE_INT);
if (!$id || $id < 1) {
    response(false, "Invalid Placement Officer ID.", null, 400);
}

try {
    $db = getDatabase();

    $stmt = $db->prepare("
        SELECT id, name, email, status, last_login, created_at, updated_at
        FROM users
        WHERE id = :id
          AND college_id = :college_id
          AND role = 'placement_officer'
        LIMIT 1
    ");
    $stmt->execute([
        ":id" => $id,
        ":college_id" => (int) $_SESSION["college_id"]
    ]);

    $officer = $stmt->fetch();

    if (!$officer) {
        response(false, "Placement Officer not found.", null, 404);
    }

    response(true, "Placement Officer details retrieved successfully.", [
        "officer" => $officer
    ]);
} catch (PDOException $e) {
    response(false, "Unable to retrieve Placement Officer details.", null, 500);
}
