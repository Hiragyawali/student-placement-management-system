<?php
require_once __DIR__ . "/../../helpers/api.php";
require_once __DIR__ . "/../../helpers/session.php";

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "college_admin" ||
    empty($_SESSION["college_id"])
) {
    response(false, "Unauthorized. College Admin access required.", null, 401);
}

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    response(false, "Method not allowed.", null, 405);
}

try {
    $db = getDatabase();
    $collegeId = (int) $_SESSION["college_id"];

    $search = trim($_GET["search"] ?? "");
    $page = max(1, (int) ($_GET["page"] ?? 1));
    $limit = min(max(1, (int) ($_GET["limit"] ?? 10)), 100);
    $offset = ($page - 1) * $limit;

    $where = "college_id = :college_id AND role = 'placement_officer'";
    $params = [":college_id" => $collegeId];

    if ($search !== "") {
        $where .= " AND (name LIKE :name OR email LIKE :email)";
        $params[":name"] = "%$search%";
        $params[":email"] = "%$search%";
    }

    $count = $db->prepare("SELECT COUNT(*) FROM users WHERE $where");
    $count->execute($params);
    $total = (int) $count->fetchColumn();

    $stmt = $db->prepare("
        SELECT id, name, email, status, last_login, created_at
        FROM users
        WHERE $where
        ORDER BY id DESC
        LIMIT :limit OFFSET :offset
    ");

    foreach ($params as $key => $value) {
        $stmt->bindValue($key, $value);
    }
    $stmt->bindValue(":limit", $limit, PDO::PARAM_INT);
    $stmt->bindValue(":offset", $offset, PDO::PARAM_INT);
    $stmt->execute();

    response(true, "Placement Officers retrieved successfully.", [
        "officers" => $stmt->fetchAll(),
        "pagination" => [
            "total" => $total,
            "page" => $page,
            "limit" => $limit,
            "total_pages" => (int) ceil($total / $limit)
        ]
    ]);
} catch (PDOException $e) {
    response(false, "Unable to retrieve Placement Officers.", null, 500);
}
