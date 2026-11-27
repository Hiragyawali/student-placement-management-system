
<?php

function normalizeCVText($text)
{
    $text = strtolower((string) $text);
    $text = preg_replace('/[^a-z0-9+#.\s-]/', ' ', $text);
    $text = preg_replace('/\s+/', ' ', $text);

    return trim($text);
}

/**
 * Match a complete skill phrase, ignoring letter case.
 */
function cvContainsPhrase($cvText, $phrase)
{
    $normalizedCV = normalizeCVText($cvText);
    $normalizedPhrase = normalizeCVText($phrase);

    if ($normalizedPhrase === "") {
        return false;
    }

    $pattern = '/(?<![a-z0-9])'
        . preg_quote($normalizedPhrase, '/')
        . '(?![a-z0-9])/i';

    return preg_match($pattern, $normalizedCV) === 1;
}

/**
 * Identify the highest education level explicitly mentioned.
 */
function detectCVDegreeLevel($text)
{
    $text = strtolower((string) $text);

    $levels = [
        "phd" => [
            '/\b(ph\.?d|doctorate|doctoral)\b/i'
        ],
        "masters" => [
            '/\b(master|master\'s|masters|m\.?tech|m\.?e|m\.?sc|m\.?b\.?a|mba)\b/i'
        ],
        "bachelors" => [
            '/\b(bachelor|bachelor\'s|bachelors|b\.?tech|b\.?e|b\.?sc|b\.?ca|b\.?ba|b\.?com|b\.?s)\b/i'
        ],
        "diploma" => [
            '/\b(diploma|polytechnic)\b/i'
        ],
        "associate" => [
            '/\b(associate degree|associate\'s degree)\b/i'
        ],
        "high_school" => [
            '/\b(high school|higher secondary|senior secondary|intermediate|class 12|grade 12|plus two|10\+2)\b/i'
        ]
    ];

    foreach ($levels as $level => $patterns) {
        foreach ($patterns as $pattern) {
            if (preg_match($pattern, $text)) {
                return $level;
            }
        }
    }

    return null;
}

function getCVDegreeRank($level)
{
    $ranks = [
        "high_school" => 1,
        "associate" => 2,
        "diploma" => 2,
        "bachelors" => 3,
        "masters" => 4,
        "phd" => 5
    ];

    return $ranks[$level] ?? 0;
}

/**
 * Recognized education field names and common abbreviations.
 */
function getEducationFields()
{
    return [
        "computer science" => [
            "computer science",
            "computer science and engineering",
            "cse"
        ],
        "information technology" => [
            "information technology",
            "information tech",
            "bachelor of information technology",
            "bit"
        ],
        "software engineering" => [
            "software engineering"
        ],
        "computer engineering" => [
            "computer engineering"
        ],
        "electronics" => [
            "electronics engineering",
            "electrical and electronics",
            "electronics and communication"
        ],
        "information systems" => [
            "information systems",
            "management information systems"
        ],
        "business administration" => [
            "business administration",
            "business management",
            "bba",
            "mba"
        ],
        "accounting" => [
            "accounting",
            "accountancy"
        ],
        "finance" => [
            "finance",
            "financial management"
        ],
        "civil engineering" => [
            "civil engineering"
        ],
        "mechanical engineering" => [
            "mechanical engineering"
        ]
    ];
}

/**
 * Check qualification requirements against the CV.
 */
