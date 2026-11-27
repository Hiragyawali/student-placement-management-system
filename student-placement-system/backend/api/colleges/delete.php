<?php

require_once __DIR__ . "/../../helpers/api.php";

if ($_SERVER["REQUEST_METHOD"] !== "DELETE") {
    response(false, "Method not allowed.", null, 405);
}

$data = getJsonInput();

$id = filter_var($data["id"] ?? null, FILTER_VALIDATE_INT);

if (!$id || $id < 1) {
    response(false, "Valid college ID is required.", null, 422);
}

try {
    $db = getDatabase();

    $stmt = $db->prepare("DELETE FROM colleges WHERE id = :id");
    $stmt->execute([":id" => $id]);

    if ($stmt->rowCount() === 0) {
        response(false, "College not found.", null, 404);
    }

    response(true, "College deleted successfully.");

} catch (PDOException $e) {
    response(false, "Unable to delete college.", null, 500);
}
