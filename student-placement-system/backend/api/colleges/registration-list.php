
<?php

require_once __DIR__ . "/../../helpers/api.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    response(false, "Method not allowed.", null, 405);
}

try {
    $db = getDatabase();

    $query = $db->prepare("
        SELECT id, name
        FROM colleges
        WHERE status = 'Active'
        ORDER BY name ASC
    ");

    $query->execute();

    $colleges = $query->fetchAll();

    response(true, "Colleges retrieved successfully.", [
        "colleges" => $colleges
    ]);

} catch (PDOException $e) {
    response(false, "Unable to retrieve colleges.", null, 500);
}
