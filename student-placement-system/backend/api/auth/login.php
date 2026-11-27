
<?php

require_once __DIR__ . "/../../helpers/api.php";
require_once __DIR__ . "/../../helpers/session.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    response(false, "Method not allowed.", null, 405);
}

$input = getJsonInput();

$email = strtolower(trim($input["email"] ?? ""));
$password = $input["password"] ?? "";

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === "") {
    response(false, "Please enter a valid email and password.", null, 400);
}

try {
    $db = getDatabase();

    $stmt = $db->prepare("
        SELECT id, college_id, company_id, name, email, password, role, status
        FROM users
        WHERE email = ?
        LIMIT 1
    ");

    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user["password"])) {
        response(false, "Invalid email or password.", null, 401);
    }

    if ($user["status"] !== "Active") {
        response(false, "Your account is inactive or blocked.", null, 403);
    }

    if (
        $user["role"] === "company_recruiter" &&
        empty($user["company_id"])
    ) {
        response(false, "This recruiter account is not connected to a company.", null, 403);
    }

    session_regenerate_id(true);

    $_SESSION["user_id"] = (int) $user["id"];
    $_SESSION["role"] = $user["role"];
    $_SESSION["college_id"] = $user["college_id"]
        ? (int) $user["college_id"]
        : null;
    $_SESSION["company_id"] = $user["company_id"]
        ? (int) $user["company_id"]
        : null;

    $update = $db->prepare("
        UPDATE users SET last_login = NOW() WHERE id = ?
    ");
    $update->execute([$user["id"]]);

    response(true, "Login successful.", [
        "user" => [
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
        ]
    ]);

} catch (PDOException $e) {
    response(false, "Login failed due to a server error.", null, 500);
}
