
<?php

require_once __DIR__ . "/../../helpers/api.php";
require_once __DIR__ . "/../../helpers/session.php";

if ($_SERVER["REQUEST_METHOD"] !== "PUT") {
    response(false, "Method not allowed.", null, 405);
}

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "company_recruiter" ||
    empty($_SESSION["company_id"])
) {
    response(false, "Unauthorized access.", null, 401);
}

$input = getJsonInput();

$jobId = (int) ($input["id"] ?? 0);
$companyId = (int) $_SESSION["company_id"];
$userId = (int) $_SESSION["user_id"];

$title = trim($input["title"] ?? "");
$description = trim($input["description"] ?? "");
$employmentType = $input["employment_type"] ?? "Full-time";
$workMode = $input["work_mode"] ?? "On-site";
$location = trim($input["location"] ?? "");
$salaryMin = $input["salary_min"] ?? null;
$salaryMax = $input["salary_max"] ?? null;
$salaryCurrency = strtoupper(trim($input["salary_currency"] ?? "NPR"));
$qualification = trim($input["qualification"] ?? "");
$requiredSkills = trim($input["required_skills"] ?? "");
$vacancies = (int) ($input["vacancies"] ?? 1);
$deadline = $input["application_deadline"] ?? "";
$status = $input["status"] ?? "Published";

if ($jobId <= 0) {
    response(false, "Invalid job ID.", null, 422);
}

if ($title === "" || strlen($title) > 180) {
    response(false, "Please enter a valid job title.", null, 422);
}

if ($description === "") {
    response(false, "Job description is required.", null, 422);
}

$employmentTypes = ["Full-time", "Part-time", "Internship", "Contract"];
$workModes = ["On-site", "Remote", "Hybrid"];
$statuses = ["Published", "Closed", "Draft"];

if (!in_array($employmentType, $employmentTypes, true)) {
    response(false, "Invalid employment type.", null, 422);
}

if (!in_array($workMode, $workModes, true)) {
    response(false, "Invalid work mode.", null, 422);
}

if (!in_array($status, $statuses, true)) {
    response(false, "Invalid job status.", null, 422);
}

if ($vacancies < 1) {
    response(false, "Vacancies must be at least 1.", null, 422);
}

$date = DateTime::createFromFormat("!Y-m-d", $deadline);

if (!$date || $date->format("Y-m-d") !== $deadline) {
    response(false, "Please enter a valid application deadline.", null, 422);
}

if (
    ($salaryMin !== null && $salaryMin !== "" && !is_numeric($salaryMin)) ||
    ($salaryMax !== null && $salaryMax !== "" && !is_numeric($salaryMax))
) {
    response(false, "Salary must be a valid number.", null, 422);
}

$salaryMin = ($salaryMin === "" || $salaryMin === null) ? null : $salaryMin;
$salaryMax = ($salaryMax === "" || $salaryMax === null) ? null : $salaryMax;

if (
    ($salaryMin !== null && $salaryMin < 0) ||
    ($salaryMax !== null && $salaryMax < 0)
) {
    response(false, "Salary cannot be negative.", null, 422);
}

if (
    $salaryMin !== null &&
    $salaryMax !== null &&
    $salaryMax < $salaryMin
) {
    response(false, "Maximum salary cannot be less than minimum salary.", null, 422);
}

if (!preg_match("/^[A-Z]{3,10}$/", $salaryCurrency)) {
    response(false, "Invalid salary currency.", null, 422);
}

try {
    $db = getDatabase();

    // Verify recruiter and company are active.
    $accountQuery = $db->prepare("
        SELECT u.id
        FROM users u
        INNER JOIN companies c ON c.id = u.company_id
        WHERE u.id = ?
          AND u.company_id = ?
          AND u.role = 'company_recruiter'
          AND u.status = 'Active'
          AND c.status = 'Active'
        LIMIT 1
    ");

    $accountQuery->execute([$userId, $companyId]);

    if (!$accountQuery->fetch()) {
        response(false, "Your recruiter account or company is inactive.", null, 403);
    }

    // Ensure this job belongs to the logged-in recruiter's company.
    $jobQuery = $db->prepare("
        SELECT id
        FROM jobs
        WHERE id = ? AND company_id = ?
        LIMIT 1
    ");

    $jobQuery->execute([$jobId, $companyId]);

    if (!$jobQuery->fetch()) {
        response(false, "Job not found or you do not have permission to edit it.", null, 404);
    }

    $updateQuery = $db->prepare("
        UPDATE jobs SET
            title = ?,
            description = ?,
            employment_type = ?,
            work_mode = ?,
            location = ?,
            salary_min = ?,
            salary_max = ?,
            salary_currency = ?,
            qualification = ?,
            required_skills = ?,
            vacancies = ?,
            application_deadline = ?,
            status = ?
        WHERE id = ? AND company_id = ?
    ");

    $updateQuery->execute([
        $title,
        $description,
        $employmentType,
        $workMode,
        $location !== "" ? $location : null,
        $salaryMin,
        $salaryMax,
        $salaryCurrency,
        $qualification !== "" ? $qualification : null,
        $requiredSkills !== "" ? $requiredSkills : null,
        $vacancies,
        $deadline,
        $status,
        $jobId,
        $companyId
    ]);

    response(true, "Job updated successfully.", [
        "job_id" => $jobId
    ]);

} catch (PDOException $e) {
    response(false, "Unable to update job. Please try again.", null, 500);
}
