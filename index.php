<?php
/**
 * KITS College of Pharmacy for Women — Standalone Web Gateway & API Router
 * Engineered & Designed by Infiniforge Technologies
 *
 * Runs with ZERO external dependencies on any standard cPanel / Apache / PHP 8.0+ server.
 * Requires NO terminal commands, NO Composer commands, and NO Node/npm on the server.
 */

error_reporting(E_ALL);
ini_set('display_errors', '0');

$rootDir = __DIR__;
$dbFile = $rootDir . '/.kits-data.json';
$seedFile = $rootDir . '/seedData.json';
$lockFile = $rootDir . '/.kits-installed.lock';
$loginAttemptsFile = $rootDir . '/.kits-login-attempts.json';
$uploadsDir = $rootDir . '/uploads';

function getClientIp() {
    $candidates = [
        $_SERVER['HTTP_CF_CONNECTING_IP'] ?? '',
        $_SERVER['HTTP_X_FORWARDED_FOR'] ?? '',
        $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1',
    ];
    foreach ($candidates as $raw) {
        if (!$raw) continue;
        $first = trim(explode(',', $raw)[0]);
        if ($first !== '') return $first;
    }
    return '127.0.0.1';
}

function getSecurityConfig($db) {
    $sec = $db['cms']['settings']['security'] ?? [];
    return [
        'maxLoginAttempts' => max(3, (int)($sec['maxLoginAttempts'] ?? 5)),
        'lockoutDurationMinutes' => max(5, (int)($sec['lockoutDurationMinutes'] ?? 15)),
        'sessionIdleTimeoutMinutes' => max(0, (int)($sec['sessionIdleTimeoutMinutes'] ?? 60)),
        'minPasswordLength' => max(8, (int)($sec['minPasswordLength'] ?? 8)),
        'requireStrongPassword' => isset($sec['requireStrongPassword']) ? (bool)$sec['requireStrongPassword'] : true,
        'enableSecurityHeaders' => isset($sec['enableSecurityHeaders']) ? (bool)$sec['enableSecurityHeaders'] : true,
        'restrictFrameEmbedding' => isset($sec['restrictFrameEmbedding']) ? (bool)$sec['restrictFrameEmbedding'] : true,
        'rateLimitEnquiries' => isset($sec['rateLimitEnquiries']) ? (bool)$sec['rateLimitEnquiries'] : true,
        'hideGeneratorMeta' => isset($sec['hideGeneratorMeta']) ? (bool)$sec['hideGeneratorMeta'] : true,
        'ipAllowlist' => is_array($sec['ipAllowlist'] ?? null) ? $sec['ipAllowlist'] : [],
        'securityContactEmail' => (string)($sec['securityContactEmail'] ?? 'kitspharmacollege@gmail.com'),
    ];
}

function validatePasswordAgainstPolicy($password, $secConfig) {
    $minLen = $secConfig['minPasswordLength'] ?? 8;
    if (strlen($password) < $minLen) {
        return "Password must be at least {$minLen} characters long.";
    }
    if (!empty($secConfig['requireStrongPassword'])) {
        if (
            !preg_match('/[A-Z]/', $password) ||
            !preg_match('/[a-z]/', $password) ||
            !preg_match('/[0-9]/', $password) ||
            !preg_match('/[^A-Za-z0-9]/', $password)
        ) {
            return 'Strong password policy requires uppercase, lowercase, number, and symbol.';
        }
    }
    return null;
}

function loadLoginAttempts() {
    global $loginAttemptsFile;
    if (!file_exists($loginAttemptsFile)) return [];
    $raw = @file_get_contents($loginAttemptsFile);
    $parsed = $raw ? json_decode($raw, true) : [];
    return is_array($parsed) ? $parsed : [];
}

function saveLoginAttempts($attempts) {
    global $loginAttemptsFile;
    $tmp = $loginAttemptsFile . '.tmp';
    @file_put_contents($tmp, json_encode($attempts), LOCK_EX);
    @rename($tmp, $loginAttemptsFile);
}

function isIpAllowed($ip, $secConfig) {
    $list = $secConfig['ipAllowlist'] ?? [];
    if (empty($list)) return true;
    if ($ip === '127.0.0.1' || $ip === '::1') return true;
    return in_array($ip, $list, true);
}

// Baseline CORS & Security Headers
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('Permissions-Policy: geolocation=(), microphone=(), camera=()');

