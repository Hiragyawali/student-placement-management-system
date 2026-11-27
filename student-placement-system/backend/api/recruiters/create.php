
<?php

require_once __DIR__ . "/../../helpers/api.php";
require_once __DIR__ . "/../../helpers/session.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    response(false, "Method not allowed.", null, 405);
}

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "college_admin" ||
    empty($_SESSION["college_id"])
) {
    response(false, "Unauthorized. College Admin access required.", null, 401);
}

$input = getJsonInput();

$name = trim($input["name"] ?? "");
$email = strtolower(trim($input["email"] ?? ""));
$password = $input["password"] ?? "";
$companyId = filter_var(
    $input["company_id"] ?? null,
    FILTER_VALIDATE_INT
);

if ($name === "" || strlen($name) > 150) {
    response(false, "Please enter a valid recruiter name.", null, 422);
}

if (
    !$email ||
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    strlen($email) > 150
) {
    response(false, "Please enter a valid email address.", null, 422);
}

if (!is_string($password) || strlen($password) < 8) {
    response(false, "Password must contain at least 8 characters.", null, 422);
}

if (!$companyId || $companyId < 1) {
    response(false, "Please select a valid company.", null, 422);
}

try {
    $db = getDatabase();

    $userId = (int) $_SESSION["user_id"];
    $collegeId = (int) $_SESSION["college_id"];

    // Verify that the College Admin and college are active.
    $admin = $db->prepare("
        SELECT u.id
        FROM users u
        INNER JOIN colleges c ON c.id = u.college_id
        WHERE u.id = ?
          AND u.college_id = ?
          AND u.role = 'college_admin'
          AND u.status = 'Active'
          AND c.status = 'Active'
        LIMIT 1
    ");
    $admin->execute([$userId, $collegeId]);

    if (!$admin->fetch()) {
        response(false, "Your account or college is not active.", null, 403);
    }

    // Company must be active and connected to this college.
    // Supports both the original companies.college_id and company_colleges.
    $company = $db->prepare("
        SELECT c.id, c.name
        FROM companies c
        WHERE c.id = ?
          AND c.status = 'Active'
          AND (
              c.college_id = ?
              OR EXISTS (
                  SELECT 1
                  FROM company_colleges cc
                  WHERE cc.company_id = c.id
                    AND cc.college_id = ?
                    AND cc.status = 'Active'
              )
          )
        LIMIT 1
    ");
    $company->execute([$companyId, $collegeId, $collegeId]);
    $companyData = $company->fetch();

    if (!$companyData) {
        response(
            false,
            "This company is not active or is not connected to your college.",
            null,
            403
        );
    }

    // Email addresses are globally unique across all account roles.
    $check = $db->prepare("
        SELECT id FROM users WHERE email = ? LIMIT 1
    ");
    $check->execute([$email]);

    if ($check->fetch()) {
        response(false, "This email address is already registered.", null, 409);
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);

    // Recruiters belong to companies, not individual colleges.
    $stmt = $db->prepare("
        INSERT INTO users (
            college_id,
            company_id,
            name,
            email,
            password,
            role,
            status
        )
        VALUES (NULL, ?, ?, ?, ?, 'company_recruiter', 'Active')
    ");

    $stmt->execute([
        $companyId,
        $name,
        $email,
        $hash
    ]);

    response(true, "Company Recruiter created successfully.", [
        "id" => (int) $db->lastInsertId(),
        "company_id" => (int) $companyId,
        "company_name" => $companyData["name"],
        "name" => $name,
        "email" => $email,
        "role" => "company_recruiter",
        "status" => "Active"
    ], 201);

} catch (PDOException $e) {
    if ($e->getCode() === "23000") {
        response(false, "This email address is already registered.", null, 409);
    }

    response(false, "Unable to create Company Recruiter.", null, 500);
}
