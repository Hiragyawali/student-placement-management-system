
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

    // Verify that this account belongs to a registered student.
    $studentQuery = $db->prepare("
        SELECT s.id, s.college_id
        FROM students s
        INNER JOIN users u ON u.id = s.user_id
        WHERE s.user_id = ?
          AND s.college_id = ?
          AND u.role = 'student'
          AND u.status = 'Active'
        LIMIT 1
    ");

    $studentQuery->execute([$userId, $collegeId]);
    $student = $studentQuery->fetch();

    if (!$student) {
        response(false, "Student record not found or account is inactive.", null, 403);
    }

    $search = trim($_GET["search"] ?? "");
    $page = max(1, (int) ($_GET["page"] ?? 1));
    $limit = min(50, max(1, (int) ($_GET["limit"] ?? 10)));
    $offset = ($page - 1) * $limit;

    $where = "
        WHERE j.status = 'Published'
          AND j.application_deadline >= CURDATE()
          AND c.status = 'Active'
          AND (
              EXISTS (
                  SELECT 1
                  FROM company_colleges cc
                  WHERE cc.company_id = c.id
                    AND cc.college_id = ?
                    AND cc.status = 'Active'
              )
              OR (
                  c.college_id = ?
                  AND NOT EXISTS (
                      SELECT 1
                      FROM company_colleges cc2
                      WHERE cc2.company_id = c.id
                  )
              )
          )
    ";

    $params = [$collegeId, $collegeId];

    if ($search !== "") {
        $where .= "
            AND (
                j.title LIKE ?
                OR j.description LIKE ?
                OR j.location LIKE ?
                OR j.required_skills LIKE ?
                OR c.name LIKE ?
            )
        ";

        $keyword = "%" . $search . "%";

        $params = array_merge($params, [
            $keyword,
            $keyword,
            $keyword,
            $keyword,
            $keyword
        ]);
    }

    // Total number of matching jobs.
    $countQuery = $db->prepare("
        SELECT COUNT(*)
        FROM jobs j
        INNER JOIN companies c ON c.id = j.company_id
        $where
    ");

    $countQuery->execute($params);
    $total = (int) $countQuery->fetchColumn();

    // Retrieve jobs available to this student's college.
    $jobsQuery = $db->prepare("
        SELECT
            j.id,
            j.company_id,
            c.name AS company_name,
            c.industry AS company_industry,
            j.title,
            j.description,
            j.employment_type,
            j.work_mode,
            j.location,
            j.salary_min,
            j.salary_max,
            j.salary_currency,
            j.qualification,
            j.required_skills,
            j.vacancies,
            j.application_deadline,
            j.published_at,
            j.created_at
        FROM jobs j
        INNER JOIN companies c ON c.id = j.company_id
        $where
        ORDER BY j.published_at DESC, j.id DESC
        LIMIT $limit OFFSET $offset
    ");

    $jobsQuery->execute($params);
    $jobs = $jobsQuery->fetchAll();

    response(true, "Student jobs retrieved successfully.", [
        "jobs" => $jobs,
        "pagination" => [
            "page" => $page,
            "limit" => $limit,
            "total" => $total,
            "total_pages" => (int) ceil($total / $limit)
        ]
    ]);

} catch (PDOException $e) {
    response(false, "Unable to retrieve jobs. Please try again.", null, 500);
}
