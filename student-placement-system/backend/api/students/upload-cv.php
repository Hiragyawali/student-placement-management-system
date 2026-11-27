
<?php

require_once __DIR__ . "/../../helpers/api.php";
require_once __DIR__ . "/../../helpers/session.php";
require_once __DIR__ . "/../../helpers/cv-extractor.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    response(false, "Method not allowed.", null, 405);
}

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "student" ||
    empty($_SESSION["college_id"])
) {
    response(false, "Please log in with a student account.", null, 401);
}

if (!isset($_FILES["cv"]) || $_FILES["cv"]["error"] !== UPLOAD_ERR_OK) {
    response(false, "Please select a valid PDF CV.", null, 422);
}

$file = $_FILES["cv"];
$maxSize = 5 * 1024 * 1024;

if ($file["size"] <= 0 || $file["size"] > $maxSize) {
    response(false, "CV must be smaller than 5 MB.", null, 422);
}

if (!is_uploaded_file($file["tmp_name"])) {
    response(false, "Invalid file upload.", null, 422);
}

// Validate actual file type.
$finfo = new finfo(FILEINFO_MIME_TYPE);
$mimeType = $finfo->file($file["tmp_name"]);

if ($mimeType !== "application/pdf") {
    response(false, "Only PDF files are allowed.", null, 422);
}

// Validate PDF signature.
$handle = fopen($file["tmp_name"], "rb");
$signature = $handle ? fread($handle, 5) : "";

if ($handle) {
    fclose($handle);
}

if ($signature !== "%PDF-") {
    response(false, "Invalid PDF document.", null, 422);
}

$extension = strtolower(pathinfo($file["name"], PATHINFO_EXTENSION));

if ($extension !== "pdf") {
    response(false, "CV filename must have a PDF extension.", null, 422);
}

$userId = (int) $_SESSION["user_id"];
$collegeId = (int) $_SESSION["college_id"];

$storageDirectory = "/opt/lampp/var/student-placement-cvs";

if (!is_dir($storageDirectory) || !is_writable($storageDirectory)) {
    response(false, "CV storage is not available.", null, 500);
}

$storedFilename = bin2hex(random_bytes(24)) . ".pdf";
$destination = $storageDirectory . "/" . $storedFilename;

try {
    $db = getDatabase();

    $studentQuery = $db->prepare("
        SELECT id, cv_file_path
        FROM students
        WHERE user_id = :user_id
          AND college_id = :college_id
        LIMIT 1
    ");

    $studentQuery->execute([
        ":user_id" => $userId,
        ":college_id" => $collegeId
    ]);

    $student = $studentQuery->fetch(PDO::FETCH_ASSOC);

    if (!$student) {
        response(false, "Student record not found.", null, 404);
    }

    // Move uploaded CV into private storage.
    if (!move_uploaded_file($file["tmp_name"], $destination)) {
        response(false, "Unable to save your CV.", null, 500);
    }

    try {
        // Extract PDF text.
        $extractedText = extractCVText($destination);

        // Save CV details and extracted text.
        $updateQuery = $db->prepare("
            UPDATE students
            SET cv_file_path = :file_path,
                cv_original_name = :original_name,
                cv_file_size = :file_size,
                cv_uploaded_at = NOW(),
                cv_extracted_text = :extracted_text
            WHERE id = :student_id
              AND user_id = :user_id
              AND college_id = :college_id
        ");

        $updateQuery->execute([
            ":file_path" => $storedFilename,
            ":original_name" => basename($file["name"]),
            ":file_size" => $file["size"],
            ":extracted_text" => $extractedText,
            ":student_id" => $student["id"],
            ":user_id" => $userId,
            ":college_id" => $collegeId
        ]);

        // Delete previous CV after successful update.
        if (!empty($student["cv_file_path"])) {
            $oldFile = $storageDirectory . "/" .
                basename($student["cv_file_path"]);

            if (is_file($oldFile)) {
                unlink($oldFile);
            }
        }

    } catch (Throwable $e) {
        if (is_file($destination)) {
            unlink($destination);
        }

        throw $e;
    }

    response(true, "Your CV was uploaded and processed successfully.", [
        "file_name" => basename($file["name"]),
        "file_size" => $file["size"],
        "uploaded_at" => date("Y-m-d H:i:s"),
        "text_extracted" => true
    ]);

} catch (Throwable $e) {
    error_log("CV upload error: " . $e->getMessage());

    response(
        false,
        "Unable to upload and process your CV. Please try again.",
        null,
        500
    );
}
