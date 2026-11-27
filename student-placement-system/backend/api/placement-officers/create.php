<?php
require_once __DIR__ . "/../../helpers/api.php";
require_once __DIR__ . "/../../helpers/session.php";

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "college_admin" ||
    empty($_SESSION["college_id"])
) {
    response(false, "Unauthorized. College Admin access required.", null, 401);
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    response(false, "Method not allowed.", null, 405);
}

$input = getJsonInput();
$name = trim($input["name"] ?? "");
$email = strtolower(trim($input["email"] ?? ""));
$password = $input["password"] ?? "";

if ($name === "" || strlen($name) > 150) {
    response(false, "Please enter a valid name.", null, 400);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 150) {
    response(false, "Please enter a valid email address.", null, 400);
}
if (!is_string($password) || strlen($password) < 8) {
    response(false, "Password must contain at least 8 characters.", null, 400);
}

try {
    $db = getDatabase();
    $userId = (int) $_SESSION["user_id"];
    $collegeId = (int) $_SESSION["college_id"];

    $admin = $db->prepare("
        SELECT u.id
        FROM users u
        INNER JOIN colleges c ON c.id = u.college_id
        WHERE u.id = ? AND u.college_id = ?
          AND u.role = 'college_admin'
          AND u.status = 'Active' AND c.status = 'Active'
        LIMIT 1
    ");
    $admin->execute([$userId, $collegeId]);

    if (!$admin->fetch()) {
        response(false, "Your account or college is not active.", null, 403);
    }

    $check = $db->prepare("SELECT id FROM users WHERE email = ? LIMIT 1");
    $check->execute([$email]);

    if ($check->fetch()) {
        response(false, "This email address is already registered.", null, 409);
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);

    $stmt = $db->prepare("
        INSERT INTO users (college_id, name, email, password, role, status)
        VALUES (?, ?, ?, ?, 'placement_officer', 'Active')
    ");
    $stmt->execute([$collegeId, $name, $email, $hash]);

    response(true, "Placement Officer created successfully.", [
        "id" => (int) $db->lastInsertId(),
        "name" => $name,
        "email" => $email,
        "college_id" => $collegeId,
        "role" => "placement_officer",
        "status" => "Active"
    ], 201);
} catch (PDOException $e) {
    if ($e->getCode() === "23000") {
        response(false, "This email address is already registered.", null, 409);
    }
    response(false, "Unable to create Placement Officer.", null, 500);
}
