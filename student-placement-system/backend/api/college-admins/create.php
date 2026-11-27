<?php

require_once __DIR__ . "/../../helpers/api.php";
require_once __DIR__ . "/../../helpers/session.php";

// Super Admin authentication
if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "super_admin"
) {
    response(false, "Unauthorized. Super Admin access required.", null, 401);
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    response(false, "Method not allowed.", null, 405);
}

$input = getJsonInput();

$name = trim($input["name"] ?? "");
$email = strtolower(trim($input["email"] ?? ""));
$password = $input["password"] ?? "";
$collegeId = filter_var(
    $input["college_id"] ?? null,
    FILTER_VALIDATE_INT
);

if ($name === "" || strlen($name) > 150) {
    response(false, "Please enter a valid administrator name.", null, 400);
}

if (
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    strlen($email) > 150
) {
    response(false, "Please enter a valid email address.", null, 400);
}

if (!is_string($password) || strlen($password) < 8) {
    response(false, "Password must contain at least 8 characters.", null, 400);
}

if (!$collegeId || $collegeId < 1) {
    response(false, "Please select a valid college.", null, 400);
}

try {
    $db = getDatabase();

    // Verify that the selected college exists and is active.
    $collegeStmt = $db->prepare("
        SELECT id, name
        FROM colleges
        WHERE id = ? AND status = 'Active'
        LIMIT 1
    ");

    $collegeStmt->execute([$collegeId]);
    $college = $collegeStmt->fetch();

    if (!$college) {
        response(false, "Selected college does not exist or is inactive.", null, 404);
    }

    // Check whether this email is already registered.
    $emailStmt = $db->prepare("
        SELECT id
        FROM users
        WHERE email = ?
        LIMIT 1
    ");

    $emailStmt->execute([$email]);

    if ($emailStmt->fetch()) {
        response(false, "This email address is already registered.", null, 409);
    }

    // Securely hash the password.
    $passwordHash = password_hash($password, PASSWORD_DEFAULT);

    $insert = $db->prepare("
        INSERT INTO users (
            college_id,
            name,
            email,
            password,
            role,
            status
        ) VALUES (?, ?, ?, ?, 'college_admin', 'Active')
    ");

    $insert->execute([
        $collegeId,
        $name,
        $email,
        $passwordHash
    ]);

    $adminId = (int) $db->lastInsertId();

    response(true, "College Admin created successfully.", [
        "id" => $adminId,
        "name" => $name,
        "email" => $email,
        "college_id" => (int) $collegeId,
        "college_name" => $college["name"],
        "role" => "college_admin",
        "status" => "Active"
    ], 201);

} catch (PDOException $e) {
    if ($e->getCode() === "23000") {
        response(false, "This email address is already registered.", null, 409);
    }

    response(false, "Unable to create College Admin.", null, 500);
}
