
<?php

require_once __DIR__ . "/../../helpers/api.php";
require_once __DIR__ . "/../../helpers/session.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    response(false, "Method not allowed.", null, 405);
}

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "student" ||
    empty($_SESSION["college_id"])
) {
    response(false, "Unauthorized access.", null, 401);
}

$userId = (int) $_SESSION["user_id"];
$collegeId = (int) $_SESSION["college_id"];

try {
    $db = getDatabase();

    $query = $db->prepare("
        SELECT
            s.id,
            s.student_id,
            s.full_name,
            s.email,
            s.phone,
            s.department,
            s.course,
            s.admission_year,
            s.graduation_year,
            s.academic_status,
            s.semester,
            s.section,
            s.date_of_birth,
            s.gender,
            s.cgpa,
            s.status AS placement_status,

            s.cv_original_name,
            s.cv_file_size,
            s.cv_uploaded_at,

            c.name AS college_name,
            c.code AS college_code

        FROM students s
        INNER JOIN users u ON u.id = s.user_id
        INNER JOIN colleges c ON c.id = s.college_id

        WHERE s.user_id = ?
          AND s.college_id = ?
          AND u.role = 'student'
          AND u.status = 'Active'

        LIMIT 1
    ");

    $query->execute([$userId, $collegeId]);
    $student = $query->fetch();

    if (!$student) {
        response(false, "Student profile not found or account is inactive.", null, 404);
    }

    response(true, "Student profile retrieved successfully.", [
        "student" => $student
    ]);

} catch (PDOException $e) {
    error_log("Student profile error: " . $e->getMessage());
    response(false, "Unable to retrieve student profile. Please try again.", null, 500);
}
