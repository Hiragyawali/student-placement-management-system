<?php

require_once __DIR__ . "/../../helpers/api.php";
require_once __DIR__ . "/../../helpers/session.php";

// Only College Admins can access this endpoint.
if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "college_admin" ||
    empty($_SESSION["college_id"])
) {
    response(false, "Unauthorized. College Admin access required.", null, 401);
}

// GET request only.
if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    response(false, "Method not allowed.", null, 405);
}

try {
    $db = getDatabase();

    $collegeId = (int) $_SESSION["college_id"];
    $userId = (int) $_SESSION["user_id"];

    $stmt = $db->prepare("
        SELECT
            c.id AS college_id,
            c.name AS college_name,
            c.code AS college_code,
            c.email AS college_email,
            c.phone AS college_phone,
            c.website AS college_website,
            c.address,
            c.city,
            c.state,
            c.country,
            c.status AS college_status,

            u.name AS admin_name,
            u.email AS admin_email,

            (
                SELECT COUNT(*)
                FROM users
                WHERE college_id = c.id
                AND role = 'student'
            ) AS total_students,

            (
                SELECT COUNT(*)
                FROM users
                WHERE college_id = c.id
                AND role = 'placement_officer'
            ) AS total_placement_officers

        FROM colleges c

        INNER JOIN users u
            ON u.college_id = c.id

        WHERE c.id = :college_id
        AND u.id = :user_id
        AND u.role = 'college_admin'
        AND u.status = 'Active'

        LIMIT 1
    ");

    $stmt->execute([
        ":college_id" => $collegeId,
        ":user_id" => $userId
    ]);

    $dashboard = $stmt->fetch();

    if (!$dashboard) {
        response(false, "College information not found or account inactive.", null, 404);
    }

    response(
        true,
        "College Admin dashboard retrieved successfully.",
        $dashboard
    );

} catch (PDOException $e) {
    response(false, "Unable to retrieve dashboard information.", null, 500);
}
