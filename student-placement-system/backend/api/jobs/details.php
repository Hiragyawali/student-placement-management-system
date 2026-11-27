
<?php

require_once __DIR__ . "/../../helpers/api.php";
require_once __DIR__ . "/../../helpers/session.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    response(false, "Method not allowed.", null, 405);
}

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "company_recruiter" ||
    empty($_SESSION["company_id"])
) {
    response(false, "Unauthorized. Company Recruiter access required.", null, 401);
}

$jobId = filter_var($_GET["id"] ?? null, FILTER_VALIDATE_INT);

if (!$jobId || $jobId < 1) {
    response(false, "Invalid job ID.", null, 422);
}

try {
    $db = getDatabase();

    $userId = (int) $_SESSION["user_id"];
    $companyId = (int) $_SESSION["company_id"];

    $stmt = $db->prepare("
        SELECT
            j.id,
            j.company_id,
            j.created_by,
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
            j.status,
            j.published_at,
            j.created_at,
            j.updated_at,
            c.name AS company_name,
            c.industry AS company_industry,
            c.email AS company_email,
            c.website AS company_website
        FROM jobs j
        INNER JOIN companies c ON c.id = j.company_id
        INNER JOIN users u ON u.id = ?
        WHERE j.id = ?
          AND j.company_id = ?
          AND u.company_id = ?
          AND u.role = 'company_recruiter'
          AND u.status = 'Active'
          AND c.status = 'Active'
        LIMIT 1
    ");

    $stmt->execute([
        $userId,
        $jobId,
        $companyId,
        $companyId
    ]);

    $job = $stmt->fetch();

    if (!$job) {
        response(false, "Job not found or you do not have permission to view it.", null, 404);
    }

    response(true, "Job details retrieved successfully.", [
        "job" => $job
    ]);

} catch (PDOException $e) {
    response(false, "Unable to retrieve job details.", null, 500);
}
