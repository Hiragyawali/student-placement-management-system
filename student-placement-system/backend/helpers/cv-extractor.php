
<?php

function extractCVText($filePath)
{
    if (!file_exists($filePath) || !is_readable($filePath)) {
            throw new Exception("CV file not found or not readable.");
                }

                    $outputFile = tempnam(sys_get_temp_dir(), "cv_text_");

                        if ($outputFile === false) {
                                throw new Exception("Unable to create temporary file.");
                                    }

                                        try {
                                                $command = "pdftotext -enc UTF-8 -layout "
                                                            . escapeshellarg($filePath) . " "
                                                                        . escapeshellarg($outputFile) . " 2>/dev/null";

                                                                                exec($command, $output, $exitCode);

                                                                                        if ($exitCode !== 0) {
                                                                                                    throw new Exception("Unable to extract text from CV.");
                                                                                                            }

                                                                                                                    $text = file_get_contents($outputFile);

                                                                                                                            if ($text === false || trim($text) === "") {
                                                                                                                                        throw new Exception(
                                                                                                                                                        "No readable text found. This PDF may be scanned."
                                                                                                                                                                    );
                                                                                                                                                                            }

                                                                                                                                                                                    return trim($text);
                                                                                                                                                                                        } finally {
                                                                                                                                                                                                if (file_exists($outputFile)) {
                                                                                                                                                                                                            unlink($outputFile);
                                                                                                                                                                                                                    }
                                                                                                                                                                                                                        }
                                                                                                                                                                                                                        }
                                                                                                                                                                                                                        
