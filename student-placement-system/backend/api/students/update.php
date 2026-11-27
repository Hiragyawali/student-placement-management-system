
<?php

require_once __DIR__ . '/../../helpers/api.php';
require_once __DIR__ . '/../../helpers/session.php';

// PUT request only
if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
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

$input = getJsonInput();

$id = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);

if (!$id || $id < 1) {
    response(false, 'Invalid student ID.', null, 400);
}

$studentId = trim($input['student_id'] ?? '');
$fullName = trim($input['full_name'] ?? '');
$email = strtolower(trim($input['email'] ?? ''));

if ($studentId === '' || $fullName === '' || $email === '') {
    response(false, 'Student ID, full name and email are required.', null, 422);
}

if (
    strlen($studentId) > 100 ||
    strlen($fullName) > 150 ||
    strlen($email) > 150 ||
    !filter_var($email, FILTER_VALIDATE_EMAIL)
) {
    response(false, 'Please provide valid student information.', null, 422);
}

$phone = trim($input['phone'] ?? '');
$department = trim($input['department'] ?? '');
$course = trim($input['course'] ?? '');
$semester = trim($input['semester'] ?? '');
$section = trim($input['section'] ?? '');

if (
    strlen($phone) > 30 ||
    strlen($department) > 150 ||
    strlen($course) > 150 ||
    strlen($semester) > 30 ||
    strlen($section) > 50
) {
    response(false, 'One or more fields exceed the allowed length.', null, 422);
}

$admissionYear = $input['admission_year'] ?? null;
$graduationYear = $input['graduation_year'] ?? null;
$academicStatus = $input['academic_status'] ?? 'Currently Studying';
$dateOfBirth = $input['date_of_birth'] ?? null;
$gender = $input['gender'] ?? null;
$cgpa = $input['cgpa'] ?? null;
$status = $input['status'] ?? 'Eligible';

// Allowed values
$validAcademicStatuses = [
    'Currently Studying',
    'Graduated',
    'Discontinued'
];

$validStatuses = [
    'Eligible',
    'Not Eligible',
    'Placed',
    'Inactive'
];

$validGenders = ['Male', 'Female', 'Other'];

// Validate academic status
if (!in_array($academicStatus, $validAcademicStatuses, true)) {
    response(false, 'Invalid academic status.', null, 422);
}

// Validate years
foreach ([
    'Admission year' => $admissionYear,
    'Graduation year' => $graduationYear
] as $label => $year) {
    if ($year !== null && $year !== '') {
        if (
            !preg_match('/^\d{4}$/', (string) $year) ||
            (int) $year < 1901 ||
            (int) $year > 2155
        ) {
            response(false, "$label is invalid.", null, 422);
        }
    }
}

$admissionYear = $admissionYear === '' ? null : $admissionYear;
$graduationYear = $graduationYear === '' ? null : $graduationYear;

// Validate date of birth
if ($dateOfBirth === '') {
    $dateOfBirth = null;
}

if ($dateOfBirth !== null) {
    $date = DateTime::createFromFormat('!Y-m-d', $dateOfBirth);

    if (!$date || $date->format('Y-m-d') !== $dateOfBirth) {
        response(false, 'Invalid date of birth.', null, 422);
    }
}

// Validate gender
if ($gender === '') {
    $gender = null;
}

if ($gender !== null && !in_array($gender, $validGenders, true)) {
    response(false, 'Invalid gender.', null, 422);
}

// Validate CGPA
if ($cgpa === '') {
    $cgpa = null;
}

if (
    $cgpa !== null &&
    (!is_numeric($cgpa) || $cgpa < 0 || $cgpa > 99.99)
) {
    response(false, 'Invalid CGPA.', null, 422);
}

// Validate placement status
if (!in_array($status, $validStatuses, true)) {
    response(false, 'Invalid student status.', null, 422);
}

try {
    $db = getDatabase();

    $userId = (int) $_SESSION['user_id'];
    $collegeId = (int) $_SESSION['college_id'];

    // Verify that this College Admin is still active
    $adminStmt = $db->prepare("
        SELECT u.id
        FROM users u
        INNER JOIN colleges c ON c.id = u.college_id
        WHERE u.id = :user_id
          AND u.college_id = :college_id
          AND u.role = 'college_admin'
          AND u.status = 'Active'
          AND c.status = 'Active'
        LIMIT 1
    ");

    $adminStmt->execute([
        ':user_id' => $userId,
        ':college_id' => $collegeId
    ]);

    if (!$adminStmt->fetch()) {
        response(false, 'Your account or college is not active.', null, 403);
    }

    // Check that the student belongs to this college
    $studentStmt = $db->prepare("
        SELECT id
        FROM students
        WHERE id = :id
          AND college_id = :college_id
        LIMIT 1
    ");

    $studentStmt->execute([
        ':id' => $id,
        ':college_id' => $collegeId
    ]);

    if (!$studentStmt->fetch()) {
        response(false, 'Student not found.', null, 404);
    }

    // Check duplicate student ID or email in this college
    $duplicateStmt = $db->prepare("
        SELECT id
        FROM students
        WHERE college_id = :college_id
          AND (student_id = :student_id OR email = :email)
          AND id != :id
        LIMIT 1
    ");

    $duplicateStmt->execute([
        ':college_id' => $collegeId,
        ':student_id' => $studentId,
        ':email' => $email,
        ':id' => $id
    ]);

    if ($duplicateStmt->fetch()) {
        response(false, 'Another student already uses this student ID or email.', null, 409);
    }

    // Update student record
    $updateStmt = $db->prepare("
        UPDATE students SET
            student_id = :student_id,
            full_name = :full_name,
            email = :email,
            phone = :phone,
            department = :department,
            course = :course,
            admission_year = :admission_year,
            graduation_year = :graduation_year,
            academic_status = :academic_status,
            semester = :semester,
            section = :section,
            date_of_birth = :date_of_birth,
            gender = :gender,
            cgpa = :cgpa,
            status = :status
        WHERE id = :id
          AND college_id = :college_id
    ");

    $updateStmt->execute([
        ':student_id' => $studentId,
        ':full_name' => $fullName,
        ':email' => $email,
        ':phone' => $phone !== '' ? $phone : null,
        ':department' => $department !== '' ? $department : null,
        ':course' => $course !== '' ? $course : null,
        ':admission_year' => $admissionYear,
        ':graduation_year' => $graduationYear,
        ':academic_status' => $academicStatus,
        ':semester' => $semester !== '' ? $semester : null,
        ':section' => $section !== '' ? $section : null,
        ':date_of_birth' => $dateOfBirth,
        ':gender' => $gender,
        ':cgpa' => $cgpa,
        ':status' => $status,
        ':id' => $id,
        ':college_id' => $collegeId
    ]);

    response(true, 'Student updated successfully.', [
        'id' => $id,
        'academic_status' => $academicStatus,
        'status' => $status
    ]);

} catch (PDOException $e) {
    if ($e->getCode() === '23000') {
        response(false, 'Student ID or email already exists.', null, 409);
    }

    response(false, 'Failed to update student.', null, 500);
}
