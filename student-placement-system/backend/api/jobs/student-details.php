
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
$jobId = (int) ($_GET["id"] ?? 0);

if ($jobId <= 0) {
    response(false, "A valid job ID is required.", null, 400);
}

try {
    $db = getDatabase();

    // Verify the logged-in student's account and college.
    $studentQuery = $db->prepare("
        SELECT s.id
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

    // Retrieve only published jobs available to this student's college.
    $jobQuery = $db->prepare("
        SELECT
            j.id,
            j.company_id,
            c.name AS company_name,
            c.industry AS company_industry,
            c.website AS company_website,
            c.description AS company_description,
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
        WHERE j.id = ?
          AND j.status = 'Published'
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
        LIMIT 1
    ");

    $jobQuery->execute([$jobId, $collegeId, $collegeId]);
    $job = $jobQuery->fetch();

    if (!$job) {
        response(false, "Job not found or no longer available.", null, 404);
    }

    response(true, "Job details retrieved successfully.", [
        "job" => $job
    ]);

} catch (PDOException $e) {
    response(false, "Unable to retrieve job details. Please try again.", null, 500);
}
