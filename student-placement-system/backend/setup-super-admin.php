<?php

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("Access denied.");
}

require_once __DIR__ . "/config/database.php";

function ask($label)
{
    echo $label;
    return trim(fgets(STDIN));
}

function askPassword($label)
{
    echo $label;

    shell_exec("stty -echo");
    try {
        $password = trim(fgets(STDIN));
    } finally {
        shell_exec("stty echo");
    }

    echo PHP_EOL;
    return $password;
}

try {
    $db = (new Database())->connect();

    $check = $db->query(
        "SELECT COUNT(*) FROM users WHERE role = 'super_admin'"
    );

    if ((int) $check->fetchColumn() > 0) {
        exit("A Super Admin account already exists. Setup stopped.\n");
    }

    $name = ask("Enter Super Admin name: ");
    $email = strtolower(ask("Enter Super Admin email: "));

    if ($name === "" || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        exit("Invalid name or email.\n");
    }

    $password = askPassword("Enter password (minimum 12 characters): ");
    $confirm = askPassword("Confirm password: ");

    if (strlen($password) < 12) {
        exit("Password must contain at least 12 characters.\n");
    }

    if ($password !== $confirm) {
        exit("Passwords do not match.\n");
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);

    $stmt = $db->prepare("
        INSERT INTO users (name, email, password, role, status, email_verified_at)
        VALUES (?, ?, ?, 'super_admin', 'Active', NOW())
    ");

    $stmt->execute([$name, $email, $hash]);

    echo "\nSuper Admin account created successfully!\n";
    echo "Account ID: " . $db->lastInsertId() . "\n";
    echo "Email: " . $email . "\n";

} catch (PDOException $e) {
    echo "\nDatabase error: " . $e->getMessage() . "\n";
    exit(1);
}
