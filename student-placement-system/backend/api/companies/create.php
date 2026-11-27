<?php

require_once __DIR__ . "/../../helpers/api.php";
require_once __DIR__ . "/../../helpers/session.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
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

if ($name === "" || strlen($name) > 180) {
    response(false, "Valid company name is required.", null, 422);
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
    "SELECT id FROM companies WHERE college_id = ? AND name = ? LIMIT 1"
);
$check->execute([$collegeId, $name]);

if ($check->fetch()) {
    response(false, "This company already exists in your college.", null, 409);
}

$stmt = $db->prepare(
    "INSERT INTO companies
    (college_id, name, industry, website, email, phone,
     address, city, country, description, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active')"
);

$stmt->execute([
    $collegeId,
    $name,
    $industry ?: null,
    $website ?: null,
    $email ?: null,
    $phone ?: null,
    $address ?: null,
    $city ?: null,
    $country ?: null,
    $description ?: null
]);

response(true, "Company created successfully.", [
    "id" => (int) $db->lastInsertId()
], 201);
