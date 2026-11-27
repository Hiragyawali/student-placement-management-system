
<?php

require_once __DIR__ . "/../../helpers/api.php";
require_once __DIR__ . "/../../helpers/session.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    response(false, "Method not allowed.", null, 405);
}

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "college_admin" ||
    empty($_SESSION["college_id"])
) {
    response(false, "Unauthorized. College Admin access required.", null, 401);
}

try {
    $db = getDatabase();

    $collegeId = (int) $_SESSION["college_id"];

    $search = trim($_GET["search"] ?? "");
    $page = max(1, (int) ($_GET["page"] ?? 1));
    $limit = min(max(1, (int) ($_GET["limit"] ?? 10)), 100);
    $offset = ($page - 1) * $limit;

    $where = "
        u.role = 'company_recruiter'
        AND (
            c.college_id = :college_id
            OR EXISTS (
                SELECT 1
                FROM company_colleges cc
                WHERE cc.company_id = c.id
                  AND cc.college_id = :linked_college_id
                  AND cc.status = 'Active'
            )
        )
    ";

    $params = [
        ":college_id" => $collegeId,
        ":linked_college_id" => $collegeId
    ];

    if ($search !== "") {
        $where .= "
            AND (
                u.name LIKE :name
                OR u.email LIKE :email
                OR c.name LIKE :company_name
            )
        ";

        $term = "%{$search}%";

        $params[":name"] = $term;
        $params[":email"] = $term;
        $params[":company_name"] = $term;
    }

    $count = $db->prepare("
        SELECT COUNT(*)
        FROM users u
        INNER JOIN companies c ON c.id = u.company_id
        WHERE $where
    ");
    $count->execute($params);

    $total = (int) $count->fetchColumn();

    $stmt = $db->prepare("
        SELECT
            u.id,
            u.name,
            u.email,
            u.status,
            u.last_login,
            u.created_at,
            c.id AS company_id,
            c.name AS company_name
        FROM users u
        INNER JOIN companies c ON c.id = u.company_id
        WHERE $where
        ORDER BY u.id DESC
        LIMIT :limit OFFSET :offset
    ");

    foreach ($params as $key => $value) {
        $stmt->bindValue($key, $value);
    }

    $stmt->bindValue(":limit", $limit, PDO::PARAM_INT);
    $stmt->bindValue(":offset", $offset, PDO::PARAM_INT);

    $stmt->execute();

    response(true, "Company Recruiters retrieved successfully.", [
        "recruiters" => $stmt->fetchAll(),
        "pagination" => [
            "total" => $total,
            "page" => $page,
            "limit" => $limit,
            "total_pages" => (int) ceil($total / $limit)
        ]
    ]);

} catch (PDOException $e) {
    response(false, "Unable to retrieve Company Recruiters.", null, 500);
}
