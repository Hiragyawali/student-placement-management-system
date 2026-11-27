
<?php

require_once __DIR__ . "/../../helpers/api.php";
require_once __DIR__ . "/../../helpers/session.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    response(false, "Method not allowed.", null, 405);
}

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "company_recruiter" ||
    empty($_SESSION["company_id"])
) {
    response(false, "Unauthorized. Company Recruiter access required.", null, 401);
}

$input = getJsonInput();

$title = trim($input["title"] ?? "");
$description = trim($input["description"] ?? "");
$employmentType = $input["employment_type"] ?? "Full-time";
$workMode = $input["work_mode"] ?? "On-site";
$location = trim($input["location"] ?? "");
$qualification = trim($input["qualification"] ?? "");
$requiredSkills = trim($input["required_skills"] ?? "");
$deadline = trim($input["application_deadline"] ?? "");

$salaryMin = $input["salary_min"] ?? null;
$salaryMax = $input["salary_max"] ?? null;
$salaryCurrency = strtoupper(trim($input["salary_currency"] ?? "NPR"));
$vacancies = filter_var($input["vacancies"] ?? 1, FILTER_VALIDATE_INT);

// Experience requirements
$experienceType = $input["experience_type"] ?? "none";

$experienceMin = $input["experience_min_years"] ?? null;
$experienceMax = $input["experience_max_years"] ?? null;

$experienceMin = ($experienceMin === "" || $experienceMin === null)
    ? null
    : $experienceMin;

$experienceMax = ($experienceMax === "" || $experienceMax === null)
    ? null
    : $experienceMax;

$allowedExperienceTypes = [
    "none",
    "fresher",
    "range",
    "minimum"
];

$allowedEmploymentTypes = [
    "Full-time",
    "Part-time",
    "Internship",
    "Contract"
];

$allowedWorkModes = [
    "On-site",
    "Remote",
    "Hybrid"
];

// Validate job details
if ($title === "" || strlen($title) > 180) {
    response(false, "Please enter a valid job title.", null, 422);
}

if ($description === "") {
    response(false, "Job description is required.", null, 422);
}

if (!in_array($employmentType, $allowedEmploymentTypes, true)) {
    response(false, "Invalid employment type.", null, 422);
}

if (!in_array($workMode, $allowedWorkModes, true)) {
    response(false, "Invalid work mode.", null, 422);
}

if ($vacancies === false || $vacancies < 1) {
    response(false, "Vacancies must be at least 1.", null, 422);
}

$dateObject = DateTime::createFromFormat("!Y-m-d", $deadline);

if (
    $deadline === "" ||
    !$dateObject ||
    $dateObject->format("Y-m-d") !== $deadline
) {
    response(false, "Please provide a valid application deadline.", null, 422);
}

if ($deadline < date("Y-m-d")) {
    response(false, "Application deadline cannot be in the past.", null, 422);
}

// Validate experience type
if (!in_array($experienceType, $allowedExperienceTypes, true)) {
    response(false, "Invalid experience requirement type.", null, 422);
}

// Validate salary
foreach (
    ["salary_min" => $salaryMin, "salary_max" => $salaryMax] as $field => $value
) {
    if ($value !== null && (!is_numeric($value) || (float) $value < 0)) {
        response(false, "Invalid " . str_replace("_", " ", $field) . ".", null, 422);
    }
}

if (
    $salaryMin !== null &&
    $salaryMax !== null &&
    (float) $salaryMax < (float) $salaryMin
) {
    response(false, "Maximum salary cannot be less than minimum salary.", null, 422);
}

if (!preg_match('/^[A-Z]{3,10}$/', $salaryCurrency)) {
    response(false, "Invalid salary currency.", null, 422);
}

// Validate experience numbers
foreach (
    [
        "minimum experience" => $experienceMin,
        "maximum experience" => $experienceMax
    ] as $field => $value
) {
    if (
        $value !== null &&
        (
            !is_numeric($value) ||
            (float) $value < 0 ||
            (float) $value > 999.9 ||
            !preg_match('/^\d{1,3}(\.\d)?$/', (string) $value)
        )
    ) {
        response(false, "Invalid " . $field . ".", null, 422);
    }
}

// Experience type validation
switch ($experienceType) {

    case "none":
    case "fresher":
        $experienceMin = null;
        $experienceMax = null;
        break;

    case "range":

        if ($experienceMin === null || $experienceMax === null) {
            response(false, "Please provide both minimum and maximum experience.", null, 422);
        }

        if ((float) $experienceMax < (float) $experienceMin) {
            response(false, "Maximum experience cannot be less than minimum experience.", null, 422);
        }

        break;

    case "minimum":

        if ($experienceMin === null) {
            response(false, "Please provide minimum required experience.", null, 422);
        }

        $experienceMax = null;
        break;
}

try {

    $db = getDatabase();

    $userId = (int) $_SESSION["user_id"];
    $companyId = (int) $_SESSION["company_id"];

    // Verify recruiter and company are active.
    $check = $db->prepare("
        SELECT
            u.id,
            u.company_id,
            c.name AS company_name
        FROM users u
        INNER JOIN companies c ON c.id = u.company_id
        WHERE u.id = ?
          AND u.role = 'company_recruiter'
          AND u.status = 'Active'
          AND c.id = ?
          AND c.status = 'Active'
        LIMIT 1
    ");

    $check->execute([$userId, $companyId]);
    $recruiter = $check->fetch();

    if (!$recruiter) {
        response(false, "Your recruiter account or company is inactive.", null, 403);
    }

    // Publish job
    $stmt = $db->prepare("
        INSERT INTO jobs (
            company_id,
            created_by,
            title,
            description,
            employment_type,
            work_mode,
            location,
            salary_min,
            salary_max,
            salary_currency,
            qualification,
            required_skills,
            experience_type,
            experience_min_years,
            experience_max_years,
            vacancies,
            application_deadline,
            status,
            published_at
        ) VALUES (
            ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
            'Published',
            CURRENT_TIMESTAMP
        )
    ");

    $stmt->execute([
        $companyId,
        $userId,
        $title,
        $description,
        $employmentType,
        $workMode,
        $location !== "" ? $location : null,
        $salaryMin !== null ? $salaryMin : null,
        $salaryMax !== null ? $salaryMax : null,
        $salaryCurrency,
        $qualification !== "" ? $qualification : null,
        $requiredSkills !== "" ? $requiredSkills : null,
        $experienceType,
        $experienceMin,
        $experienceMax,
        $vacancies,
        $deadline
    ]);

    response(true, "Job published successfully.", [
        "id" => (int) $db->lastInsertId(),
        "company_id" => $companyId,
        "company_name" => $recruiter["company_name"],
        "created_by" => $userId,
        "title" => $title,
        "experience_type" => $experienceType,
        "experience_min_years" => $experienceMin,
        "experience_max_years" => $experienceMax,
        "status" => "Published",
        "published_at" => date("Y-m-d H:i:s")
    ], 201);

} catch (PDOException $e) {

    error_log("Job creation error: " . $e->getMessage());

    response(false, "Unable to publish job. Please try again.", null, 500);
}
