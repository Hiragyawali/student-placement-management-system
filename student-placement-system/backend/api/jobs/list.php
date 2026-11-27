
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

try {
    $db = getDatabase();

    $userId = (int) $_SESSION["user_id"];
    $companyId = (int) $_SESSION["company_id"];

    $search = trim($_GET["search"] ?? "");
    $status = trim($_GET["status"] ?? "");

    $page = max(1, (int) ($_GET["page"] ?? 1));
    $limit = min(100, max(1, (int) ($_GET["limit"] ?? 10)));
    $offset = ($page - 1) * $limit;

    // Verify recruiter and company are active.
    $check = $db->prepare("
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

    $check->execute([$userId, $companyId]);

    if (!$check->fetch()) {
        response(false, "Your recruiter account or company is inactive.", null, 403);
    }

    $where = "j.company_id = :company_id";
    $params = [":company_id" => $companyId];

    if ($search !== "") {
        $where .= " AND (
            j.title LIKE :title
            OR j.location LIKE :location
        )";

        $term = "%{$search}%";
        $params[":title"] = $term;
        $params[":location"] = $term;
    }

    $allowedStatuses = ["Published", "Closed", "Draft"];

    if ($status !== "" && in_array($status, $allowedStatuses, true)) {
        $where .= " AND j.status = :status";
        $params[":status"] = $status;
    }

    // Total matching jobs.
    $count = $db->prepare("
        SELECT COUNT(*)
        FROM jobs j
        WHERE $where
    ");

    $count->execute($params);
    $total = (int) $count->fetchColumn();

    // Fetch jobs belonging only to this recruiter's company.
    $stmt = $db->prepare("
        SELECT
            j.id,
            j.title,
            j.employment_type,
            j.work_mode,
            j.location,
            j.salary_min,
            j.salary_max,
            j.salary_currency,
            j.vacancies,
            j.application_deadline,
            j.status,
            j.published_at,
            j.created_at,
            j.updated_at
        FROM jobs j
        WHERE $where
        ORDER BY j.id DESC
        LIMIT :limit OFFSET :offset
    ");

    foreach ($params as $key => $value) {
        $stmt->bindValue($key, $value);
    }

    $stmt->bindValue(":limit", $limit, PDO::PARAM_INT);
    $stmt->bindValue(":offset", $offset, PDO::PARAM_INT);

    $stmt->execute();

    response(true, "Jobs retrieved successfully.", [
        "jobs" => $stmt->fetchAll(),
        "pagination" => [
            "total" => $total,
            "page" => $page,
            "limit" => $limit,
            "total_pages" => (int) ceil($total / $limit)
        ]
    ]);

} catch (PDOException $e) {
    response(false, "Unable to retrieve jobs.", null, 500);
}
