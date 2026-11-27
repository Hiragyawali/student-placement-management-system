
<?php

require_once __DIR__ . "/../../helpers/api.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    response(false, "Method not allowed.", null, 405);
}

$data = getJsonInput();

$collegeId = (int) ($data["college_id"] ?? 0);
$studentId = trim($data["student_id"] ?? "");
$email = strtolower(trim($data["email"] ?? ""));
$password = $data["password"] ?? "";

if ($collegeId <= 0 || $studentId === "" || $email === "" || $password === "") {
    response(false, "All fields are required.", null, 422);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    response(false, "Please enter a valid email address.", null, 422);
}

if (strlen($studentId) > 100) {
    response(false, "Invalid student ID.", null, 422);
}

if (strlen($password) < 8 || strlen($password) > 72) {
    response(false, "Password must be between 8 and 72 characters.", null, 422);
}

try {
    $db = getDatabase();

    $db->beginTransaction();

    // Verify that the selected college is active.
    $collegeQuery = $db->prepare("
        SELECT id
        FROM colleges
        WHERE id = ? AND status = 'Active'
        LIMIT 1
    ");
    $collegeQuery->execute([$collegeId]);

    if (!$collegeQuery->fetch()) {
        $db->rollBack();
        response(false, "Selected college is unavailable.", null, 404);
    }

    // Match the student's college, student ID and official email.
    $studentQuery = $db->prepare("
        SELECT id, full_name, email, user_id
        FROM students
        WHERE college_id = ?
          AND student_id = ?
          AND email = ?
        LIMIT 1
        FOR UPDATE
    ");

    $studentQuery->execute([
        $collegeId,
        $studentId,
        $email
    ]);

    $student = $studentQuery->fetch();

    if (!$student) {
        $db->rollBack();
        response(
            false,
            "Student details do not match the college records. Please contact your college.",
            null,
            404
        );
    }

    if ($student["user_id"] !== null) {
        $db->rollBack();
        response(false, "This student record is already registered.", null, 409);
    }

    // Ensure this email has not been used by another account.
    $emailQuery = $db->prepare("
        SELECT id
        FROM users
        WHERE email = ?
        LIMIT 1
    ");
    $emailQuery->execute([$email]);

    if ($emailQuery->fetch()) {
        $db->rollBack();
        response(false, "An account with this email already exists.", null, 409);
    }

    // Create the student login account using the name from college records.
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

    $userQuery = $db->prepare("
        INSERT INTO users (
            college_id,
            name,
            email,
            password,
            role,
            status
        ) VALUES (?, ?, ?, ?, 'student', 'Active')
    ");

    $userQuery->execute([
        $collegeId,
        $student["full_name"],
        $email,
        $hashedPassword
    ]);

    $userId = (int) $db->lastInsertId();

    // Link the new account to the existing student record.
    $updateStudent = $db->prepare("
        UPDATE students
        SET user_id = ?
        WHERE id = ? AND user_id IS NULL
    ");

    $updateStudent->execute([
        $userId,
        $student["id"]
    ]);

    if ($updateStudent->rowCount() !== 1) {
        throw new Exception("Unable to link student account.");
    }

    $db->commit();

    response(true, "Registration successful. You can now log in.", [
        "user" => [
            "id" => $userId,
            "name" => $student["full_name"],
            "email" => $email,
            "role" => "student"
        ]
    ], 201);

} catch (PDOException $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }

    if ($e->getCode() === "23000") {
        response(false, "This email or student record is already registered.", null, 409);
    }

    response(false, "Registration failed. Please try again.", null, 500);

} catch (Exception $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }

    response(false, "Unable to complete registration. Please try again.", null, 500);
}