$rawUri = $_SERVER['REQUEST_URI'] ?? '/';
$path = parse_url($rawUri, PHP_URL_PATH) ?: '/';
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
if ($method === 'POST') {
    $override = $_SERVER['HTTP_X_HTTP_METHOD_OVERRIDE'] ?? ($_GET['_method'] ?? '');
    $ovUpper = strtoupper(trim((string)$override));
    if (in_array($ovUpper, ['PUT', 'PATCH', 'DELETE'], true)) {
        $method = $ovUpper;
    }
}
$isHttps = (
    (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on') ||
    (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https')
);

function sendJson($data, $status = 200) {
    http_response_code($status);
    header('Content-Type: application/json; charset=UTF-8');
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function getJsonBody() {
    $input = @file_get_contents('php://input');
    if (!$input) return [];
    $data = json_decode($input, true);
    return is_array($data) ? $data : [];
}

function getSeedData() {
    global $seedFile;
    if (file_exists($seedFile)) {
        $seedRaw = @file_get_contents($seedFile);
        if ($seedRaw) {
            $parsed = json_decode($seedRaw, true);
            if (is_array($parsed)) return $parsed;
        }
    }
    return [];
}

function normalizeDbStructure($parsed, $isInstalled) {
    if (!isset($parsed['cms']) || !is_array($parsed['cms'])) {
        $parsed['cms'] = getSeedData();
    }
    // Migrate legacy top-level enquiries/notifications/activityLogs into cms cleanly
    if (isset($parsed['enquiries']) && is_array($parsed['enquiries']) && empty($parsed['cms']['enquiries'])) {
        $parsed['cms']['enquiries'] = $parsed['enquiries'];
    }
    if (isset($parsed['notifications']) && is_array($parsed['notifications']) && empty($parsed['cms']['notifications'])) {
        $parsed['cms']['notifications'] = $parsed['notifications'];
    }
    if (isset($parsed['activityLogs']) && is_array($parsed['activityLogs']) && empty($parsed['cms']['activityLogs'])) {
        $parsed['cms']['activityLogs'] = $parsed['activityLogs'];
    }

    $arrayKeys = [
        'navigation', 'sliders', 'banners', 'pages', 'media', 'programs',
        'departments', 'faculty', 'enquiries', 'newsEvents', 'achievements',
        'placements', 'campusLife', 'gallery', 'testimonials', 'downloads',
        'forms', 'roles', 'notifications', 'activityLogs'
    ];
    foreach ($arrayKeys as $k) {
        if (!isset($parsed['cms'][$k]) || !is_array($parsed['cms'][$k])) {
            $parsed['cms'][$k] = [];
        }
    }
    if (!isset($parsed['users']) || !is_array($parsed['users'])) {
        $parsed['users'] = [];
    }
    if (!isset($parsed['feedback']) || !is_array($parsed['feedback'])) {
        $parsed['feedback'] = [];
    }
    $parsed['installed'] = $isInstalled;
    return $parsed;
}

function loadDb() {
    global $dbFile, $lockFile;
    $isInstalled = file_exists($lockFile);

    if (file_exists($dbFile)) {
        for ($attempt = 0; $attempt < 3; $attempt++) {
            $fp = @fopen($dbFile, 'rb');
            if ($fp) {
                @flock($fp, LOCK_SH);
                $raw = stream_get_contents($fp);
                @flock($fp, LOCK_UN);
                @fclose($fp);
                if ($raw) {
                    $parsed = json_decode($raw, true);
                    if (is_array($parsed) && isset($parsed['cms'])) {
                        return normalizeDbStructure($parsed, $isInstalled);
                    }
                }
            }
            usleep(25000);
        }
        // Existing DB file present: never clobber user data with seed defaults if temporarily busy
        $seed = getSeedData();
        return normalizeDbStructure([
            'installed' => $isInstalled,
            'appVersion' => '2.0.0',
            'adminLoginPath' => '/admin-login',
            'adminPanelPath' => '/control-panel',
            'cms' => $seed,
            'users' => [],
            'feedback' => []
        ], $isInstalled);
    }

    $cms = getSeedData();
    $initialDb = normalizeDbStructure([
        'installed' => $isInstalled,
        'appVersion' => '2.0.0',
        'installedAt' => '',
        'installedByEmail' => '',
        'adminLoginPath' => '/admin-login',
        'adminPanelPath' => '/control-panel',
        'appSecret' => bin2hex(random_bytes(16)),
        'chatbotQueryCount' => 0,
        'databaseConfig' => [
            'host' => 'localhost',
            'port' => 3306,
            'database' => '',
            'username' => ''
        ],
        'cms' => $cms,
        'users' => [],
        'feedback' => []
    ], $isInstalled);

    saveDb($initialDb);
    return $initialDb;
}

function saveDb($data) {
    global $dbFile;
    $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    if (!$json || strlen($json) < 10) return false;
    $tmpFile = $dbFile . '.tmp.' . getmypid() . '.' . mt_rand(1000, 9999);
    if (@file_put_contents($tmpFile, $json, LOCK_EX) !== false) {
        if (@rename($tmpFile, $dbFile)) {
            return true;
        }
        @unlink($tmpFile);
    }
    return @file_put_contents($dbFile, $json, LOCK_EX) !== false;
}

function sanitizeChatbotPublic($chatbot) {
    if (!is_array($chatbot)) return [];
    if (isset($chatbot['aiSettings']) && is_array($chatbot['aiSettings'])) {
        unset(
            $chatbot['aiSettings']['openaiApiKey'],
            $chatbot['aiSettings']['geminiApiKey'],
            $chatbot['aiSettings']['anthropicApiKey'],
            $chatbot['aiSettings']['customApiKey'],
            $chatbot['aiSettings']['clearOpenAiKey'],
            $chatbot['aiSettings']['clearGeminiKey'],
            $chatbot['aiSettings']['clearAnthropicKey'],
            $chatbot['aiSettings']['clearCustomKey']
        );
    }
    return $chatbot;
}

function tokenizeChatbotText($text) {
    $stop = ['the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'for', 'with', 'about', 'can', 'you', 'tell', 'me', 'what', 'are', 'how', 'do', 'i', 'please', 'details', 'info', 'information', 'want', 'know', 'give'];
    $clean = preg_replace('/[^a-z0-9.\s]/', ' ', strtolower((string)$text));
    $parts = preg_split('/\s+/', trim((string)$clean)) ?: [];
    $out = [];
    foreach ($parts as $w) {
        if (strlen($w) > 1 && !in_array($w, $stop, true)) {
            $out[] = $w;
        }
    }
    return $out;
}

function resolvePhpChatbotFaq($query, $chatbot, $contact) {
    $trimmed = trim((string)$query);
    if ($trimmed === '') {
        return ['matched' => false, 'faqId' => null, 'reply' => $chatbot['welcomeMessage'] ?? 'Hello! How can I help you?'];
    }
    if (preg_match('/^(hi|hello|hey|namaste|good morning|good afternoon|good evening)\b/i', $trimmed)) {
        $welcome = $chatbot['welcomeMessage'] ?? "Hello! I'm your KITS AI Assistant.";
        return ['matched' => true, 'faqId' => null, 'reply' => $welcome . ' You can ask about B.Pharmacy admissions, eligibility, departments, campus facilities, or contact details.'];
    }
    if (preg_match('/^(thanks|thank you|thx|ok thank)\b/i', $trimmed)) {
        return ['matched' => true, 'faqId' => null, 'reply' => "You're welcome! Feel free to ask any other questions about KITS College of Pharmacy for Women, or contact us at " . ($contact['primaryPhone'] ?? '+91 97015 18708') . '.'];
    }

    $normalizedQuery = strtolower($trimmed);
    $queryTokens = tokenizeChatbotText($normalizedQuery);
    $bestFaq = null;
    $bestScore = 0;

    foreach (($chatbot['faqs'] ?? []) as $faq) {
        if (empty($faq['enabled'])) continue;
        $q = strtolower(trim((string)($faq['question'] ?? '')));
        $score = 0;
        if ($q !== '') {
            if ($q === $normalizedQuery) {
                $score = 100;
            } elseif (strlen($normalizedQuery) >= 4 && strpos($q, $normalizedQuery) !== false) {
                $score = 85;
            } elseif (strlen($q) >= 4 && strpos($normalizedQuery, $q) !== false) {
                $score = 82;
            }
        }
        if ($score < 80) {
            $keywords = $faq['keywords'] ?? [];
            if (is_string($keywords)) $keywords = explode(',', $keywords);
            if (is_array($keywords)) {
                foreach ($keywords as $kwRaw) {
                    $kw = strtolower(trim((string)$kwRaw));
                    if ($kw === '') continue;
                    if (strpos($normalizedQuery, $kw) !== false) {
                        $score += (strpos($kw, ' ') !== false) ? 30 : 20;
                    } else {
                        foreach ($queryTokens as $qt) {
                            if ($kw === $qt) {
                                $score += 18;
                            } elseif (strlen($kw) >= 4 && (strpos($kw, $qt) !== false || strpos($qt, $kw) !== false)) {
                                $score += 10;
                            }
                        }
                    }
                }
            }
            $qTokens = tokenizeChatbotText($q);
            foreach ($queryTokens as $qt) {
                if (in_array($qt, $qTokens, true)) $score += 14;
            }
            $cTokens = tokenizeChatbotText($faq['category'] ?? '');
            foreach ($queryTokens as $qt) {
                if (in_array($qt, $cTokens, true)) $score += 8;
            }
        }
        if ($score > $bestScore) {
            $bestScore = $score;
            $bestFaq = $faq;
        }
    }

    if ($bestFaq !== null && $bestScore >= 12) {
        return ['matched' => true, 'faqId' => $bestFaq['id'] ?? null, 'reply' => (string)($bestFaq['answer'] ?? '')];
    }

    $fallback = $chatbot['fallbackMessage'] ?? 'I want to make sure you receive accurate institutional details. Please contact our college office directly:';
    $phone = $contact['primaryPhone'] ?? '+91 97015 18708';
    $email = $contact['email'] ?? 'kitspharmacollege@gmail.com';
    $hours = $contact['workingHours'] ?? '9:30 AM – 4:30 PM';
    $addr = $contact['address'] ?? 'Divili, Kakinada District, Andhra Pradesh';
    return [
        'matched' => false,
        'faqId' => null,
        'reply' => "{$fallback}\n\nOfficial Contact:\n• Phone: {$phone}\n• Email: {$email}\n• Hours: {$hours}\n• Campus: {$addr}"
    ];
}

function buildChatbotTrainingPrompt($chatbot, $cms) {
    $botName = $chatbot['name'] ?? 'KITS AI Assistant';
    $persona = trim((string)($chatbot['trainingPrompt'] ?? ''));
    if ($persona === '') {
        $persona = "You are {$botName}, the official assistant for KITS College of Pharmacy for Women, Divili, Andhra Pradesh (PCI Approved, Affiliated to JNTU Kakinada). Be warm, clear, concise (2-5 sentences), and strictly stick to verified facts.";
    }

    $parts = [$persona];

    // Custom Training Snippets
    $snippets = [];
    foreach (($chatbot['trainingSnippets'] ?? []) as $snip) {
        if (empty($snip['enabled'])) continue;
        $t = trim((string)($snip['title'] ?? ''));
        $c = trim((string)($snip['content'] ?? ''));
        if ($t !== '' || $c !== '') {
            $snippets[] = ($t ? "[{$t}] " : '') . $c;
        }
    }
    if (!empty($snippets)) {
        $parts[] = "Training Notes:\n" . implode("\n", $snippets);
    }

    // Verified FAQs context
    $faqLines = [];
    foreach (array_slice($chatbot['faqs'] ?? [], 0, 25) as $f) {
        if (empty($f['enabled'])) continue;
        $faqLines[] = "Q: " . ($f['question'] ?? '') . "\nA: " . ($f['answer'] ?? '');
    }
    if (!empty($faqLines)) {
        $parts[] = "Verified FAQs:\n" . implode("\n\n", $faqLines);
    }

    // Auto live site context
    if (!isset($chatbot['autoIncludeSiteContext']) || !empty($chatbot['autoIncludeSiteContext'])) {
        $progs = array_map(function($p) {
            return ($p['name'] ?? '') . ' (' . ($p['duration'] ?? '') . ', Intake: ' . ($p['intakeCapacity'] ?? '') . ', Eligibility: ' . ($p['eligibility'] ?? '') . ')';
        }, array_values(array_filter($cms['programs'] ?? [], function($x) { return !empty($x['active']); })));
        $depts = array_map(function($d) { return $d['name'] ?? ''; }, array_values(array_filter($cms['departments'] ?? [], function($x) { return !empty($x['active']); })));
        $contact = $cms['settings']['contact'] ?? [];
        $parts[] = "Live Institutional Snapshot:\n• Programs: " . implode('; ', $progs) .
            "\n• Departments: " . implode(', ', $depts) .
            "\n• Phone: " . ($contact['primaryPhone'] ?? '+91 97015 18708') .
            "\n• Email: " . ($contact['email'] ?? 'kitspharmacollege@gmail.com') .
            "\n• Address: " . ($contact['address'] ?? 'Divili, Kakinada District, AP') .
            "\n• Working Hours: " . ($contact['workingHours'] ?? '9:30 AM – 4:30 PM');
    }

    return implode("\n\n", $parts);
}

function httpPostJson($url, $payload, $headers = []) {
    $jsonBody = json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    $allHeaders = array_merge(['Content-Type: application/json'], $headers);

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, $jsonBody);
        curl_setopt($ch, CURLOPT_HTTPHEADER, $allHeaders);
        curl_setopt($ch, CURLOPT_TIMEOUT, 20);
        curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 8);
        $raw = curl_exec($ch);
        $httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curlErr = curl_error($ch);
        curl_close($ch);
        if ($raw === false) {
            return ['status' => 0, 'error' => $curlErr ?: 'Network connection failed.', 'data' => null];
        }
        return ['status' => $httpCode, 'error' => null, 'data' => json_decode($raw, true), 'raw' => $raw];
    }

    $ctx = stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => implode("\r\n", $allHeaders),
            'content' => $jsonBody,
            'timeout' => 20,
            'ignore_errors' => true
        ]
    ]);
    $raw = @file_get_contents($url, false, $ctx);
    $httpCode = 0;
    if (isset($http_response_header) && is_array($http_response_header)) {
        foreach ($http_response_header as $hdr) {
            if (preg_match('#^HTTP/\S+\s+(\d+)#', $hdr, $m)) {
                $httpCode = (int)$m[1];
                break;
            }
        }
    }
    if ($raw === false) {
        return ['status' => 0, 'error' => 'HTTP request failed.', 'data' => null];
    }
    return ['status' => $httpCode, 'error' => null, 'data' => json_decode($raw, true), 'raw' => $raw];
}

function invokePhpAiProvider($provider, $model, $apiKey, $customEndpoint, $systemPrompt, $message, $history = [], $temperature = 0.3, $maxTokens = 350) {
    if (!$apiKey) {
        return ['ok' => false, 'error' => 'API key is not configured for ' . $provider . '.'];
    }

    $cleanHistory = [];
    if (is_array($history)) {
        foreach (array_slice($history, -6) as $h) {
            $role = ($h['role'] ?? '') === 'assistant' ? 'assistant' : 'user';
            $text = trim((string)($h['text'] ?? ''));
            if ($text !== '') $cleanHistory[] = ['role' => $role, 'text' => $text];
        }
    }

    if ($provider === 'openai' || $provider === 'custom_openai') {
        $endpoint = 'https://api.openai.com/v1/chat/completions';
        if ($provider === 'custom_openai') {
            $base = rtrim(trim((string)$customEndpoint), '/');
            if (!$base) return ['ok' => false, 'error' => 'Custom OpenAI endpoint URL is required.'];
            $endpoint = (strpos($base, '/chat/completions') !== false) ? $base : ($base . '/chat/completions');
        }
        $msgs = [['role' => 'system', 'content' => $systemPrompt]];
        foreach ($cleanHistory as $chItem) {
            $msgs[] = ['role' => $chItem['role'], 'content' => $chItem['text']];
        }
        $msgs[] = ['role' => 'user', 'content' => $message];
        $res = httpPostJson($endpoint, [
            'model' => $model ?: 'gpt-4o-mini',
            'messages' => $msgs,
            'temperature' => (float)$temperature,
            'max_tokens' => (int)$maxTokens
        ], ['Authorization: Bearer ' . $apiKey]);
        $reply = trim((string)($res['data']['choices'][0]['message']['content'] ?? ''));
        if ($res['status'] >= 200 && $res['status'] < 300 && $reply !== '') {
            return ['ok' => true, 'text' => $reply];
        }
        $errMsg = $res['data']['error']['message'] ?? ($res['error'] ?: ('Provider returned HTTP ' . $res['status']));
        return ['ok' => false, 'error' => $errMsg];
    }

    if ($provider === 'gemini') {
        $mdl = $model ?: 'gemini-2.5-flash';
        $url = 'https://generativelanguage.googleapis.com/v1beta/models/' . rawurlencode($mdl) . ':generateContent?key=' . rawurlencode($apiKey);
        $contents = [];
        foreach ($cleanHistory as $chItem) {
            $contents[] = ['role' => $chItem['role'] === 'assistant' ? 'model' : 'user', 'parts' => [['text' => $chItem['text']]]];
        }
        $contents[] = ['role' => 'user', 'parts' => [['text' => $message]]];
        $res = httpPostJson($url, [
            'systemInstruction' => ['parts' => [['text' => $systemPrompt]]],
            'contents' => $contents,
            'generationConfig' => ['temperature' => (float)$temperature, 'maxOutputTokens' => (int)$maxTokens]
        ]);
        $reply = trim((string)($res['data']['candidates'][0]['content']['parts'][0]['text'] ?? ''));
        if ($res['status'] >= 200 && $res['status'] < 300 && $reply !== '') {
            return ['ok' => true, 'text' => $reply];
        }
        $errMsg = $res['data']['error']['message'] ?? ($res['error'] ?: ('Gemini returned HTTP ' . $res['status']));
        return ['ok' => false, 'error' => $errMsg];
    }

    if ($provider === 'anthropic') {
        $msgs = [];
        foreach ($cleanHistory as $chItem) {
            $msgs[] = ['role' => $chItem['role'], 'content' => $chItem['text']];
        }
        $msgs[] = ['role' => 'user', 'content' => $message];
        $res = httpPostJson('https://api.anthropic.com/v1/messages', [
            'model' => $model ?: 'claude-sonnet-4-20250514',
            'max_tokens' => (int)$maxTokens,
            'temperature' => (float)$temperature,
            'system' => $systemPrompt,
            'messages' => $msgs
        ], ['x-api-key: ' . $apiKey, 'anthropic-version: 2023-06-01']);
        $reply = trim((string)($res['data']['content'][0]['text'] ?? ''));
        if ($res['status'] >= 200 && $res['status'] < 300 && $reply !== '') {
            return ['ok' => true, 'text' => $reply];
        }
        $errMsg = $res['data']['error']['message'] ?? ($res['error'] ?: ('Anthropic returned HTTP ' . $res['status']));
        return ['ok' => false, 'error' => $errMsg];
    }

    return ['ok' => false, 'error' => 'Unsupported AI provider: ' . $provider];
}