function matchCVQualification($cvText, $job)
{
    $requirement = trim((string) ($job["qualification"] ?? ""));

    if (
        $requirement === "" ||
        preg_match('/^(none|not required|any|no requirement)$/i', $requirement)
    ) {
        return [
            "status" => "not_required",
            "score" => 100,
            "requirement" => $requirement,
            "detected_degree" => null,
            "matched_fields" => [],
            "missing_fields" => [],
            "message" => "No specific qualification requirement."
        ];
    }

    $candidateDegree = detectCVDegreeLevel($cvText);
    $requiredDegree = detectCVDegreeLevel($requirement);

    $degreeScore = null;
    $degreeMatched = null;

    if ($requiredDegree !== null) {
        if ($candidateDegree === null) {
            return [
                "status" => "not_verifiable",
                "score" => null,
                "requirement" => $requirement,
                "detected_degree" => null,
                "matched_fields" => [],
                "missing_fields" => [],
                "message" => "Education details could not be identified in the CV."
            ];
        }

        $degreeMatched = getCVDegreeRank($candidateDegree)
            >= getCVDegreeRank($requiredDegree);

        $degreeScore = $degreeMatched ? 60 : 0;
    }

    $fields = getEducationFields();
    $requiredFields = [];
    $matchedFields = [];

    foreach ($fields as $field => $aliases) {
        foreach ($aliases as $alias) {
            if (cvContainsPhrase($requirement, $alias)) {
                $requiredFields[$field] = true;
                break;
            }
        }
    }

    foreach (array_keys($requiredFields) as $field) {
        foreach ($fields[$field] as $alias) {
            if (cvContainsPhrase($cvText, $alias)) {
                $matchedFields[] = $field;
                break;
            }
        }
    }

    $missingFields = array_values(
        array_diff(array_keys($requiredFields), $matchedFields)
    );

    if (count($requiredFields) > 0) {
        if ($candidateDegree === null && $requiredDegree === null && count($matchedFields) === 0) {
            return [
                "status" => "not_verifiable",
                "score" => null,
                "requirement" => $requirement,
                "detected_degree" => null,
                "matched_fields" => [],
                "missing_fields" => array_keys($requiredFields),
                "message" => "Education details could not be identified in the CV."
            ];
        }

        $fieldScore = count($matchedFields) > 0 ? 40 : 0;

        // If no degree level was specified, the field is the only
        // recognized qualification requirement.
        if ($requiredDegree === null) {
            $score = count($matchedFields) > 0 ? 100 : 0;
        } else {
            $score = $degreeScore + $fieldScore;
        }

        $status = $score === 100
            ? "matched"
            : ($score > 0 ? "partial" : "not_matched");

        return [
            "status" => $status,
            "score" => $score,
            "requirement" => $requirement,
            "detected_degree" => $candidateDegree,
            "matched_fields" => $matchedFields,
            "missing_fields" => $missingFields,
            "message" => $status === "matched"
                ? "The CV appears to meet the qualification requirement."
                : "The CV does not fully demonstrate the required qualification."
        ];
    }

    // When the requirement only specifies a degree level.
    if ($requiredDegree !== null) {
        return [
            "status" => $degreeMatched ? "matched" : "not_matched",
            "score" => $degreeScore,
            "requirement" => $requirement,
            "detected_degree" => $candidateDegree,
            "matched_fields" => [],
            "missing_fields" => [],
            "message" => $degreeMatched
                ? "The CV appears to meet the required education level."
                : "The detected education level is below the required level."
        ];
    }

    // An unfamiliar qualification phrase cannot be reliably evaluated
    // automatically.
    return [
        "status" => "not_verifiable",
        "score" => null,
        "requirement" => $requirement,
        "detected_degree" => $candidateDegree,
        "matched_fields" => [],
        "missing_fields" => [],
        "message" => "This qualification requirement needs manual verification."
    ];
}

/**
 * Extract explicitly stated years of experience.
 */
function detectCVExperienceYears($text)
{
    $text = strtolower((string) $text);

    if (
        preg_match('/\b(fresher|no professional experience|no work experience|without work experience)\b/i', $text)
    ) {
        return 0;
    }

    $patterns = [
        '/(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)\s*(?:of\s*)?(?:professional\s*)?(?:work\s*)?experience/i',
        '/experience\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)/i'
    ];

    $foundYears = [];

    foreach ($patterns as $pattern) {
        if (preg_match_all($pattern, $text, $matches)) {
            foreach ($matches[1] as $years) {
                $foundYears[] = (float) $years;
            }
        }
    }

    if (empty($foundYears)) {
        return null;
    }

    // Use the highest explicitly stated experience figure.
    return max($foundYears);
}

/**
 * Match the job's experience requirement against the CV.
 */
