
<?php

require_once __DIR__ . "/../../helpers/api.php";
require_once __DIR__ . "/../../helpers/session.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    response(false, "Method not allowed.", null, 405);
}

if (!isset($_SESSION["user_id"])) {
    response(false, "Not authenticated.", null, 401);
}

try {
    $db = getDatabase();

    $stmt = $db->prepare("
        SELECT id, name, email, role, college_id, company_id, status
        FROM users
        WHERE id = ?
        LIMIT 1
    ");

    $stmt->execute([$_SESSION["user_id"]]);
    $user = $stmt->fetch();

    if (!$user || $user["status"] !== "Active") {
        response(false, "Session is invalid or account is inactive.", null, 401);
    }

    if (
        $user["role"] === "company_recruiter" &&
        empty($user["company_id"])
    ) {
        response(false, "Recruiter account is not connected to a company.", null, 403);
    }

    $_SESSION["role"] = $user["role"];
    $_SESSION["college_id"] = $user["college_id"]
        ? (int) $user["college_id"]
        : null;
    $_SESSION["company_id"] = $user["company_id"]
        ? (int) $user["company_id"]
        : null;

    response(true, "Authenticated user retrieved.", [
        "id" => (int) $user["id"],
        "name" => $user["name"],
        "email" => $user["email"],
        "role" => $user["role"],
        "college_id" => $user["college_id"]
            ? (int) $user["college_id"]
            : null,
        "company_id" => $user["company_id"]
            ? (int) $user["company_id"]
            : null
    ]);

} catch (PDOException $e) {
    response(false, "Unable to verify session.", null, 500);
}
