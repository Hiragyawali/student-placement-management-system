
<?php

require_once __DIR__ . "/../../helpers/api.php";
require_once __DIR__ . "/../../helpers/session.php";

// College Admin authentication
if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "college_admin" ||
    empty($_SESSION["college_id"])
) {
    response(false, "Unauthorized. College Admin access required.", null, 401);
}

// POST request only
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    response(false, "Method not allowed.", null, 405);
}

try {
    $db = getDatabase();

    $userId = (int) $_SESSION["user_id"];
    $collegeId = (int) $_SESSION["college_id"];

    // Verify that the College Admin and college are active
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
        ":user_id" => $userId,
        ":college_id" => $collegeId
    ]);

    if (!$adminStmt->fetch()) {
        response(false, "Your account or college is not active.", null, 403);
    }

    // Read request data
    $input = getJsonInput();

    $studentId = trim($input["student_id"] ?? "");
    $fullName = trim($input["full_name"] ?? "");
    $email = strtolower(trim($input["email"] ?? ""));

    $phone = trim($input["phone"] ?? "");
    $department = trim($input["department"] ?? "");
    $course = trim($input["course"] ?? "");
    $semester = trim($input["semester"] ?? "");
    $section = trim($input["section"] ?? "");

    $admissionYear = $input["admission_year"] ?? null;
    $graduationYear = $input["graduation_year"] ?? null;
    $academicStatus = $input["academic_status"] ?? "Currently Studying";

    $dateOfBirth = $input["date_of_birth"] ?? null;
    $gender = $input["gender"] ?? null;
    $cgpa = $input["cgpa"] ?? null;
    $status = $input["status"] ?? "Eligible";

    // Required fields
    if ($studentId === "" || $fullName === "" || $email === "") {
        response(false, "Student ID, full name and email are required.", null, 400);
    }

    // Validate lengths
    if (
        strlen($studentId) > 100 ||
        strlen($fullName) > 150 ||
        strlen($email) > 150
    ) {
        response(false, "One or more fields exceed the allowed length.", null, 400);
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        response(false, "Please enter a valid email address.", null, 400);
    }

    if ($phone !== "" && strlen($phone) > 30) {
        response(false, "Phone number is too long.", null, 400);
    }

    if (strlen($department) > 150 || strlen($course) > 150) {
        response(false, "Department or course name is too long.", null, 400);
    }

    if (strlen($semester) > 30 || strlen($section) > 50) {
        response(false, "Semester or section value is too long.", null, 400);
    }

    // Validate year fields
    foreach ([
        "admission_year" => $admissionYear,
        "graduation_year" => $graduationYear
    ] as $field => $year) {
        if ($year !== null && $year !== "") {
            if (
                !filter_var($year, FILTER_VALIDATE_INT) ||
                (int) $year < 1901 ||
                (int) $year > 2155
            ) {
                response(false, "Invalid " . str_replace("_", " ", $field) . ".", null, 400);
            }
        }
    }

    // Validate academic status
    $allowedAcademicStatuses = [
        "Currently Studying",
        "Graduated",
        "Discontinued"
    ];

    if (!in_array($academicStatus, $allowedAcademicStatuses, true)) {
        response(false, "Invalid academic status.", null, 400);
    }

    // Validate date of birth
    if ($dateOfBirth !== null && $dateOfBirth !== "") {
        $date = DateTime::createFromFormat("!Y-m-d", $dateOfBirth);

        if (!$date || $date->format("Y-m-d") !== $dateOfBirth) {
            response(false, "Invalid date of birth. Use YYYY-MM-DD.", null, 400);
        }
    }

    // Validate gender
    $allowedGenders = ["Male", "Female", "Other"];

    if (
        $gender !== null &&
        $gender !== "" &&
        !in_array($gender, $allowedGenders, true)
    ) {
        response(false, "Invalid gender.", null, 400);
    }

    // Validate CGPA
    if ($cgpa !== null && $cgpa !== "") {
        if (!is_numeric($cgpa) || $cgpa < 0 || $cgpa > 99.99) {
            response(false, "CGPA must be between 0 and 99.99.", null, 400);
        }
    }

    // Validate placement status
    $allowedStatuses = [
        "Eligible",
        "Not Eligible",
        "Placed",
        "Inactive"
    ];

    if (!in_array($status, $allowedStatuses, true)) {
        response(false, "Invalid student status.", null, 400);
    }

    // Check duplicate student ID or email within this college
    $duplicateStmt = $db->prepare("
        SELECT id, student_id, email
        FROM students
        WHERE college_id = :college_id
          AND (student_id = :student_id OR email = :email)
        LIMIT 1
    ");

    $duplicateStmt->execute([
        ":college_id" => $collegeId,
        ":student_id" => $studentId,
        ":email" => $email
    ]);

    $duplicate = $duplicateStmt->fetch();

    if ($duplicate) {
        if ($duplicate["student_id"] === $studentId) {
            response(false, "This student ID already exists in your college.", null, 409);
        }

        response(false, "This email already exists in your college.", null, 409);
    }

    // Insert student record
    $stmt = $db->prepare("
        INSERT INTO students (
            college_id,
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
            status
        ) VALUES (
            :college_id,
            :student_id,
            :full_name,
            :email,
            :phone,
            :department,
            :course,
            :admission_year,
            :graduation_year,
            :academic_status,
            :semester,
            :section,
            :date_of_birth,
            :gender,
            :cgpa,
            :status
        )
    ");

    $stmt->execute([
        ":college_id" => $collegeId,
        ":student_id" => $studentId,
        ":full_name" => $fullName,
        ":email" => $email,
        ":phone" => $phone !== "" ? $phone : null,
        ":department" => $department !== "" ? $department : null,
        ":course" => $course !== "" ? $course : null,
        ":admission_year" => $admissionYear !== "" ? $admissionYear : null,
        ":graduation_year" => $graduationYear !== "" ? $graduationYear : null,
        ":academic_status" => $academicStatus,
        ":semester" => $semester !== "" ? $semester : null,
        ":section" => $section !== "" ? $section : null,
        ":date_of_birth" => $dateOfBirth !== "" ? $dateOfBirth : null,
        ":gender" => $gender !== "" ? $gender : null,
        ":cgpa" => $cgpa !== "" ? $cgpa : null,
        ":status" => $status
    ]);

    $newStudentId = (int) $db->lastInsertId();

    response(
        true,
        "Student added successfully.",
        [
            "id" => $newStudentId,
            "student_id" => $studentId,
            "full_name" => $fullName,
            "email" => $email,
            "academic_status" => $academicStatus,
            "status" => $status,
            "college_id" => $collegeId
        ],
        201
    );

} catch (PDOException $e) {
    if ($e->getCode() === "23000") {
        response(false, "A student with this ID or email already exists.", null, 409);
    }

    response(false, "Unable to add student. Please try again.", null, 500);
}
