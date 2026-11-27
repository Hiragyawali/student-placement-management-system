<?php

require_once __DIR__ . "/../../helpers/api.php";
require_once __DIR__ . "/../../helpers/session.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    response(false, "Method not allowed.", null, 405);
}

if (
    !isset($_SESSION["user_id"]) ||
    $_SESSION["role"] !== "college_admin" ||
    empty($_SESSION["college_id"])
) {
    response(false, "Unauthorized access.", null, 401);
}

$id = (int) ($_GET["id"] ?? 0);

if ($id <= 0) {
    response(false, "Valid company ID is required.", null, 422);
}

$db = getDatabase();

$stmt = $db->prepare(
    "SELECT id, name, industry, website, email, phone,
            address, city, country, description, status,
            created_at, updated_at
     FROM companies
     WHERE id = ? AND college_id = ?
     LIMIT 1"
);

$stmt->execute([
    $id,
    (int) $_SESSION["college_id"]
]);

$company = $stmt->fetch();

if (!$company) {
    response(false, "Company not found.", null, 404);
}

response(true, "Company details fetched successfully.", [
    "company" => $company
]);
