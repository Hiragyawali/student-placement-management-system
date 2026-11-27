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

if ($_SERVER["REQUEST_METHOD"] !== "PUT") {
    response(false, "Method not allowed.", null, 405);
}

$input = getJsonInput();
$id = filter_var($input["id"] ?? null, FILTER_VALIDATE_INT);
$name = trim($input["name"] ?? "");
$email = strtolower(trim($input["email"] ?? ""));
$status = $input["status"] ?? "Active";

if (!$id || $id < 1) {
    response(false, "Invalid Placement Officer ID.", null, 400);
}
if ($name === "" || strlen($name) > 150) {
    response(false, "Please enter a valid name.", null, 400);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 150) {
    response(false, "Please enter a valid email address.", null, 400);
}
if (!in_array($status, ["Active", "Inactive", "Blocked"], true)) {
    response(false, "Invalid account status.", null, 400);
}

try {
    $db = getDatabase();
    $collegeId = (int) $_SESSION["college_id"];

    $officerCheck = $db->prepare("
        SELECT id FROM users
        WHERE id = ? AND college_id = ? AND role = 'placement_officer'
        LIMIT 1
    ");
    $officerCheck->execute([$id, $collegeId]);

    if (!$officerCheck->fetch()) {
        response(false, "Placement Officer not found.", null, 404);
    }

    $duplicate = $db->prepare("
        SELECT id FROM users WHERE email = ? AND id != ? LIMIT 1
    ");
    $duplicate->execute([$email, $id]);

    if ($duplicate->fetch()) {
        response(false, "This email address is already registered.", null, 409);
    }

    $stmt = $db->prepare("
        UPDATE users
        SET name = :name, email = :email, status = :status
        WHERE id = :id
          AND college_id = :college_id
          AND role = 'placement_officer'
    ");
    $stmt->execute([
        ":name" => $name,
        ":email" => $email,
        ":status" => $status,
        ":id" => $id,
        ":college_id" => $collegeId
    ]);

    response(true, "Placement Officer updated successfully.", [
        "id" => $id,
        "name" => $name,
        "email" => $email,
        "status" => $status
    ]);
} catch (PDOException $e) {
    if ($e->getCode() === "23000") {
        response(false, "This email address is already registered.", null, 409);
    }
    response(false, "Unable to update Placement Officer.", null, 500);
}