function buildPublicBootstrapData($db) {
    $cms = $db['cms'] ?? [];
    return [
        'installed' => true,
        'runtimeConfig' => [
            'adminLoginPath' => $db['adminLoginPath'] ?? '/admin-login',
            'adminPanelPath' => $db['adminPanelPath'] ?? '/control-panel'
        ],
        'appearance' => $cms['appearance'] ?? [],
        'header' => $cms['header'] ?? [],
        'navigation' => $cms['navigation'] ?? [],
        'footer' => $cms['footer'] ?? [],
        'sliders' => $cms['sliders'] ?? [],
        'banners' => $cms['banners'] ?? [],
        'pages' => array_values(array_filter($cms['pages'] ?? [], function($p) {
            return !empty($p['enabled']) && ($p['status'] ?? '') === 'published';
        })),
        'programs' => array_values(array_filter($cms['programs'] ?? [], function($pr) {
            return !empty($pr['active']);
        })),
        'departments' => array_values(array_filter($cms['departments'] ?? [], function($d) {
            return !empty($d['active']);
        })),
        'faculty' => array_values(array_filter($cms['faculty'] ?? [], function($f) {
            return !empty($f['active']);
        })),
        'newsEvents' => array_values(array_filter($cms['newsEvents'] ?? [], function($n) {
            return ($n['status'] ?? '') === 'published';
        })),
        'achievements' => array_values(array_filter($cms['achievements'] ?? [], function($a) {
            return !empty($a['active']);
        })),
        'placements' => array_values(array_filter($cms['placements'] ?? [], function($p) {
            return !empty($p['active']);
        })),
        'campusLife' => array_values(array_filter($cms['campusLife'] ?? [], function($c) {
            return !empty($c['active']);
        })),
        'gallery' => array_values(array_filter($cms['gallery'] ?? [], function($g) {
            return !empty($g['active']);
        })),
        'testimonials' => array_values(array_filter($cms['testimonials'] ?? [], function($t) {
            return !empty($t['active']);
        })),
        'downloads' => array_values(array_filter($cms['downloads'] ?? [], function($dw) {
            return !empty($dw['active']);
        })),
        'chatbot' => sanitizeChatbotPublic($cms['chatbot'] ?? []),
        'seo' => $cms['seo'] ?? [],
        'settings' => $cms['settings'] ?? []
    ];
}

