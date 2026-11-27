<?php

require_once __DIR__ . "/../../helpers/api.php";
require_once __DIR__ . "/../../helpers/session.php";

// Only Super Admin can access this API.
if (
    !isset($_SESSION["user_id"]) ||
        ($_SESSION["role"] ?? "") !== "super_admin"
        ) {
            response(false, "Unauthorized. Super Admin access required.", null, 401);
            }

            if ($_SERVER["REQUEST_METHOD"] !== "GET") {
                response(false, "Method not allowed.", null, 405);
                }

                $id = filter_input(INPUT_GET, "id", FILTER_VALIDATE_INT);

                if (!$id || $id < 1) {
                    response(false, "Valid College Admin ID is required.", null, 400);
                    }

                    try {
                        $db = getDatabase();

                            $stmt = $db->prepare("
                                    SELECT
                                                u.id,
                                                            u.name,
                                                                        u.email,
                                                                                    u.college_id,
                                                                                                c.name AS college_name,
                                                                                                            c.code AS college_code,
                                                                                                                        u.status,
                                                                                                                                    u.email_verified_at,
                                                                                                                                                u.last_login,
                                                                                                                                                            u.created_at,
                                                                                                                                                                        u.updated_at
                                                                                                                                                                                FROM users u
                                                                                                                                                                                        LEFT JOIN colleges c ON c.id = u.college_id
                                                                                                                                                                                                WHERE u.id = :id
                                                                                                                                                                                                          AND u.role = 'college_admin'
                                                                                                                                                                                                                  LIMIT 1
                                                                                                                                                                                                                      ");

                                                                                                                                                                                                                          $stmt->execute(["id" => $id]);

                                                                                                                                                                                                                              $admin = $stmt->fetch();

                                                                                                                                                                                                                                  if (!$admin) {
                                                                                                                                                                                                                                          response(false, "College Admin not found.", null, 404);
                                                                                                                                                                                                                                              }

                                                                                                                                                                                                                                                  response(
                                                                                                                                                                                                                                                          true,
                                                                                                                                                                                                                                                                  "College Admin details retrieved successfully.",
                                                                                                                                                                                                                                                                          $admin
                                                                                                                                                                                                                                                                              );

                                                                                                                                                                                                                                                                              } catch (PDOException $e) {
                                                                                                                                                                                                                                                                                  response(false, "Unable to retrieve College Admin details.", null, 500);
                                                                                                                                                                                                                                                                                  }
