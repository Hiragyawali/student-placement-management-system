<?php

require_once __DIR__ . "/../../helpers/api.php";
require_once __DIR__ . "/../../helpers/session.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    response(false, "Method not allowed.", null, 405);
}

if (
    !isset($_SESSION["user_id"]) ||
    $_SESSION["role"] !== "college_admin" ||
    empty($_SESSION["college_id"])
) {
    response(false, "Unauthorized access.", null, 401);
}

$db = getDatabase();
$collegeId = (int) $_SESSION["college_id"];

$search = trim($_GET["search"] ?? "");
$page = max(1, (int) ($_GET["page"] ?? 1));
$limit = min(100, max(1, (int) ($_GET["limit"] ?? 10)));
$offset = ($page - 1) * $limit;

$where = "college_id = :college_id";
$params = [":college_id" => $collegeId];

if ($search !== "") {
    $where .= " AND (
        name LIKE :search_name
        OR industry LIKE :search_industry
        OR email LIKE :search_email
    )";

    $term = "%{$search}%";
    $params[":search_name"] = $term;
    $params[":search_industry"] = $term;
    $params[":search_email"] = $term;
}

$count = $db->prepare(
    "SELECT COUNT(*) FROM companies WHERE $where"
);
$count->execute($params);
$total = (int) $count->fetchColumn();

$stmt = $db->prepare(
    "SELECT id, name, industry, website, email, phone,
            city, country, status, created_at
     FROM companies
     WHERE $where
     ORDER BY id DESC
     LIMIT :limit OFFSET :offset"
);

foreach ($params as $key => $value) {
    $stmt->bindValue($key, $value);
}

$stmt->bindValue(":limit", $limit, PDO::PARAM_INT);
$stmt->bindValue(":offset", $offset, PDO::PARAM_INT);
$stmt->execute();

response(true, "Companies fetched successfully.", [
    "companies" => $stmt->fetchAll(),
    "pagination" => [
        "total" => $total,
        "page" => $page,
        "limit" => $limit,
        "total_pages" => (int) ceil($total / $limit)
    ]
]);