function matchCVExperience($cvText, $job)
{
    $type = strtolower(trim((string) ($job["experience_type"] ?? "none")));

    $minimum = (
        isset($job["experience_min_years"]) &&
        $job["experience_min_years"] !== ""
    ) ? (float) $job["experience_min_years"] : null;

    $maximum = (
        isset($job["experience_max_years"]) &&
        $job["experience_max_years"] !== ""
    ) ? (float) $job["experience_max_years"] : null;

    // Support existing jobs that may not have an experience_type value.
    if ($type === "" || $type === "none") {
        if ($minimum !== null && $maximum !== null) {
            $type = "range";
        } elseif ($minimum !== null) {
            $type = "minimum";
        }
    }

    if ($type === "none") {
        return [
            "status" => "not_required",
            "score" => 100,
            "experience_type" => "none",
            "minimum_years" => null,
            "maximum_years" => null,
            "candidate_years" => null,
            "message" => "No experience requirement."
        ];
    }

    $candidateYears = detectCVExperienceYears($cvText);

    if ($candidateYears === null) {
        return [
            "status" => "not_verifiable",
            "score" => null,
            "experience_type" => $type,
            "minimum_years" => $minimum,
            "maximum_years" => $maximum,
            "candidate_years" => null,
            "message" => "Experience duration could not be identified in the CV."
        ];
    }

    $matched = false;
    $requirementText = "";

    if ($type === "fresher") {
        $matched = ($candidateYears == 0);
        $requirementText = "Fresher";
    } elseif ($type === "range") {
        if ($minimum !== null && $maximum !== null) {
            $matched = (
                $candidateYears >= $minimum &&
                $candidateYears <= $maximum
            );
        }

        $requirementText = $minimum . " to " . $maximum . " years";
    } elseif ($type === "minimum") {
        if ($minimum !== null) {
            $matched = $candidateYears >= $minimum;
        }

        $requirementText = "Minimum " . $minimum . " years";
    } else {
        return [
            "status" => "not_verifiable",
            "score" => null,
            "experience_type" => $type,
            "minimum_years" => $minimum,
            "maximum_years" => $maximum,
            "candidate_years" => $candidateYears,
            "message" => "The experience requirement could not be interpreted."
        ];
    }

    return [
        "status" => $matched ? "matched" : "not_matched",
        "score" => $matched ? 100 : 0,
        "experience_type" => $type,
        "minimum_years" => $minimum,
        "maximum_years" => $maximum,
        "candidate_years" => $candidateYears,
        "message" => $matched
            ? "The CV appears to meet the experience requirement."
            : "The experience stated in the CV does not meet the requirement."
    ];
}

/**
 * Main CV and job compatibility calculation.
 */
function matchCVWithJob($cvText, $job)
{
    $cvText = (string) $cvText;
    $normalizedCV = normalizeCVText($cvText);

    // -----------------------------
    // 1. Skills matching (50%)
    // -----------------------------

    $requiredSkills = preg_split(
        '/[,;\r\n]+/',
        $job["required_skills"] ?? "",
        -1,
        PREG_SPLIT_NO_EMPTY
    );

    $matchedSkills = [];
    $missingSkills = [];

    foreach ($requiredSkills as $skill) {
        $skill = trim($skill);

        if ($skill === "") {
            continue;
        }

        if (cvContainsPhrase($normalizedCV, $skill)) {
            $matchedSkills[] = $skill;
        } else {
            $missingSkills[] = $skill;
        }
    }

    $totalSkills = count($matchedSkills) + count($missingSkills);

    $skillsScore = $totalSkills > 0
        ? round((count($matchedSkills) / $totalSkills) * 100)
        : 100;

    $skillsStatus = $totalSkills === 0
        ? "not_required"
        : ($skillsScore === 100
            ? "matched"
            : ($skillsScore > 0 ? "partial" : "not_matched"));

    $skillsResult = [
        "status" => $skillsStatus,
        "score" => $skillsScore,
        "weight" => 50,
        "matched_skills" => $matchedSkills,
        "missing_skills" => $missingSkills,
        "total_required_skills" => $totalSkills,
        "matched_count" => count($matchedSkills),
        "missing_count" => count($missingSkills)
    ];

    // -----------------------------
    // 2. Qualification matching (25%)
    // -----------------------------

    $qualificationResult = matchCVQualification($cvText, $job);
    $qualificationResult["weight"] = 25;

    // -----------------------------
    // 3. Experience matching (25%)
    // -----------------------------

    $experienceResult = matchCVExperience($cvText, $job);
    $experienceResult["weight"] = 25;

    // -----------------------------
    // 4. Weighted overall score
    // -----------------------------

    $categories = [
        $skillsResult,
        $qualificationResult,
        $experienceResult
    ];

    $weightedScore = 0;
    $verifiedWeight = 0;

    foreach ($categories as $category) {
        if (
            $category["score"] !== null &&
            $category["status"] !== "not_verifiable"
        ) {
            $weightedScore += (
                $category["score"] * $category["weight"]
            );

            $verifiedWeight += $category["weight"];
        }
    }

    $overallScore = $verifiedWeight > 0
        ? (int) round($weightedScore / $verifiedWeight)
        : null;

    return [
        // Kept for compatibility with the existing frontend.
        "match_percentage" => $overallScore,

        "match_status" => $overallScore === null
            ? "not_verifiable"
            : "calculated",

        "verified_weight_percentage" => $verifiedWeight,

        "skills" => $skillsResult,
        "qualification" => $qualificationResult,
        "experience" => $experienceResult,

        // Keep the existing top-level skills fields too.
        "skills_match_percentage" => $skillsScore,
        "matched_skills" => $matchedSkills,
        "missing_skills" => $missingSkills,
        "total_required_skills" => $totalSkills,
        "matched_count" => count($matchedSkills),
        "missing_count" => count($missingSkills)
    ];
}
