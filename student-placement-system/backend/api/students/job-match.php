
<?php

require_once __DIR__ . "/../../helpers/api.php";
require_once __DIR__ . "/../../helpers/session.php";
require_once __DIR__ . "/../../helpers/cv-matcher.php";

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

$jobId = filter_input(INPUT_GET, "job_id", FILTER_VALIDATE_INT);

if (!$jobId || $jobId <= 0) {
    response(false, "A valid job ID is required.", null, 422);
}

try {
    $db = getDatabase();

    // Get the logged-in student's CV.
    $studentQuery = $db->prepare("
        SELECT
            id,
            cv_extracted_text,
            cv_original_name
        FROM students
        WHERE user_id = :user_id
          AND college_id = :college_id
        LIMIT 1
    ");

    $studentQuery->execute([
        ":user_id" => (int) $_SESSION["user_id"],
        ":college_id" => (int) $_SESSION["college_id"]
    ]);

    $student = $studentQuery->fetch(PDO::FETCH_ASSOC);

    if (!$student) {
        response(false, "Student record not found.", null, 404);
    }

    if (empty($student["cv_extracted_text"])) {
        response(
            false,
            "Please upload your CV before checking job compatibility.",
            null,
            422
        );
    }

    // Get the job and its compatibility requirements.
    $jobQuery = $db->prepare("
        SELECT
            j.id,
            j.company_id,
            j.title,
            j.qualification,
            j.required_skills,
            j.experience_type,
            j.experience_min_years,
            j.experience_max_years
        FROM jobs j
        INNER JOIN companies c
            ON c.id = j.company_id
        INNER JOIN company_colleges cc
            ON cc.company_id = j.company_id
        WHERE j.id = :job_id
          AND j.status = 'Published'
          AND c.status = 'Active'
          AND cc.college_id = :college_id
        LIMIT 1
    ");

    $jobQuery->execute([
        ":job_id" => $jobId,
        ":college_id" => (int) $_SESSION["college_id"]
    ]);

    $job = $jobQuery->fetch(PDO::FETCH_ASSOC);

    if (!$job) {
        response(
            false,
            "Job not found or not available for your college.",
            null,
            404
        );
    }

    // Calculate skills, qualification and experience compatibility.
    $matchResult = matchCVWithJob(
        $student["cv_extracted_text"],
        $job
    );

    response(true, "CV compatibility checked successfully.", [
        "job_id" => (int) $job["id"],
        "job_title" => $job["title"],
        "cv_name" => $student["cv_original_name"],
        "match" => $matchResult
    ]);

} catch (Throwable $e) {
    error_log("Job CV matching error: " . $e->getMessage());

    response(
        false,
        "Unable to check CV compatibility.",
        null,
        500
    );
}
