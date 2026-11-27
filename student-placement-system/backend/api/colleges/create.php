<?php

require_once __DIR__ . "/../../helpers/api.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    response(false, "Method not allowed.", null, 405);
}

$data = getJsonInput();

$name = trim($data["name"] ?? "");
$code = trim($data["code"] ?? "");
$email = trim($data["email"] ?? "");

if ($name === "" || $code === "" || $email === "") {
    response(false, "College name, code and email are required.", null, 422);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    response(false, "Please enter a valid email address.", null, 422);
}

$phone = trim($data["phone"] ?? "");
$website = trim($data["website"] ?? "");
$address = trim($data["address"] ?? "");
$city = trim($data["city"] ?? "");
$state = trim($data["state"] ?? "");
$country = trim($data["country"] ?? "Nepal");
$status = $data["status"] ?? "Active";

$allowedStatuses = ["Active", "Pending", "Inactive"];

if (!in_array($status, $allowedStatuses, true)) {
    response(false, "Invalid college status.", null, 422);
}

try {
    $db = getDatabase();

    $stmt = $db->prepare("
        INSERT INTO colleges
        (name, code, email, phone, website, address, city, state, country, status)
        VALUES
        (:name, :code, :email, :phone, :website, :address, :city, :state, :country, :status)
    ");

    $stmt->execute([
        ":name" => $name,
        ":code" => $code,
        ":email" => $email,
        ":phone" => $phone ?: null,
        ":website" => $website ?: null,
        ":address" => $address ?: null,
        ":city" => $city ?: null,
        ":state" => $state ?: null,
        ":country" => $country ?: "Nepal",
        ":status" => $status
    ]);

    $id = (int) $db->lastInsertId();

    response(true, "College created successfully.", [
        "id" => $id
    ], 201);

} catch (PDOException $e) {
    if ($e->getCode() === "23000") {
        response(false, "College code or email already exists.", null, 409);
    }

    response(false, "Unable to create college.", null, 500);
}