function initMysqlTables($host, $port, $database, $username, $password, $dbPayload) {
    $dsn = "mysql:host={$host};port={$port};dbname={$database};charset=utf8mb4";
    $pdo = new PDO($dsn, $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_TIMEOUT => 5
    ]);
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS kits_cms_state (
            id INT PRIMARY KEY,
            app_version VARCHAR(32) NOT NULL,
            state_json LONGTEXT NOT NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    $stmt = $pdo->prepare("
        INSERT INTO kits_cms_state (id, app_version, state_json)
        VALUES (1, :ver, :json)
        ON DUPLICATE KEY UPDATE app_version = VALUES(app_version), state_json = VALUES(state_json)
    ");
    $stmt->execute([
        ':ver' => $dbPayload['appVersion'] ?? '2.0.0',
        ':json' => json_encode($dbPayload['cms'] ?? [], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)
    ]);
    return $pdo->getAttribute(PDO::ATTR_SERVER_VERSION);
}

function createToken($userId, $secret, $remember = false) {
    $ttl = $remember ? (86400 * 14) : (86400 * 7);
    $exp = time() + $ttl;
    $payload = $userId . '.' . $exp;
    $sig = hash_hmac('sha256', $payload, $secret);
    return $payload . '.' . $sig;
}

function verifyToken($token, $secret) {
    if (!$token) return null;
    $parts = explode('.', $token);
    if (count($parts) !== 3) return null;
    list($userId, $exp, $sig) = $parts;
    if (!is_numeric($exp) || time() > (int)$exp) return null;
    $expected = hash_hmac('sha256', $userId . '.' . $exp, $secret);
    if (!hash_equals($expected, $sig)) return null;
    return $userId;
}

function getRolePermissions($db, $roleName) {
    if ($roleName === 'Super Administrator') {
        return [
            'website_management', 'appearance_management', 'page_management',
            'admissions', 'news', 'academic_content', 'chatbot',
            'user_management', 'system_settings'
        ];
    }
    foreach (($db['cms']['roles'] ?? []) as $role) {
        if (($role['name'] ?? '') === $roleName && isset($role['permissions']) && is_array($role['permissions'])) {
            return $role['permissions'];
        }
    }
    return [];
}

function serializeUser($db, $u) {
    $roleName = $u['role'] ?? 'Content Editor';
    return [
        'id' => $u['id'] ?? 'usr-1',
        'name' => $u['name'] ?? 'Administrator',
        'username' => $u['username'] ?? 'admin',
        'email' => $u['email'] ?? '',
        'role' => $roleName,
        'permissions' => getRolePermissions($db, $roleName),
        'active' => isset($u['active']) ? (bool)$u['active'] : true,
        'lastLogin' => $u['lastLogin'] ?? 'Never'
    ];
}

function getCurrentUserRaw($db) {
    $token = $_COOKIE['kits_session'] ?? null;
    if (!$token) return null;
    $userId = verifyToken($token, $db['appSecret'] ?? 'kits_secret');
    if (!$userId) return null;
    foreach (($db['users'] ?? []) as $u) {
        if (($u['id'] ?? '') === $userId && !empty($u['active'])) {
            return $u;
        }
    }
    return null;
}

function getCurrentUser($db) {
    $u = getCurrentUserRaw($db);
    return $u ? serializeUser($db, $u) : null;
}

function addActivityLog(&$db, $user, $action, $module) {
    $entry = [
        'id' => 'log-' . time() . '-' . substr(bin2hex(random_bytes(2)), 0, 4),
        'action' => $action,
        'module' => $module,
        'actor' => is_array($user) ? ($user['name'] ?? ($user['username'] ?? 'Admin')) : 'System',
        'timestamp' => date('Y-m-d H:i:s')
    ];
    if (!isset($db['cms']['activityLogs']) || !is_array($db['cms']['activityLogs'])) {
        $db['cms']['activityLogs'] = [];
    }
    array_unshift($db['cms']['activityLogs'], $entry);
    $db['cms']['activityLogs'] = array_slice($db['cms']['activityLogs'], 0, 120);
}

function requireAdminAuth($db) {
    $user = getCurrentUser($db);
    if (!$user) {
        sendJson(['success' => false, 'message' => 'Authentication required. Please sign in again.'], 401);
    }
    return $user;
}

function sanitizeSlugPath($raw, $fallback) {
    $val = trim((string)$raw);
    if (!$val) return $fallback;
    if ($val[0] !== '/') $val = '/' . $val;
    $val = preg_replace('#/+#', '/', $val);
    $val = rtrim($val, '/');
    return $val ?: $fallback;
}

function normalizeMediaFolder($raw) {
    $allowed = ['Campus', 'Labs', 'Laboratories', 'Events', 'Faculty', 'Sliders', 'Banners', 'Documents', 'Logos', 'Gallery', 'General'];
    foreach ($allowed as $f) {
        if (strcasecmp(trim((string)$raw), $f) === 0) return $f;
    }
    return 'Campus';
}

// -----------------------------------------------------------------------------
// 1. BACKEND API ROUTER (/api/v1/* and /sanctum/*)
// -----------------------------------------------------------------------------
if (strpos($path, '/api/v1/') === 0 || strpos($path, '/sanctum/') === 0) {
    $db = loadDb();

    // A. CSRF Token Handshake
    if ($path === '/api/v1/auth/csrf' || $path === '/sanctum/csrf-cookie') {
        $xsrf = bin2hex(random_bytes(24));
        setcookie('XSRF-TOKEN', $xsrf, [
            'expires' => time() + 7200,
            'path' => '/',
            'samesite' => 'Lax',
            'secure' => $isHttps,
            'httponly' => false
        ]);
        sendJson(['success' => true, 'csrfToken' => $xsrf]);
    }

    // B. Installation Wizard Endpoints
    if ($path === '/api/v1/install/status') {
        $isInstalled = file_exists($lockFile);
        sendJson([
            'success' => true,
            'data' => [
                'installed' => $isInstalled,
                'appVersion' => $db['appVersion'] ?? '2.0.0',
                'adminLoginPath' => $db['adminLoginPath'] ?? '/admin-login',
                'adminPanelPath' => $db['adminPanelPath'] ?? '/control-panel'
            ]
        ]);
    }

    if ($path === '/api/v1/install/requirements') {
        $phpOk = version_compare(PHP_VERSION, '8.0.0', '>=');
        $pdoOk = extension_loaded('pdo_mysql');
        $jsonOk = extension_loaded('json');
        $writableOk = is_writable($rootDir);
        sendJson([
            'success' => true,
            'data' => [
                'allPassed' => ($phpOk && $jsonOk && $writableOk),
                'phpVersion' => 'PHP ' . PHP_VERSION,
                'checks' => [
                    ['key' => 'php_version', 'label' => 'PHP Runtime (>= 8.0)', 'ok' => $phpOk, 'current' => 'PHP ' . PHP_VERSION],
                    ['key' => 'pdo_mysql', 'label' => 'PDO MySQL Extension', 'ok' => $pdoOk, 'current' => $pdoOk ? 'Enabled' : 'JSON Fallback Available'],
                    ['key' => 'storage_write', 'label' => 'Application Directory Writable', 'ok' => $writableOk, 'current' => $writableOk ? 'Writable' : 'Read-Only'],
                    ['key' => 'json_ext', 'label' => 'JSON & Session Security Extensions', 'ok' => $jsonOk, 'current' => $jsonOk ? 'Active' : 'Missing']
                ]
            ]
        ]);
    }

    if ($path === '/api/v1/install/test-database' && $method === 'POST') {
        $body = getJsonBody();
        if (!empty($body['host']) && !empty($body['database']) && !empty($body['username'])) {
            try {
                $port = !empty($body['port']) ? (int)$body['port'] : 3306;
                $dsn = "mysql:host={$body['host']};port={$port};dbname={$body['database']};charset=utf8mb4";
                $pdo = new PDO($dsn, $body['username'], $body['password'] ?? '', [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_TIMEOUT => 5
                ]);
                sendJson([
                    'success' => true,
                    'message' => 'MySQL database connection verified successfully.',
                    'data' => [
                        'connected' => true,
                        'serverVersion' => $pdo->getAttribute(PDO::ATTR_SERVER_VERSION),
                        'database' => $body['database']
                    ]
                ]);
            } catch (Exception $e) {
                sendJson([
                    'success' => false,
                    'message' => 'MySQL connection failed: ' . $e->getMessage()
                ], 422);
            }
        }
        sendJson([
            'success' => false,
            'message' => 'Please enter database host, database name, and username.'
        ], 422);
    }

    if ($path === '/api/v1/install/execute' && $method === 'POST') {
        if (file_exists($lockFile)) {
            sendJson([
                'success' => false,
                'message' => 'Application is already installed and locked.'
            ], 403);
        }

        $body = getJsonBody();
        $database = $body['database'] ?? [];
        $website = $body['website'] ?? [];
        $admin = $body['admin'] ?? [];

        $adminName = trim((string)($admin['fullName'] ?? ($admin['name'] ?? '')));
        $adminUsername = trim((string)($admin['username'] ?? ''));
        $adminEmail = trim((string)($admin['email'] ?? ''));
        $adminPassword = (string)($admin['password'] ?? '');

        if (!$adminName || !$adminUsername || !$adminEmail || strlen($adminPassword) < 8) {
            sendJson([
                'success' => false,
                'message' => 'Super Administrator full name, username, email, and 8+ character password are required.'
            ], 422);
        }

        $dbHost = trim((string)($database['host'] ?? 'localhost'));
        $dbPort = !empty($database['port']) ? (int)$database['port'] : 3306;
        $dbName = trim((string)($database['database'] ?? ''));
        $dbUser = trim((string)($database['username'] ?? ''));
        $dbPass = (string)($database['password'] ?? '');

        $mysqlNote = 'Local JSON Store';
        if ($dbHost && $dbName && $dbUser) {
            try {
                $ver = initMysqlTables($dbHost, $dbPort, $dbName, $dbUser, $dbPass, $db);
                $mysqlNote = 'MySQL ' . $ver;
            } catch (Exception $e) {
                // Verify credentials properly if user explicitly supplied MySQL details
                sendJson([
                    'success' => false,
                    'message' => 'Could not initialize MySQL tables: ' . $e->getMessage()
                ], 422);
            }
        }

        $loginPath = sanitizeSlugPath($website['adminLoginPath'] ?? '/admin-login', '/admin-login');
        $panelPath = sanitizeSlugPath($website['adminPanelPath'] ?? '/control-panel', '/control-panel');

        $db['installed'] = true;
        $db['installedAt'] = date('Y-m-d H:i:s');
        $db['installedByEmail'] = $adminEmail;
        $db['adminLoginPath'] = $loginPath;
        $db['adminPanelPath'] = $panelPath;
        $db['databaseConfig'] = [
            'host' => $dbHost,
            'port' => $dbPort,
            'database' => $dbName ?: 'kits_pharmacy_cms',
            'username' => $dbUser
        ];

        $superAdmin = [
            'id' => 'usr-1',
            'name' => $adminName,
            'username' => $adminUsername,
            'email' => $adminEmail,
            'passwordHash' => password_hash($adminPassword, PASSWORD_DEFAULT),
            'role' => 'Super Administrator',
            'active' => true,
            'lastLogin' => 'Never'
        ];
        $db['users'] = [$superAdmin];

        // Apply website installation preferences
        if (!empty($website['websiteName'])) {
            $db['cms']['settings']['general']['websiteName'] = trim($website['websiteName']);
        }
        if (!empty($website['websiteUrl'])) {
            $db['cms']['settings']['general']['websiteUrl'] = trim($website['websiteUrl']);
        }
        if (!empty($website['websiteDescription'])) {
            $db['cms']['settings']['general']['description'] = trim($website['websiteDescription']);
            $db['cms']['seo']['defaultDescription'] = trim($website['websiteDescription']);
        }
        if (!empty($website['contactEmail'])) {
            $email = trim($website['contactEmail']);
            $db['cms']['settings']['contact']['email'] = $email;
            $db['cms']['settings']['general']['contactEmail'] = $email;
            $db['cms']['header']['email'] = $email;
        }
        if (!empty($website['contactPhone'])) {
            $phone = trim($website['contactPhone']);
            $db['cms']['settings']['contact']['primaryPhone'] = $phone;
            $db['cms']['settings']['general']['contactPhone'] = $phone;
            $db['cms']['header']['phone'] = $phone;
        }
        if (!empty($website['timezone'])) {
            $db['cms']['settings']['general']['timezone'] = trim($website['timezone']);
        }
        if (!empty($website['defaultLanguage'])) {
            $db['cms']['settings']['general']['language'] = trim($website['defaultLanguage']);
            $db['cms']['header']['defaultLanguage'] = trim($website['defaultLanguage']);
        }
        if (!empty($website['defaultTheme'])) {
            $db['cms']['appearance']['activeThemeId'] = trim($website['defaultTheme']);
        }

        $db['cms']['installInfo'] = [
            'isInstalledDemo' => false,
            'databaseType' => $mysqlNote,
            'databaseHost' => $dbHost . ':' . $dbPort,
            'databaseName' => $dbName ?: 'kits_pharmacy_cms',
            'appVersion' => $db['appVersion'] ?? '2.0.0',
            'environmentMode' => 'cpanel_production'
        ];

        addActivityLog($db, $superAdmin, 'Completed guided institutional CMS installation', 'System');

        if (!is_dir($uploadsDir)) {
            @mkdir($uploadsDir, 0755, true);
        }
        @file_put_contents($lockFile, date('Y-m-d H:i:s') . " - Installed by " . $adminEmail . " (" . $mysqlNote . ")");
        saveDb($db);

        sendJson([
            'success' => true,
            'message' => 'Installation completed successfully. Super Administrator created.',
            'data' => [
                'installed' => true,
                'adminLoginPath' => $db['adminLoginPath'],
                'adminPanelPath' => $db['adminPanelPath'],
                'superAdminEmail' => $adminEmail
            ]
        ], 201);
    }

    // C. Public Bootstrap & Public Endpoints
    if ($path === '/api/v1/public/bootstrap') {
        $isInstalled = file_exists($lockFile);
        if (!$isInstalled) {
            sendJson([
                'success' => false,
                'code' => 'NOT_INSTALLED',
                'message' => 'Application setup has not been completed. Launch /install to configure your database and Super Administrator.'
            ], 503);
        }

        sendJson([
            'success' => true,
            'data' => buildPublicBootstrapData($db)
        ]);
    }

    // D. Admission Enquiries
    if ($path === '/api/v1/public/enquiries' && $method === 'POST') {
        $body = getJsonBody();
        $studentName = trim((string)($body['studentName'] ?? ''));
        $mobile = trim((string)($body['mobile'] ?? ($body['phone'] ?? '')));
        if (strlen($studentName) < 2 || !$mobile) {
            sendJson(['success' => false, 'message' => 'Student name and mobile number are required.'], 422);
        }

        $ref = 'ENQ-' . strtoupper(bin2hex(random_bytes(3)));
        $createdAt = date('c');
        $enquiry = [
            'id' => $ref,
            'studentName' => htmlspecialchars($studentName, ENT_QUOTES, 'UTF-8'),
            'parentName' => htmlspecialchars(trim((string)($body['parentName'] ?? '')), ENT_QUOTES, 'UTF-8'),
            'mobile' => htmlspecialchars($mobile, ENT_QUOTES, 'UTF-8'),
            'email' => htmlspecialchars(trim((string)($body['email'] ?? '')), ENT_QUOTES, 'UTF-8'),
            'interestedProgram' => htmlspecialchars(trim((string)($body['interestedProgram'] ?? 'B.Pharmacy')), ENT_QUOTES, 'UTF-8'),
            'qualification' => htmlspecialchars(trim((string)($body['qualification'] ?? '')), ENT_QUOTES, 'UTF-8'),
            'city' => htmlspecialchars(trim((string)($body['city'] ?? '')), ENT_QUOTES, 'UTF-8'),
            'state' => htmlspecialchars(trim((string)($body['state'] ?? 'Andhra Pradesh')), ENT_QUOTES, 'UTF-8'),
            'message' => htmlspecialchars(trim((string)($body['message'] ?? '')), ENT_QUOTES, 'UTF-8'),
            'status' => 'New',
            'assignedTo' => '',
            'notes' => '',
            'followUpDate' => '',
            'createdAt' => $createdAt
        ];
        array_unshift($db['cms']['enquiries'], $enquiry);
        array_unshift($db['cms']['notifications'], [
            'id' => 'notif-' . time(),
            'title' => 'New Admission Enquiry Received',
            'message' => "{$enquiry['studentName']} enquired about {$enquiry['interestedProgram']} ({$enquiry['mobile']}).",
            'type' => 'enquiry',
            'read' => false,
            'createdAt' => date('Y-m-d'),
            'link' => '/enquiries'
        ]);
        saveDb($db);

        sendJson([
            'success' => true,
            'message' => 'Admission enquiry submitted successfully.',
            'data' => ['referenceCode' => $ref, 'createdAt' => $createdAt]
        ], 201);
    }

    // E. Public Feedback
    if ($path === '/api/v1/public/feedback' && $method === 'POST') {
        $body = getJsonBody();
        $name = trim((string)($body['name'] ?? ''));
        $comments = trim((string)($body['comments'] ?? ''));
        if (strlen($name) < 2 || strlen($comments) < 5) {
            sendJson(['success' => false, 'message' => 'Name and feedback comments are required.'], 422);
        }

        $db['feedback'][] = [
            'id' => 'fb-' . time(),
            'name' => htmlspecialchars($name, ENT_QUOTES, 'UTF-8'),
            'role' => htmlspecialchars(trim((string)($body['role'] ?? 'Visitor')), ENT_QUOTES, 'UTF-8'),
            'rating' => (int)($body['rating'] ?? 5),
            'comments' => htmlspecialchars($comments, ENT_QUOTES, 'UTF-8'),
            'createdAt' => date('c')
        ];
        array_unshift($db['cms']['notifications'], [
            'id' => 'notif-' . time(),
            'title' => 'New Campus Feedback Submitted',
            'message' => "{$name} submitted feedback.",
            'type' => 'system',
            'read' => false,
            'createdAt' => date('Y-m-d'),
            'link' => '/notifications'
        ]);
        saveDb($db);

        sendJson(['success' => true, 'message' => 'Thank you for submitting your institutional feedback.'], 201);
    }

    // F. Chatbot Responder (Smart FAQ Scoring + OpenAI / Gemini / Anthropic / Custom AI Orchestration)
    if ($path === '/api/v1/chatbot/message' && $method === 'POST') {
        $body = getJsonBody();
        $rawMessage = trim((string)($body['message'] ?? ''));
        $history = is_array($body['history'] ?? null) ? $body['history'] : [];
        if ($rawMessage === '' || strlen($rawMessage) > 800) {
            sendJson(['success' => false, 'message' => 'Please enter a valid question (max 800 chars).'], 422);
        }

        $chatbot = $db['cms']['chatbot'] ?? [];
        $contact = $db['cms']['settings']['contact'] ?? [];
        $faqRes = resolvePhpChatbotFaq($rawMessage, $chatbot, $contact);

        $aiSettings = is_array($chatbot['aiSettings'] ?? null) ? $chatbot['aiSettings'] : [];
        $providerChoice = (string)($aiSettings['provider'] ?? 'faq_only');
        if ($providerChoice === 'faq_only' && ($chatbot['providerMode'] ?? '') === 'backend_ai_adapter') {
            $providerChoice = 'gemini';
        }
        $priority = (string)($aiSettings['faqPriority'] ?? 'faq_first');
        $secrets = is_array($db['chatbotSecrets'] ?? null) ? $db['chatbotSecrets'] : [];

        $reply = $faqRes['reply'];
        $usedProvider = $faqRes['matched'] ? 'faq' : 'fallback';
        $matchedFaqId = $faqRes['faqId'];
        $matched = $faqRes['matched'];

        $shouldCallAi = $providerChoice !== 'faq_only' && ($priority === 'ai_first' || !$faqRes['matched']);
        if ($shouldCallAi) {
            $keyMap = [
                'openai' => (string)($secrets['openai'] ?? ''),
                'gemini' => (string)($secrets['gemini'] ?? ''),
                'anthropic' => (string)($secrets['anthropic'] ?? ''),
                'custom_openai' => (string)($secrets['custom_openai'] ?? ''),
            ];
            $apiKey = $keyMap[$providerChoice] ?? '';
            if ($apiKey !== '') {
                $sysPrompt = buildChatbotTrainingPrompt($chatbot, $db['cms'] ?? []);
                $aiOut = invokePhpAiProvider(
                    $providerChoice,
                    (string)($aiSettings['model'] ?? ''),
                    $apiKey,
                    (string)($aiSettings['customEndpoint'] ?? ''),
                    $sysPrompt,
                    $rawMessage,
                    $history,
                    (float)($aiSettings['temperature'] ?? 0.3),
                    (int)($aiSettings['maxTokens'] ?? 350)
                );
                if (!empty($aiOut['ok']) && trim((string)($aiOut['text'] ?? '')) !== '') {
                    $reply = trim((string)$aiOut['text']);
                    $usedProvider = $providerChoice;
                    $matched = true;
                }
            }
        }

        $db['chatbotQueryCount'] = (int)($db['chatbotQueryCount'] ?? 0) + 1;
        if (!isset($db['cms']['chatbot']['conversations']) || !is_array($db['cms']['chatbot']['conversations'])) {
            $db['cms']['chatbot']['conversations'] = [];
        }
        array_unshift($db['cms']['chatbot']['conversations'], [
            'id' => 'conv-' . time() . '-' . mt_rand(100, 999),
            'userQuery' => $rawMessage,
            'matchedFaqId' => $matchedFaqId,
            'botResponse' => mb_substr($reply, 0, 260),
            'timestamp' => date('c'),
            'matched' => (bool)$matched
        ]);
        $db['cms']['chatbot']['conversations'] = array_slice($db['cms']['chatbot']['conversations'], 0, 40);
        saveDb($db);

        sendJson([
            'success' => true,
            'data' => [
                'reply' => $reply,
                'provider' => $usedProvider,
                'matchedFaqId' => $matchedFaqId,
                'matched' => (bool)$matched
            ]
        ]);
    }

    // G. Authentication Endpoints
    if ($path === '/api/v1/auth/login' && $method === 'POST') {
        if (!file_exists($lockFile)) {
            sendJson(['success' => false, 'code' => 'NOT_INSTALLED', 'message' => 'Complete /install first.'], 503);
        }

        $secConfig = getSecurityConfig($db);
        $clientIp = getClientIp();
        if (!isIpAllowed($clientIp, $secConfig)) {
            sendJson(['success' => false, 'message' => 'Access restricted by Control Panel IP Allowlist (' . $clientIp . ').'], 403);
        }

        $body = getJsonBody();
        $loginId = trim((string)($body['identifier'] ?? ($body['username'] ?? ($body['email'] ?? ''))));
        $pass = (string)($body['password'] ?? '');
        $remember = !empty($body['remember']);

        if (!$loginId || !$pass) {
            sendJson(['success' => false, 'message' => 'Username/email and password are required.'], 422);
        }

        $attemptKey = md5($clientIp . '|' . strtolower($loginId));
        $attempts = loadLoginAttempts();
        $now = time();
        $entry = $attempts[$attemptKey] ?? ['count' => 0, 'lockedUntil' => 0];
        if (!empty($entry['lockedUntil']) && (int)$entry['lockedUntil'] > $now) {
            $minsLeft = max(1, (int)ceil(((int)$entry['lockedUntil'] - $now) / 60));
            sendJson([
                'success' => false,
                'message' => "Too many failed sign-in attempts. Locked for ~{$minsLeft} more minute(s)."
            ], 429);
        }

        $foundIdx = null;
        foreach (($db['users'] ?? []) as $idx => $u) {
            if (strcasecmp($u['username'] ?? '', $loginId) === 0 || strcasecmp($u['email'] ?? '', $loginId) === 0) {
                if (password_verify($pass, $u['passwordHash'] ?? '')) {
                    if (empty($u['active'])) {
                        sendJson(['success' => false, 'message' => 'This administrator account is currently suspended.'], 403);
                    }
                    $foundIdx = $idx;
                    break;
                }
            }
        }

        if ($foundIdx !== null) {
            if (isset($attempts[$attemptKey])) {
                unset($attempts[$attemptKey]);
                saveLoginAttempts($attempts);
            }
            $db['users'][$foundIdx]['lastLogin'] = date('Y-m-d H:i');
            $foundUser = $db['users'][$foundIdx];
            addActivityLog($db, $foundUser, 'Signed in to Control Panel', 'Authentication');
            saveDb($db);

            $token = createToken($foundUser['id'], $db['appSecret'] ?? 'kits_secret', $remember);
            setcookie('kits_session', $token, [
                'expires' => time() + ($remember ? 86400 * 14 : 86400 * 7),
                'path' => '/',
                'samesite' => 'Lax',
                'secure' => $isHttps,
                'httponly' => true
            ]);

            sendJson([
                'success' => true,
                'data' => [
                    'user' => serializeUser($db, $foundUser)
                ]
            ]);
        }

        // Record failed attempt against brute-force threshold
        $newCount = ((int)($entry['count'] ?? 0)) + 1;
        $lockedUntil = 0;
        if ($newCount >= $secConfig['maxLoginAttempts']) {
            $lockedUntil = $now + ($secConfig['lockoutDurationMinutes'] * 60);
            $sysActor = ['name' => $loginId, 'role' => 'Security Guard'];
            addActivityLog($db, $sysActor, "Brute-force lockout triggered for '{$loginId}'", 'Security');
            saveDb($db);
        }
        $attempts[$attemptKey] = ['count' => $newCount, 'lockedUntil' => $lockedUntil, 'updatedAt' => $now];
        saveLoginAttempts($attempts);

        sendJson(['success' => false, 'message' => 'Invalid username/email or password.'], 401);
    }

    if ($path === '/api/v1/auth/me') {
        $currentUser = getCurrentUser($db);
        if ($currentUser) {
            sendJson(['success' => true, 'data' => ['user' => $currentUser]]);
        }
        sendJson(['success' => false, 'message' => 'Unauthenticated.'], 401);
    }

    if ($path === '/api/v1/auth/logout') {
        setcookie('kits_session', '', ['expires' => time() - 3600, 'path' => '/']);
        sendJson(['success' => true, 'message' => 'Logged out successfully.']);
    }

    if ($path === '/api/v1/auth/forgot-password' && $method === 'POST') {
        sendJson([
            'success' => true,
            'message' => 'If an administrator account matches that email, password recovery instructions have been recorded in server logs or contact your Super Administrator.'
        ]);
    }

    if ($path === '/api/v1/auth/profile' && $method === 'PUT') {
        $authUser = requireAdminAuth($db);
        $body = getJsonBody();
        $name = trim((string)($body['name'] ?? ''));
        $email = trim((string)($body['email'] ?? ''));
        if (strlen($name) < 2 || strpos($email, '@') === false) {
            sendJson(['success' => false, 'message' => 'Valid name and email are required.'], 422);
        }
        foreach ($db['users'] as &$u) {
            if ($u['id'] !== $authUser['id'] && strcasecmp($u['email'], $email) === 0) {
                sendJson(['success' => false, 'message' => 'Email address is already in use.'], 422);
            }
        }
        unset($u);
        $updated = null;
        foreach ($db['users'] as &$u) {
            if ($u['id'] === $authUser['id']) {
                $u['name'] = $name;
                $u['email'] = $email;
                $updated = serializeUser($db, $u);
                break;
            }
        }
        unset($u);
        addActivityLog($db, $authUser, 'Updated personal profile', 'Authentication');
        saveDb($db);
        sendJson(['success' => true, 'message' => 'Profile updated.', 'data' => ['user' => $updated]]);
    }

    if ($path === '/api/v1/auth/change-password' && $method === 'PUT') {
        $authUser = requireAdminAuth($db);
        $body = getJsonBody();
        $cur = (string)($body['currentPassword'] ?? '');
        $newPass = (string)($body['password'] ?? '');
        $confPass = (string)($body['password_confirmation'] ?? '');

        $rawUserIdx = null;
        foreach ($db['users'] as $idx => $u) {
            if ($u['id'] === $authUser['id']) {
                $rawUserIdx = $idx;
                break;
            }
        }
        if ($rawUserIdx === null || !password_verify($cur, $db['users'][$rawUserIdx]['passwordHash'] ?? '')) {
            sendJson(['success' => false, 'message' => 'Current password is incorrect.'], 422);
        }
        if ($newPass !== $confPass) {
            sendJson(['success' => false, 'message' => 'New password and confirmation do not match.'], 422);
        }
        $policyErr = validatePasswordAgainstPolicy($newPass, getSecurityConfig($db));
        if ($policyErr !== null) {
            sendJson(['success' => false, 'message' => $policyErr], 422);
        }

        $db['users'][$rawUserIdx]['passwordHash'] = password_hash($newPass, PASSWORD_DEFAULT);
        addActivityLog($db, $authUser, 'Changed personal password', 'Authentication');
        saveDb($db);
        sendJson(['success' => true, 'message' => 'Password changed successfully.']);
    }

    // H. Protected Admin Control Panel Endpoints
    if (strpos($path, '/api/v1/admin/') === 0) {
        if (!file_exists($lockFile)) {
            sendJson(['success' => false, 'code' => 'NOT_INSTALLED', 'message' => 'Complete /install first.'], 503);
        }
        $secConfig = getSecurityConfig($db);
        $clientIp = getClientIp();
        if (!isIpAllowed($clientIp, $secConfig)) {
            sendJson(['success' => false, 'message' => 'Admin access restricted by IP Allowlist (' . $clientIp . ').'], 403);
        }
        $authUser = requireAdminAuth($db);

        if ($path === '/api/v1/admin/security/status' && $method === 'GET') {
            $attempts = loadLoginAttempts();
            $now = time();
            $lockedCount = 0;
            foreach ($attempts as $entry) {
                if (!empty($entry['lockedUntil']) && (int)$entry['lockedUntil'] > $now) {
                    $lockedCount++;
                }
            }
            sendJson([
                'success' => true,
                'data' => [
                    'clientIp' => $clientIp,
                    'isHttps' => $isHttps,
                    'runtimeVersion' => 'PHP ' . PHP_VERSION,
                    'installLocked' => file_exists($lockFile),
                    'dataFileProtected' => file_exists($dbFile),
                    'lockedAccountsCount' => $lockedCount
                ]
            ]);
        }

        if ($path === '/api/v1/admin/security/unlock-attempts' && $method === 'POST') {
            saveLoginAttempts([]);
            addActivityLog($db, $authUser, 'Cleared temporary brute-force login lockouts', 'Security');
            saveDb($db);
            sendJson(['success' => true, 'message' => 'All brute-force lockouts cleared.']);
        }

        if ($path === '/api/v1/admin/chatbot/test' && $method === 'POST') {
            $body = getJsonBody();
            $testMsg = trim((string)($body['message'] ?? 'Hello'));
            $draftSettings = is_array($body['draftSettings'] ?? null) ? $body['draftSettings'] : [];
            $mergedChatbot = array_merge($db['cms']['chatbot'] ?? [], $draftSettings);
            $mergedAi = is_array($mergedChatbot['aiSettings'] ?? null) ? $mergedChatbot['aiSettings'] : [];
            $provider = (string)($mergedAi['provider'] ?? 'faq_only');

            if ($provider === 'faq_only') {
                $faqRes = resolvePhpChatbotFaq($testMsg, $mergedChatbot, $db['cms']['settings']['contact'] ?? []);
                sendJson([
                    'success' => true,
                    'data' => [
                        'reply' => $faqRes['reply'],
                        'provider' => $faqRes['matched'] ? 'faq' : 'fallback',
                        'matchedFaqId' => $faqRes['faqId'],
                        'matched' => $faqRes['matched']
                    ]
                ]);
            }

            $secrets = is_array($db['chatbotSecrets'] ?? null) ? $db['chatbotSecrets'] : [];
            $apiKeyMap = [
                'openai' => !empty($mergedAi['openaiApiKey']) ? (string)$mergedAi['openaiApiKey'] : (string)($secrets['openai'] ?? ''),
                'gemini' => !empty($mergedAi['geminiApiKey']) ? (string)$mergedAi['geminiApiKey'] : (string)($secrets['gemini'] ?? ''),
                'anthropic' => !empty($mergedAi['anthropicApiKey']) ? (string)$mergedAi['anthropicApiKey'] : (string)($secrets['anthropic'] ?? ''),
                'custom_openai' => !empty($mergedAi['customApiKey']) ? (string)$mergedAi['customApiKey'] : (string)($secrets['custom_openai'] ?? ''),
            ];
            $apiKey = $apiKeyMap[$provider] ?? '';
            $sysPrompt = buildChatbotTrainingPrompt($mergedChatbot, $db['cms'] ?? []);
            $aiOut = invokePhpAiProvider(
                $provider,
                (string)($mergedAi['model'] ?? ''),
                $apiKey,
                (string)($mergedAi['customEndpoint'] ?? ''),
                $sysPrompt,
                $testMsg,
                [],
                (float)($mergedAi['temperature'] ?? 0.3),
                (int)($mergedAi['maxTokens'] ?? 350)
            );
            if (!empty($aiOut['ok'])) {
                sendJson([
                    'success' => true,
                    'data' => [
                        'reply' => $aiOut['text'],
                        'provider' => $provider,
                        'matched' => true
                    ]
                ]);
            }
            sendJson([
                'success' => false,
                'message' => 'AI provider error: ' . ($aiOut['error'] ?? 'Unknown error')
            ], 422);
        }

        if ($path === '/api/v1/admin/bootstrap' && $method === 'GET') {
            $cms = $db['cms'] ?? [];
            $cms['chatbot'] = sanitizeChatbotPublic($cms['chatbot'] ?? []);
            $cms['users'] = array_map(function($u) use ($db) {
                return serializeUser($db, $u);
            }, $db['users'] ?? []);
            $cms['installed'] = file_exists($lockFile);
            $cms['runtimeConfig'] = [
                'adminLoginPath' => $db['adminLoginPath'] ?? '/admin-login',
                'adminPanelPath' => $db['adminPanelPath'] ?? '/control-panel'
            ];
            sendJson(['success' => true, 'data' => $cms]);
        }

        if ($path === '/api/v1/admin/dashboard' && $method === 'GET') {
            $cms = $db['cms'] ?? [];
            $enquiries = $cms['enquiries'] ?? [];
            $pages = $cms['pages'] ?? [];
            $news = $cms['newsEvents'] ?? [];
            $media = $cms['media'] ?? [];
            $faqs = $cms['chatbot']['faqs'] ?? [];
            $notifs = $cms['notifications'] ?? [];

            $newEnq = 0;
            $convEnq = 0;
            $progCounts = [];
            $monthCounts = [];

            foreach ($enquiries as $e) {
                $st = $e['status'] ?? 'New';
                if ($st === 'New') $newEnq++;
                if ($st === 'Converted') $convEnq++;

                $pr = $e['interestedProgram'] ?? 'B.Pharmacy';
                $progCounts[$pr] = ($progCounts[$pr] ?? 0) + 1;

                $m = !empty($e['createdAt']) ? substr((string)$e['createdAt'], 0, 7) : date('Y-m');
                $monthCounts[$m] = ($monthCounts[$m] ?? 0) + 1;
            }

            $monthlyTrend = [];
            foreach ($monthCounts as $m => $c) {
                $monthlyTrend[] = ['month' => $m, 'enquiries' => $c];
            }

            $programBreakdown = [];
            foreach ($progCounts as $pr => $cnt) {
                $programBreakdown[] = ['program' => $pr, 'count' => $cnt];
            }

            $pubPages = count(array_filter($pages, function($p) {
                return ($p['status'] ?? '') === 'published';
            }));
            $enabledFaqs = count(array_filter($faqs, function($f) {
                return !empty($f['enabled']);
            }));
            $unreadNotifs = count(array_filter($notifs, function($n) {
                return empty($n['read']);
            }));

            sendJson([
                'success' => true,
                'data' => [
                    'kpis' => [
                        'totalEnquiries' => count($enquiries),
                        'newEnquiries' => $newEnq,
                        'convertedEnquiries' => $convEnq,
                        'publishedPages' => $pubPages,
                        'totalPages' => count($pages),
                        'mediaCount' => count($media),
                        'newsCount' => count($news),
                        'faqCount' => $enabledFaqs,
                        'chatbotTotalQueries' => (int)($db['chatbotQueryCount'] ?? 0),
                        'unreadNotifications' => $unreadNotifs
                    ],
                    'monthlyTrend' => $monthlyTrend,
                    'programBreakdown' => $programBreakdown
                ]
            ]);
        }

        if ($path === '/api/v1/admin/install-info' && $method === 'GET') {
            sendJson([
                'success' => true,
                'data' => [
                    'installed' => file_exists($lockFile),
                    'appVersion' => $db['appVersion'] ?? '2.0.0',
                    'installedAt' => $db['installedAt'] ?: date('Y-m-d H:i:s'),
                    'installedByEmail' => $db['installedByEmail'] ?? ($authUser['email'] ?? ''),
                    'adminLoginPath' => $db['adminLoginPath'] ?? '/admin-login',
                    'adminPanelPath' => $db['adminPanelPath'] ?? '/control-panel',
                    'phpVersion' => 'PHP ' . PHP_VERSION,
                    'databaseHost' => ($db['databaseConfig']['host'] ?? 'localhost') . ':' . ($db['databaseConfig']['port'] ?? 3306),
                    'databaseName' => $db['databaseConfig']['database'] ?: 'kits_pharmacy_cms'
                ]
            ]);
        }

        // Media Upload, Update & Delete
        if ($path === '/api/v1/admin/media' && $method === 'POST') {
            if (!isset($_FILES['file']) || ($_FILES['file']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
                sendJson(['success' => false, 'message' => 'No valid media file uploaded.'], 422);
            }
            $origName = basename($_FILES['file']['name']);
            $ext = strtolower(pathinfo($origName, PATHINFO_EXTENSION));
            $allowedExt = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'pdf', 'mp4'];
            if (!in_array($ext, $allowedExt, true)) {
                sendJson(['success' => false, 'message' => 'Unsupported file format.'], 422);
            }

            $folder = normalizeMediaFolder($_POST['folder'] ?? 'Campus');
            $targetDir = $uploadsDir . '/' . $folder;
            if (!is_dir($targetDir)) {
                @mkdir($targetDir, 0755, true);
            }
            $safeName = time() . '-' . bin2hex(random_bytes(4)) . '.' . $ext;
            $destPath = $targetDir . '/' . $safeName;
            if (!@move_uploaded_file($_FILES['file']['tmp_name'], $destPath)) {
                sendJson(['success' => false, 'message' => 'Unable to store uploaded file on server.'], 500);
            }

            $bytes = (int)$_FILES['file']['size'];
            $fileSize = $bytes > 1048576
                ? number_format($bytes / 1048576, 2) . ' MB'
                : max(1, (int)round($bytes / 1024)) . ' KB';

            $newItem = [
                'id' => 'med-' . time() . '-' . substr(bin2hex(random_bytes(2)), 0, 4),
                'title' => trim((string)($_POST['title'] ?? $origName)) ?: $origName,
                'altText' => trim((string)($_POST['altText'] ?? $origName)) ?: $origName,
                'type' => $ext === 'pdf' ? 'pdf' : ($ext === 'mp4' ? 'video' : 'image'),
                'folder' => $folder,
                'url' => '/uploads/' . $folder . '/' . $safeName,
                'fileSize' => $fileSize,
                'uploadedAt' => date('Y-m-d')
            ];
            array_unshift($db['cms']['media'], $newItem);
            addActivityLog($db, $authUser, 'Uploaded media "' . $newItem['title'] . '"', 'Media');
            saveDb($db);
            sendJson(['success' => true, 'message' => 'File uploaded.', 'data' => $newItem], 201);
        }

        if (preg_match('#^/api/v1/admin/media/([^/]+)$#', $path, $m)) {
            $medId = urldecode($m[1]);
            if ($method === 'PUT') {
                $body = getJsonBody();
                foreach ($db['cms']['media'] as &$item) {
                    if (($item['id'] ?? '') === $medId) {
                        if (isset($body['title'])) $item['title'] = $body['title'];
                        if (isset($body['altText'])) $item['altText'] = $body['altText'];
                        if (isset($body['folder'])) $item['folder'] = normalizeMediaFolder($body['folder']);
                        saveDb($db);
                        sendJson(['success' => true, 'message' => 'Media metadata updated.']);
                    }
                }
                unset($item);
                sendJson(['success' => false, 'message' => 'Media asset not found.'], 404);
            }
            if ($method === 'DELETE') {
                $found = null;
                $filtered = [];
                foreach ($db['cms']['media'] as $item) {
                    if (($item['id'] ?? '') === $medId) {
                        $found = $item;
                    } else {
                        $filtered[] = $item;
                    }
                }
                if (!$found) {
                    sendJson(['success' => false, 'message' => 'Media asset not found.'], 404);
                }
                if (!empty($found['url']) && strpos($found['url'], '/uploads/') === 0) {
                    $disk = $rootDir . $found['url'];
                    if (file_exists($disk) && is_file($disk)) @unlink($disk);
                }
                $db['cms']['media'] = $filtered;
                addActivityLog($db, $authUser, 'Deleted media "' . ($found['title'] ?? $medId) . '"', 'Media');
                saveDb($db);
                sendJson(['success' => true, 'message' => 'Media asset deleted.']);
            }
        }

        // Pages Single-Item CRUD
        if ($path === '/api/v1/admin/pages' && $method === 'POST') {
            $page = getJsonBody();
            array_unshift($db['cms']['pages'], $page);
            addActivityLog($db, $authUser, 'Created page "' . ($page['title'] ?? 'Untitled') . '"', 'Pages');
            saveDb($db);
            sendJson(['success' => true, 'data' => $page], 201);
        }

        if (preg_match('#^/api/v1/admin/pages/([^/]+)$#', $path, $m)) {
            $pageId = urldecode($m[1]);
            if ($method === 'PUT') {
                $body = getJsonBody();
                $found = false;
                foreach ($db['cms']['pages'] as $idx => $p) {
                    if (($p['id'] ?? '') === $pageId) {
                        $db['cms']['pages'][$idx] = $body;
                        $found = true;
                        break;
                    }
                }
                if (!$found) {
                    array_unshift($db['cms']['pages'], $body);
                }
                addActivityLog($db, $authUser, 'Updated page "' . ($body['title'] ?? $pageId) . '"', 'Pages');
                saveDb($db);
                sendJson(['success' => true, 'data' => $body]);
            }
            if ($method === 'DELETE') {
                $target = null;
                $filtered = [];
                foreach ($db['cms']['pages'] as $p) {
                    if (($p['id'] ?? '') === $pageId) {
                        $target = $p;
                    } else {
                        $filtered[] = $p;
                    }
                }
                if ($target && !empty($target['isSystemRoute'])) {
                    sendJson(['success' => false, 'message' => 'Core system pages cannot be deleted.'], 422);
                }
                $db['cms']['pages'] = $filtered;
                addActivityLog($db, $authUser, 'Deleted page "' . ($target['title'] ?? $pageId) . '"', 'Pages');
                saveDb($db);
                sendJson(['success' => true, 'message' => 'Page deleted.']);
            }
        }

        // Enquiries Read, Export CSV, and Update
        if ($path === '/api/v1/admin/enquiries' && $method === 'GET') {
            sendJson(['success' => true, 'data' => $db['cms']['enquiries'] ?? []]);
        }

        if ($path === '/api/v1/admin/enquiries/export' && $method === 'GET') {
            $headers = ['Reference', 'Student Name', 'Parent Name', 'Mobile', 'Email', 'Program', 'Qualification', 'City', 'State', 'Status', 'Follow-Up Date', 'Submitted At'];
            header('Content-Type: text/csv; charset=UTF-8');
            header('Content-Disposition: attachment; filename="kits-admission-enquiries-' . date('Y-m-d') . '.csv"');
            $out = fopen('php://output', 'w');
            fputcsv($out, $headers);
            foreach (($db['cms']['enquiries'] ?? []) as $e) {
                fputcsv($out, [
                    $e['id'] ?? '',
                    $e['studentName'] ?? '',
                    $e['parentName'] ?? '',
                    $e['mobile'] ?? ($e['phone'] ?? ''),
                    $e['email'] ?? '',
                    $e['interestedProgram'] ?? '',
                    $e['qualification'] ?? '',
                    $e['city'] ?? '',
                    $e['state'] ?? '',
                    $e['status'] ?? 'New',
                    $e['followUpDate'] ?? '',
                    $e['createdAt'] ?? ''
                ]);
            }
            fclose($out);
            exit;
        }

        if (preg_match('#^/api/v1/admin/enquiries/([^/]+)$#', $path, $m) && $method === 'PUT') {
            $enqId = urldecode($m[1]);
            $body = getJsonBody();
            $updated = false;
            foreach ($db['cms']['enquiries'] as &$e) {
                if (($e['id'] ?? '') === $enqId) {
                    if (isset($body['status'])) $e['status'] = $body['status'];
                    if (isset($body['notes'])) $e['notes'] = $body['notes'];
                    if (isset($body['followUpDate'])) $e['followUpDate'] = $body['followUpDate'];
                    $updated = true;
                    break;
                }
            }
            unset($e);
            if (!$updated) {
                sendJson(['success' => false, 'message' => 'Enquiry not found.'], 404);
            }
            addActivityLog($db, $authUser, "Updated enquiry {$enqId}", 'Enquiries');
            saveDb($db);
            sendJson(['success' => true, 'message' => 'Enquiry updated.']);
        }

        // Users & Roles Management
        if ($path === '/api/v1/admin/users' && $method === 'POST') {
            $body = getJsonBody();
            $name = trim((string)($body['name'] ?? ''));
            $username = trim((string)($body['username'] ?? ''));
            $email = trim((string)($body['email'] ?? ''));
            $password = (string)($body['password'] ?? '');
            if (!$name || !$username || !$email || strlen($password) < 8) {
                sendJson(['success' => false, 'message' => 'Valid name, username, email, and 8+ character password required.'], 422);
            }
            foreach ($db['users'] as $u) {
                if (strcasecmp($u['username'] ?? '', $username) === 0 || strcasecmp($u['email'] ?? '', $email) === 0) {
                    sendJson(['success' => false, 'message' => 'Username or email already exists.'], 422);
                }
            }
            $newUser = [
                'id' => 'usr-' . time(),
                'name' => $name,
                'username' => $username,
                'email' => $email,
                'passwordHash' => password_hash($password, PASSWORD_DEFAULT),
                'role' => $body['role'] ?? 'Content Editor',
                'active' => isset($body['active']) ? (bool)$body['active'] : true,
                'lastLogin' => 'Never'
            ];
            array_unshift($db['users'], $newUser);
            addActivityLog($db, $authUser, "Created admin user {$username} ({$newUser['role']})", 'Users');
            saveDb($db);
            sendJson(['success' => true, 'message' => 'User created.', 'data' => serializeUser($db, $newUser)], 201);
        }

        if (preg_match('#^/api/v1/admin/users/([^/]+)$#', $path, $m)) {
            $userId = urldecode($m[1]);
            if ($method === 'PUT') {
                $body = getJsonBody();
                $found = false;
                foreach ($db['users'] as &$u) {
                    if (($u['id'] ?? '') === $userId) {
                        if ($userId === $authUser['id'] && isset($body['active']) && !$body['active']) {
                            sendJson(['success' => false, 'message' => 'You cannot suspend your own active session.'], 422);
                        }
                        if (!empty($body['name'])) $u['name'] = trim($body['name']);
                        if (!empty($body['email'])) $u['email'] = trim($body['email']);
                        if (!empty($body['role'])) $u['role'] = $body['role'];
                        if (isset($body['active'])) $u['active'] = (bool)$body['active'];
                        if (!empty($body['password']) && strlen($body['password']) >= 8) {
                            $u['passwordHash'] = password_hash($body['password'], PASSWORD_DEFAULT);
                        }
                        $found = true;
                        addActivityLog($db, $authUser, 'Updated admin user ' . ($u['username'] ?? $userId), 'Users');
                        break;
                    }
                }
                unset($u);
                if (!$found) sendJson(['success' => false, 'message' => 'User not found.'], 404);
                saveDb($db);
                sendJson(['success' => true, 'message' => 'User updated.']);
            }
            if ($method === 'DELETE') {
                if ($userId === $authUser['id']) {
                    sendJson(['success' => false, 'message' => 'You cannot delete your own account.'], 422);
                }
                $filtered = [];
                $deletedName = $userId;
                foreach ($db['users'] as $u) {
                    if (($u['id'] ?? '') === $userId) {
                        $deletedName = $u['username'] ?? $userId;
                    } else {
                        $filtered[] = $u;
                    }
                }
                $db['users'] = $filtered;
                addActivityLog($db, $authUser, "Deleted admin user {$deletedName}", 'Users');
                saveDb($db);
                sendJson(['success' => true, 'message' => 'User deleted.']);
            }
        }

        if (preg_match('#^/api/v1/admin/roles/([^/]+)$#', $path, $m) && $method === 'PUT') {
            $roleId = urldecode($m[1]);
            $body = getJsonBody();
            foreach ($db['cms']['roles'] as &$role) {
                if (($role['id'] ?? '') === $roleId) {
                    if (($role['name'] ?? '') === 'Super Administrator') {
                        sendJson(['success' => false, 'message' => 'Super Administrator permissions cannot be restricted.'], 422);
                    }
                    if (isset($body['permissions']) && is_array($body['permissions'])) {
                        $role['permissions'] = $body['permissions'];
                    }
                    addActivityLog($db, $authUser, 'Updated permissions for ' . ($role['name'] ?? $roleId), 'Roles');
                    saveDb($db);
                    sendJson(['success' => true, 'message' => 'Role permissions updated.']);
                }
            }
            unset($role);
            sendJson(['success' => false, 'message' => 'Role not found.'], 404);
        }

        // Mark all notifications read
        if ($path === '/api/v1/admin/notifications/read-all' && $method === 'POST') {
            foreach ($db['cms']['notifications'] as &$n) {
                $n['read'] = true;
            }
            unset($n);
            saveDb($db);
            sendJson(['success' => true, 'message' => 'Notifications marked read.']);
        }

        // Dedicated Module Sync Endpoints (100% Parity with cmsService.ts)
        if ($method === 'PUT' || $method === 'POST') {
            $body = getJsonBody();
            $subPath = preg_replace('#^/api/v1/admin/#', '', $path);

            $savedLabel = null;
            switch ($subPath) {
                case 'appearance':
                    $db['cms']['appearance'] = $body;
                    $savedLabel = 'Appearance';
                    break;
                case 'header':
                    $db['cms']['header'] = $body;
                    $savedLabel = 'Header';
                    break;
                case 'footer':
                    $db['cms']['footer'] = $body;
                    $savedLabel = 'Footer';
                    break;
                case 'menus':
                    $db['cms']['navigation'] = $body['items'] ?? [];
                    $savedLabel = 'Navigation';
                    break;
                case 'sliders':
                    $db['cms']['sliders'] = $body['sliders'] ?? [];
                    $savedLabel = 'Sliders';
                    break;
                case 'banners':
                    $db['cms']['banners'] = $body['banners'] ?? [];
                    $savedLabel = 'Banners';
                    break;
                case 'programs':
                    $db['cms']['programs'] = $body['programs'] ?? [];
                    $savedLabel = 'Programs';
                    break;
                case 'departments':
                    $db['cms']['departments'] = $body['departments'] ?? [];
                    $savedLabel = 'Departments';
                    break;
                case 'faculty':
                    $db['cms']['faculty'] = $body['faculty'] ?? [];
                    $savedLabel = 'Faculty';
                    break;
                case 'admissions-settings':
                    $db['cms']['settings']['admissionsConfig'] = $body;
                    $savedLabel = 'Admissions';
                    break;
                case 'news-events':
                case 'news':
                    $db['cms']['newsEvents'] = $body['newsEvents'] ?? [];
                    $savedLabel = 'News & Events';
                    break;
                case 'modules/achievements':
                case 'achievements':
                    $db['cms']['achievements'] = $body['items'] ?? ($body['achievements'] ?? []);
                    $savedLabel = 'Achievements';
                    break;
                case 'modules/placements':
                case 'placements':
                    $db['cms']['placements'] = $body['items'] ?? ($body['placements'] ?? []);
                    $savedLabel = 'Placements';
                    break;
                case 'modules/campus-life':
                case 'campus-life':
                    $db['cms']['campusLife'] = $body['items'] ?? ($body['campusLife'] ?? []);
                    $savedLabel = 'Campus Life';
                    break;
                case 'modules/gallery':
                case 'gallery':
                    $db['cms']['gallery'] = $body['items'] ?? ($body['gallery'] ?? []);
                    $savedLabel = 'Gallery';
                    break;
                case 'modules/testimonials':
                case 'testimonials':
                    $db['cms']['testimonials'] = $body['items'] ?? ($body['testimonials'] ?? []);
                    $savedLabel = 'Testimonials';
                    break;
                case 'modules/downloads':
                case 'downloads':
                    $db['cms']['downloads'] = $body['items'] ?? ($body['downloads'] ?? []);
                    $savedLabel = 'Downloads';
                    break;
                case 'chatbot/settings':
                    $aiIn = is_array($body['aiSettings'] ?? null) ? $body['aiSettings'] : [];
                    $secrets = is_array($db['chatbotSecrets'] ?? null) ? $db['chatbotSecrets'] : [];
                    if (!empty($aiIn['clearOpenAiKey'])) unset($secrets['openai']);
                    if (!empty($aiIn['clearGeminiKey'])) unset($secrets['gemini']);
                    if (!empty($aiIn['clearAnthropicKey'])) unset($secrets['anthropic']);
                    if (!empty($aiIn['clearCustomKey'])) unset($secrets['custom_openai']);
                    if (!empty($aiIn['openaiApiKey'])) $secrets['openai'] = trim((string)$aiIn['openaiApiKey']);
                    if (!empty($aiIn['geminiApiKey'])) $secrets['gemini'] = trim((string)$aiIn['geminiApiKey']);
                    if (!empty($aiIn['anthropicApiKey'])) $secrets['anthropic'] = trim((string)$aiIn['anthropicApiKey']);
                    if (!empty($aiIn['customApiKey'])) $secrets['custom_openai'] = trim((string)$aiIn['customApiKey']);
                    $db['chatbotSecrets'] = $secrets;
                    if (!empty($aiIn)) {
                        $aiIn['hasOpenAiKey'] = !empty($secrets['openai']);
                        $aiIn['hasGeminiKey'] = !empty($secrets['gemini']);
                        $aiIn['hasAnthropicKey'] = !empty($secrets['anthropic']);
                        $aiIn['hasCustomKey'] = !empty($secrets['custom_openai']);
                        unset(
                            $aiIn['openaiApiKey'],
                            $aiIn['geminiApiKey'],
                            $aiIn['anthropicApiKey'],
                            $aiIn['customApiKey'],
                            $aiIn['clearOpenAiKey'],
                            $aiIn['clearGeminiKey'],
                            $aiIn['clearAnthropicKey'],
                            $aiIn['clearCustomKey']
                        );
                        $body['aiSettings'] = $aiIn;
                    }
                    $db['cms']['chatbot'] = array_merge($db['cms']['chatbot'] ?? [], $body);
                    $savedLabel = 'Chatbot Settings';
                    break;
                case 'chatbot/faqs':
                    if (!isset($db['cms']['chatbot']) || !is_array($db['cms']['chatbot'])) {
                        $db['cms']['chatbot'] = [];
                    }
                    $db['cms']['chatbot']['faqs'] = $body['faqs'] ?? [];
                    $savedLabel = 'Chatbot FAQs';
                    break;
                case 'seo':
                    $db['cms']['seo'] = $body;
                    $savedLabel = 'SEO';
                    break;
                case 'settings':
                    $db['cms']['settings'] = $body;
                    $savedLabel = 'Settings';
                    break;
                case 'forms':
                    $db['cms']['forms'] = $body['forms'] ?? [];
                    $savedLabel = 'Forms';
                    break;
            }

            if ($savedLabel !== null) {
                addActivityLog($db, $authUser, "Updated {$savedLabel}", $savedLabel);
                saveDb($db);
                sendJson(['success' => true, 'message' => "{$savedLabel} saved successfully."]);
            }
        }

        sendJson(['success' => true, 'message' => 'Operation completed.']);
    }

    sendJson(['success' => false, 'message' => 'API endpoint not found.'], 404);
}

// -----------------------------------------------------------------------------
// 2. SEO SITEMAP & ROBOTS.TXT
// -----------------------------------------------------------------------------
$protoHost = ($isHttps ? 'https' : 'http') . '://' . ($_SERVER['HTTP_HOST'] ?? 'localhost');

if ($path === '/sitemap.xml') {
    header('Content-Type: application/xml; charset=UTF-8');
    echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
    echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
    $routes = ['/', '/about', '/academics', '/academics/programs', '/admissions', '/departments', '/faculty', '/campus-life', '/gallery', '/placements', '/achievements', '/news', '/downloads', '/contact'];
    foreach ($routes as $r) {
        echo "  <url>\n    <loc>{$protoHost}{$r}</loc>\n    <changefreq>weekly</changefreq>\n  </url>\n";
    }
    echo '</urlset>';
    exit;
}

if ($path === '/robots.txt') {
    $db = loadDb();
    $loginDisallow = $db['adminLoginPath'] ?? '/admin-login';
    $panelDisallow = $db['adminPanelPath'] ?? '/control-panel';
    header('Content-Type: text/plain; charset=UTF-8');
    echo "User-agent: *\nAllow: /\nDisallow: {$loginDisallow}\nDisallow: {$panelDisallow}/\nDisallow: /install\nDisallow: /api/\n\nSitemap: {$protoHost}/sitemap.xml\n";
    exit;
}

// -----------------------------------------------------------------------------
// 3. STATIC ASSETS & MEDIA SERVING (/assets/*, /uploads/*, /src/assets/*)
// -----------------------------------------------------------------------------
if (strpos($path, '/assets/') === 0 || strpos($path, '/uploads/') === 0 || strpos($path, '/src/assets/') === 0) {
    $cleanRel = str_replace('..', '', $path);
    $candidates = [
        $rootDir . $cleanRel,
        $rootDir . '/dist' . $cleanRel
    ];
    $filePath = null;
    foreach ($candidates as $cand) {
        if (file_exists($cand) && is_file($cand)) {
            $filePath = $cand;
            break;
        }
    }

    if ($filePath) {
        $ext = strtolower(pathinfo($filePath, PATHINFO_EXTENSION));
        $mimes = [
            'js' => 'application/javascript; charset=UTF-8',
            'css' => 'text/css; charset=UTF-8',
            'svg' => 'image/svg+xml',
            'png' => 'image/png',
            'jpg' => 'image/jpeg',
            'jpeg' => 'image/jpeg',
            'webp' => 'image/webp',
            'gif' => 'image/gif',
            'ico' => 'image/x-icon',
            'woff' => 'font/woff',
            'woff2' => 'font/woff2',
            'ttf' => 'font/ttf',
            'pdf' => 'application/pdf',
            'mp4' => 'video/mp4',
            'json' => 'application/json; charset=UTF-8'
        ];
        header('Content-Type: ' . ($mimes[$ext] ?? 'application/octet-stream'));
        header('Cache-Control: public, max-age=31536000, immutable');
        readfile($filePath);
        exit;
    }
    http_response_code(404);
    sendJson(['success' => false, 'message' => 'Asset file not found.'], 404);
}

// -----------------------------------------------------------------------------
// 4. REACT 19 SPA FRONTEND DELIVERY
// -----------------------------------------------------------------------------
$db = loadDb();
$adminLoginPrefix = preg_quote(ltrim($db['adminLoginPath'] ?? '/admin-login', '/'), '#');
$adminPanelPrefix = preg_quote(ltrim($db['adminPanelPath'] ?? '/control-panel', '/'), '#');
if (preg_match("#^/({$adminLoginPrefix}|{$adminPanelPrefix}|install|forgot-password|reset-password)#", $path)) {
    header('X-Robots-Tag: noindex, nofollow, noarchive');
}

$compiledHtml = $rootDir . '/dist/index.html';
if (!file_exists($compiledHtml)) {
    $compiledHtml = $rootDir . '/index.html';
}

if (file_exists($compiledHtml)) {
    $html = @file_get_contents($compiledHtml);
    if ($html !== false) {
        $isInstalled = file_exists($lockFile);
        $initialPayload = [
            'installed' => $isInstalled,
            'runtimeConfig' => [
                'adminLoginPath' => $db['adminLoginPath'] ?? '/admin-login',
                'adminPanelPath' => $db['adminPanelPath'] ?? '/control-panel'
            ],
            'data' => $isInstalled ? buildPublicBootstrapData($db) : null
        ];
        $encoded = json_encode($initialPayload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT);
        if ($encoded) {
            $inject = '<script>window.__KITS_INITIAL_DATA__=' . $encoded . ';</script></head>';
            $html = str_replace('</head>', $inject, $html);
        }
        header('Content-Type: text/html; charset=UTF-8');
        header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
        header('Pragma: no-cache');
        echo $html;
        exit;
    }
}

http_response_code(500);
echo "<h1>KITS College of Pharmacy for Women</h1><p>Website is loading. Please refresh in a moment.</p>";
exit;
