
<?php

require_once __DIR__ . '/../../helpers/api.php';
require_once __DIR__ . '/../../helpers/session.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    response(false, 'Method not allowed.', null, 405);
}

// College Admin authentication
if (
    !isset($_SESSION['user_id']) ||
    ($_SESSION['role'] ?? '') !== 'college_admin' ||
    empty($_SESSION['college_id'])
) {
    response(false, 'Unauthorized access.', null, 401);
}

$studentId = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);

if (!$studentId || $studentId < 1) {
    response(false, 'Invalid student ID.', null, 400);
}

try {
    $db = getDatabase();

    $stmt = $db->prepare("
        SELECT
            id,
            student_id,
            full_name,
            email,
            phone,
            department,
            course,
            admission_year,
            graduation_year,
            academic_status,
            semester,
            section,
            date_of_birth,
            gender,
            cgpa,
            status,
            created_at,
            updated_at
        FROM students
        WHERE id = :id
          AND college_id = :college_id
        LIMIT 1
    ");

    $stmt->execute([
        ':id' => $studentId,
        ':college_id' => $_SESSION['college_id']
    ]);

    $student = $stmt->fetch();

    if (!$student) {
        response(false, 'Student not found.', null, 404);
    }

    response(true, 'Student details retrieved successfully.', [
        'student' => $student
    ]);

} catch (PDOException $e) {
    response(false, 'Failed to retrieve student details.', null, 500);
}
