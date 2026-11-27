<?php

require_once __DIR__ . "/../../helpers/api.php";
require_once __DIR__ . "/../../helpers/session.php";

if ($_SERVER["REQUEST_METHOD"] !== "PUT") {
    response(false, "Method not allowed.", null, 405);
}

if (
    !isset($_SESSION["user_id"]) ||
    $_SESSION["role"] !== "college_admin" ||
    empty($_SESSION["college_id"])
) {
    response(false, "Unauthorized access.", null, 401);
}

$db = getDatabase();
$data = getJsonInput();

$id = (int) ($data["id"] ?? 0);
$collegeId = (int) $_SESSION["college_id"];

$name = trim($data["name"] ?? "");
$industry = trim($data["industry"] ?? "");
$website = trim($data["website"] ?? "");
$email = trim($data["email"] ?? "");
$phone = trim($data["phone"] ?? "");
$address = trim($data["address"] ?? "");
$city = trim($data["city"] ?? "");
$country = trim($data["country"] ?? "");
$description = trim($data["description"] ?? "");
$status = trim($data["status"] ?? "");

if ($id <= 0 || $name === "" || strlen($name) > 180) {
    response(false, "Valid company ID and name are required.", null, 422);
}

if (!in_array($status, ["Active", "Inactive"], true)) {
    response(false, "Invalid company status.", null, 422);
}

if (strlen($industry) > 150 || strlen($email) > 150) {
    response(false, "Industry or email is too long.", null, 422);
}

if ($email !== "" && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    response(false, "Invalid email address.", null, 422);
}

if ($website !== "" && (
    strlen($website) > 255 ||
    !filter_var($website, FILTER_VALIDATE_URL) ||
    !in_array(strtolower(parse_url($website, PHP_URL_SCHEME) ?? ""), ["http", "https"], true)
)) {
    response(false, "Enter a valid website URL starting with http:// or https://.", null, 422);
}

if (strlen($phone) > 30 || strlen($city) > 100 || strlen($country) > 100) {
    response(false, "One or more fields exceed the allowed length.", null, 422);
}

$check = $db->prepare(
    "SELECT id FROM companies
     WHERE college_id = ? AND name = ? AND id != ?
     LIMIT 1"
);
$check->execute([$collegeId, $name, $id]);

if ($check->fetch()) {
    response(false, "Another company with this name already exists.", null, 409);
}

$stmt = $db->prepare(
    "UPDATE companies SET
        name = ?,
        industry = ?,
        website = ?,
        email = ?,
        phone = ?,
        address = ?,
        city = ?,
        country = ?,
        description = ?,
        status = ?
     WHERE id = ? AND college_id = ?"
);

$stmt->execute([
    $name,
    $industry ?: null,
    $website ?: null,
    $email ?: null,
    $phone ?: null,
    $address ?: null,
    $city ?: null,
    $country ?: null,
    $description ?: null,
    $status,
    $id,
    $collegeId
]);

if ($stmt->rowCount() === 0) {
    $exists = $db->prepare(
        "SELECT id FROM companies WHERE id = ? AND college_id = ?"
    );
    $exists->execute([$id, $collegeId]);

    if (!$exists->fetch()) {
        response(false, "Company not found.", null, 404);
    }
}

response(true, "Company updated successfully.");
