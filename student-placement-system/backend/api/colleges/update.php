<?php

require_once __DIR__ . "/../../helpers/api.php";

if ($_SERVER["REQUEST_METHOD"] !== "PUT") {
    response(false, "Method not allowed.", null, 405);
}

$data = getJsonInput();

$id = filter_var($data["id"] ?? null, FILTER_VALIDATE_INT);

if (!$id || $id < 1) {
    response(false, "Valid college ID is required.", null, 422);
}

$name = trim($data["name"] ?? "");
$code = trim($data["code"] ?? "");
$email = trim($data["email"] ?? "");

if ($name === "" || $code === "" || $email === "") {
    response(false, "College name, code and email are required.", null, 422);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    response(false, "Please enter a valid email address.", null, 422);
}

$status = $data["status"] ?? "Active";
$allowedStatuses = ["Active", "Pending", "Inactive"];

if (!in_array($status, $allowedStatuses, true)) {
    response(false, "Invalid college status.", null, 422);
}

try {
    $db = getDatabase();

    $check = $db->prepare("SELECT id FROM colleges WHERE id = :id");
    $check->execute([":id" => $id]);

    if (!$check->fetch()) {
        response(false, "College not found.", null, 404);
    }

    $stmt = $db->prepare("
        UPDATE colleges SET
            name = :name,
            code = :code,
            email = :email,
            phone = :phone,
            website = :website,
            address = :address,
            city = :city,
            state = :state,
            country = :country,
            status = :status
        WHERE id = :id
    ");

    $stmt->execute([
        ":name" => $name,
        ":code" => $code,
        ":email" => $email,
        ":phone" => trim($data["phone"] ?? "") ?: null,
        ":website" => trim($data["website"] ?? "") ?: null,
        ":address" => trim($data["address"] ?? "") ?: null,
        ":city" => trim($data["city"] ?? "") ?: null,
        ":state" => trim($data["state"] ?? "") ?: null,
        ":country" => trim($data["country"] ?? "Nepal") ?: "Nepal",
        ":status" => $status,
        ":id" => $id
    ]);

    response(true, "College updated successfully.", ["id" => $id]);

} catch (PDOException $e) {
    if ($e->getCode() === "23000") {
        response(false, "Another college already uses this code or email.", null, 409);
    }

    response(false, "Unable to update college.", null, 500);
}
