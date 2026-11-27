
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

// GET request only
if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    response(false, "Method not allowed.", null, 405);
}

try {
    $db = getDatabase();

    $collegeId = (int) $_SESSION["college_id"];

    // Search and filters
    $search = trim($_GET["search"] ?? "");
    $course = trim($_GET["course"] ?? "");
    $graduationYear = trim($_GET["graduation_year"] ?? "");
    $academicStatus = trim($_GET["academic_status"] ?? "");
    $status = trim($_GET["status"] ?? "");

    // Pagination
    $page = max(1, (int) ($_GET["page"] ?? 1));
    $limit = (int) ($_GET["limit"] ?? 10);
    $limit = min(max($limit, 1), 100);

    $offset = ($page - 1) * $limit;

    // Validate academic status
    $allowedAcademicStatuses = [
        "Currently Studying",
        "Graduated",
        "Discontinued"
    ];

    if (
        $academicStatus !== "" &&
        !in_array($academicStatus, $allowedAcademicStatuses, true)
    ) {
        response(false, "Invalid academic status.", null, 400);
    }

    // Validate placement status
    $allowedStatuses = [
        "Eligible",
        "Not Eligible",
        "Placed",
        "Inactive"
    ];

    if ($status !== "" && !in_array($status, $allowedStatuses, true)) {
        response(false, "Invalid student status.", null, 400);
    }

    // Build college-restricted query
    $conditions = ["college_id = :college_id"];

    $params = [
        ":college_id" => $collegeId
    ];

    if ($search !== "") {
        $conditions[] = "(
            full_name LIKE :search_name
            OR email LIKE :search_email
            OR student_id LIKE :search_id
        )";

        $searchValue = "%" . $search . "%";

        $params[":search_name"] = $searchValue;
        $params[":search_email"] = $searchValue;
        $params[":search_id"] = $searchValue;
    }

    if ($course !== "") {
        $conditions[] = "course = :course";
        $params[":course"] = $course;
    }

    if ($graduationYear !== "") {
        if (
            !preg_match('/^\d{4}$/', $graduationYear) ||
            (int) $graduationYear < 1901 ||
            (int) $graduationYear > 2155
        ) {
            response(false, "Invalid graduation year.", null, 400);
        }

        $conditions[] = "graduation_year = :graduation_year";
        $params[":graduation_year"] = (int) $graduationYear;
    }

    if ($academicStatus !== "") {
        $conditions[] = "academic_status = :academic_status";
        $params[":academic_status"] = $academicStatus;
    }

    if ($status !== "") {
        $conditions[] = "status = :status";
        $params[":status"] = $status;
    }

    $whereClause = implode(" AND ", $conditions);

    // Total matching students
    $countStmt = $db->prepare("
        SELECT COUNT(*)
        FROM students
        WHERE $whereClause
    ");

    $countStmt->execute($params);

    $totalStudents = (int) $countStmt->fetchColumn();

    // Retrieve student records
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
            cgpa,
            status,
            user_id,
            created_at
        FROM students
        WHERE $whereClause
        ORDER BY id DESC
        LIMIT :limit OFFSET :offset
    ");

    foreach ($params as $key => $value) {
        $stmt->bindValue(
            $key,
            $value,
            is_int($value) ? PDO::PARAM_INT : PDO::PARAM_STR
        );
    }

    $stmt->bindValue(":limit", $limit, PDO::PARAM_INT);
    $stmt->bindValue(":offset", $offset, PDO::PARAM_INT);

    $stmt->execute();

    $students = $stmt->fetchAll();

    response(
        true,
        "Students retrieved successfully.",
        [
            "students" => $students,
            "pagination" => [
                "total" => $totalStudents,
                "page" => $page,
                "limit" => $limit,
                "total_pages" => (int) ceil($totalStudents / $limit)
            ]
        ]
    );

} catch (PDOException $e) {
    response(false, "Unable to retrieve students.", null, 500);
}
