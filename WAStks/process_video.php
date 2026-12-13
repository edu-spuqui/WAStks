<?php
// process_video.php
header('Content-Type: application/json');
set_time_limit(60);

$origName = (string)($_FILES['videoClip']['name']);
$uploadedSize = (int)($_FILES['videoClip']['size'] ?? 0);
$rawSourceName = (string)($_POST['sourceName']);
// Truncate everything after a 4-digit year (1900-2099)
$shortStem = preg_replace('/\b(19\d{2}|20\d{2})\b.*/', '$1', $rawSourceName);
// Keep letters, numbers, spaces, dots, underscores, and hyphens; collapse repeated spaces
$safeStem = preg_replace('/[^A-Za-z0-9._ -]+/', '', $shortStem);
$safeStem = preg_replace('/\s+/', ' ', $safeStem);
$safeStem = trim($safeStem, " ._-");
if (strlen($safeStem) > 44) {
    $safeStem = rtrim(substr($safeStem, 0, 44), " ._-");
}

$logDir = __DIR__ . '/temp/logs/';
$mp4Dir = __DIR__ . '/temp/mp4/';
$pngBaseDir = __DIR__ . '/temp/png/';
if (!is_dir($logDir)) { mkdir($logDir, 0777, true); }
if (!is_dir($mp4Dir)) { mkdir($mp4Dir, 0777, true); }
if (!is_dir($pngBaseDir)) { mkdir($pngBaseDir, 0777, true); }

$debugLogFile = $logDir . $safeStem . '.log';

function writeDebugLog($msg) {
    global $debugLogFile;
    file_put_contents($debugLogFile, "[" . date('H:i:s') . "] " . $msg . "\n", FILE_APPEND);
}

writeDebugLog("Request received.");

if (!isset($_FILES['videoClip']) || !is_array($_FILES['videoClip'])) {
    writeDebugLog("ERROR: Missing videoClip upload.");
    echo json_encode(['success' => false, 'error' => 'Missing videoClip upload.']);
    exit;
}

$uploadErr = (int)($_FILES['videoClip']['error'] ?? UPLOAD_ERR_NO_FILE);
if ($uploadErr !== UPLOAD_ERR_OK) {
    writeDebugLog("ERROR: Upload failed with code $uploadErr.");
    echo json_encode(['success' => false, 'error' => 'Video clip upload failed (code ' . $uploadErr . ').']);
    exit;
}

$startTime = max(0.0, floatval($_POST['startTime'] ?? 0));
$rawEndTime = floatval($_POST['endTime'] ?? ($startTime + 5.0));
$endTime = max($startTime, $rawEndTime);
$duration = min(max(0.1, $endTime - $startTime), 5.0);

$framingMode = (($_POST['framingMode'] ?? 'zoom') === 'letterbox') ? 'letterbox' : 'zoom';

$useColorKey = filter_var($_POST['useColorKey'] ?? false, FILTER_VALIDATE_BOOLEAN);
$rawColorHex = trim((string)($_POST['colorKeyHex'] ?? '#00ff00'));
if (preg_match('/^#?([0-9a-fA-F]{6})$/', $rawColorHex, $matches)) {
    $colorKeyHex = strtolower($matches[1]);
} else {
    $colorKeyHex = '00ff00';
}

$rawMask = $_POST['mask'] ?? null;
if (is_string($rawMask) && $rawMask !== '') {
    $decodedMask = json_decode($rawMask, true);
    $maskData = is_array($decodedMask) ? $decodedMask : [];
} elseif (is_array($rawMask)) {
    $maskData = $rawMask;
} else {
    $maskData = [];
}

$maskX = isset($maskData['x']) ? intval($maskData['x']) : null;
$maskY = isset($maskData['y']) ? intval($maskData['y']) : null;
$maskSize = isset($maskData['size']) ? intval($maskData['size']) : null;
$maskVidW = isset($maskData['videoWidth']) ? intval($maskData['videoWidth']) : null;
$maskVidH = isset($maskData['videoHeight']) ? intval($maskData['videoHeight']) : null;

writeDebugLog("Uploaded Clip: $origName ($uploadedSize bytes), Source Stem: $safeStem, Range: $startTime to $endTime (Duration: {$duration}s), Mode: $framingMode");

$ext = strtolower(pathinfo($origName, PATHINFO_EXTENSION));
$safeExt = preg_match('/^[a-z0-9]{1,8}$/', $ext) ? $ext : 'mp4';
$uploadedInputPath = $mp4Dir . $safeStem . '_upload.' . $safeExt;

if (!move_uploaded_file($_FILES['videoClip']['tmp_name'], $uploadedInputPath)) {
    writeDebugLog("ERROR: Failed moving uploaded file to $uploadedInputPath");
    echo json_encode(['success' => false, 'error' => 'Failed to save uploaded video clip.']);
    exit;
}

writeDebugLog("Saved uploaded clip at: $uploadedInputPath");

$baseStem = $safeStem;
$tempSnippet = $mp4Dir . $safeStem . '.mp4';

if (file_exists($tempSnippet)) {
    $index = 1;
    do {
        $safeStem = sprintf('%s_%02d', $baseStem, $index);
        $tempSnippet = $mp4Dir . $safeStem . '.mp4';
        $index++;
    } while (file_exists($tempSnippet));
}

// -----------------------------------------------------------------
// STEP 1: Precise Trim (Appending output to single debug log)
// -----------------------------------------------------------------
$trimCmdArray = [
    'ffmpeg',
    '-y',
    '-i', $uploadedInputPath,
    '-ss', sprintf('%.3f', $startTime),
    '-t', sprintf('%.3f', $duration),
    '-c:v', 'libx264',
    '-c:a', 'aac',
    $tempSnippet
];

$descriptors = [
    0 => ['pipe', 'r'],
    1 => ['file', $debugLogFile, 'a'],
    2 => ['file', $debugLogFile, 'a']
];

writeDebugLog("Running Trim Command...");
$process = proc_open($trimCmdArray, $descriptors, $pipes);
$trimStatus = is_resource($process) ? proc_close($process) : -1;

@unlink($uploadedInputPath);

if ($trimStatus !== 0) {
    $logContent = file_exists($debugLogFile) ? file_get_contents($debugLogFile) : 'No log generated.';
    writeDebugLog("ERROR: Trim failed with status $trimStatus.");
    @unlink($tempSnippet);
    echo json_encode([
        'success' => false,
        'error' => 'FFmpeg precise trim failed (Exit code ' . $trimStatus . ').',
        'details' => $logContent
    ]);
    exit;
}
writeDebugLog("Trim completed successfully.");

// -----------------------------------------------------------------
// STEP 2: Frame Export (Appending output to single debug log)
// -----------------------------------------------------------------
$filterSteps = [];

if ($useColorKey) {
    $kr = hexdec(substr($colorKeyHex, 0, 2));
    $kg = hexdec(substr($colorKeyHex, 2, 2));
    $kb = hexdec(substr($colorKeyHex, 4, 2));

    $filterSteps[] = "colorkey=0x{$colorKeyHex}:0.18:0.12";

    $spillStrength = 0.85;
    if ($kg >= $kr && $kg >= $kb) {
        $otherMax = "max(r(X,Y),b(X,Y))";
        $despilledG = "if(gt(g(X,Y),{$otherMax}),g(X,Y)-{$spillStrength}*(g(X,Y)-{$otherMax}),g(X,Y))";
        $filterSteps[] = "geq=r='r(X,Y)':g='{$despilledG}':b='b(X,Y)':a='alpha(X,Y)'";
    } elseif ($kb >= $kr && $kb >= $kg) {
        $otherMax = "max(r(X,Y),g(X,Y))";
        $despilledB = "if(gt(b(X,Y),{$otherMax}),b(X,Y)-{$spillStrength}*(b(X,Y)-{$otherMax}),b(X,Y))";
        $filterSteps[] = "geq=r='r(X,Y)':g='g(X,Y)':b='{$despilledB}':a='alpha(X,Y)'";
    } else {
        $otherMax = "max(g(X,Y),b(X,Y))";
        $despilledR = "if(gt(r(X,Y),{$otherMax}),r(X,Y)-{$spillStrength}*(r(X,Y)-{$otherMax}),r(X,Y))";
        $filterSteps[] = "geq=r='{$despilledR}':g='g(X,Y)':b='b(X,Y)':a='alpha(X,Y)'";
    }
}

$rawExposure = isset($_POST['exposure']) ? filter_var($_POST['exposure'], FILTER_VALIDATE_FLOAT) : 0.0;
$exposureEv = ($rawExposure !== false && is_finite($rawExposure)) ? $rawExposure : 0.0;

// Clamp to a safe range (e.g. 0 to +2 EV)
$exposureEv = max(0.0, min(2.0, $exposureEv));

if (abs($exposureEv) > 0.0001) {
    $gain = pow(2.0, $exposureEv);
    $maxChannelGain = 2.0;
    $remaining = max(0.0, $gain);

    while ($remaining > $maxChannelGain) {
        $gainStr = number_format($maxChannelGain, 4, '.', '');
        $filterSteps[] = "colorchannelmixer=rr={$gainStr}:gg={$gainStr}:bb={$gainStr}";
        $remaining /= $maxChannelGain;
    }

    if (abs($remaining - 1.0) > 0.0001) {
        $clamped = max(-2.0, min(2.0, $remaining));
        $gainStr = number_format($clamped, 4, '.', '');
        $filterSteps[] = "colorchannelmixer=rr={$gainStr}:gg={$gainStr}:bb={$gainStr}";
    }

    $filterSteps[] = "eq=contrast=1.15:saturation=1.05";
}

$filterSteps[] = "format=rgba";

$hasValidMask = (
    $maskX !== null && $maskY !== null &&
    $maskSize !== null && $maskSize >= 64 &&
    $maskVidW !== null && $maskVidW > 0 &&
    $maskVidH !== null && $maskVidH > 0
);

if ($hasValidMask) {
    $s = max(64, $maskSize);
    if ($framingMode === 'zoom') {
        $maxS = max(64, min($maskVidW, $maskVidH));
        $s = min($s, $maxS);
        $x = max(0, min($maskX, max(0, $maskVidW - $s)));
        $y = max(0, min($maskY, max(0, $maskVidH - $s)));

        $filterSteps[] = "crop={$s}:{$s}:{$x}:{$y}";
        $filterSteps[] = "scale=512:512";
        if ($useColorKey) {
            $filterSteps[] = "format=rgba";
        }
    } else {
        $minS = min($maskVidW, $maskVidH);
        $maxS = max($maskVidW, $maskVidH);
        $s = max(64, min($s, max($minS, $maxS)));

        $x = $maskX;
        $y = $maskY;
        if ($s <= $maskVidW) {
            $x = max(0, min($x, $maskVidW - $s));
        } else {
            $x = max($maskVidW - $s, min($x, 0));
        }
        if ($s <= $maskVidH) {
            $y = max(0, min($y, $maskVidH - $s));
        } else {
            $y = max($maskVidH - $s, min($y, 0));
        }

        $x1 = max(0, $x);
        $y1 = max(0, $y);
        $x2 = min($maskVidW, $x + $s);
        $y2 = min($maskVidH, $y + $s);

        $cropW = max(2, $x2 - $x1);
        $cropH = max(2, $y2 - $y1);
        $padX = max(0, -$x);
        $padY = max(0, -$y);

        $filterSteps[] = "crop={$cropW}:{$cropH}:{$x1}:{$y1}";
        $filterSteps[] = "pad={$s}:{$s}:{$padX}:{$padY}:color=0x00000000";
        $filterSteps[] = "scale=512:512";
    }
} else {
    if ($framingMode === 'zoom') {
        $filterSteps[] = "scale=512:512:force_original_aspect_ratio=increase";
        $filterSteps[] = "crop=512:512";
        if ($useColorKey) {
            $filterSteps[] = "format=rgba";
        }
    } else {
        $filterSteps[] = "scale=512:512:force_original_aspect_ratio=decrease";
        $filterSteps[] = "pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000";
        $filterSteps[] = "format=rgba";
    }
}

$filterGraph = implode(',', $filterSteps);
writeDebugLog("Filter Graph: $filterGraph");

$rawExportFps = $_POST['exportFps'] ?? 'original';
$detectedFps = filter_var($_POST['detectedFps'], FILTER_VALIDATE_FLOAT);

if ($rawExportFps == 'original')	$fpsVal = round($detectedFps,3);
else								$fpsVal = $rawExportFps;

$totalFrames = ceil($duration * $fpsVal);
if ($totalFrames < 10) {
	$framePattern = $pngBaseDir . $safeStem . '%01d.png';
} elseif ($totalFrames < 100) {
	$framePattern = $pngBaseDir . $safeStem . '%02d.png';
} else {
	$framePattern = $pngBaseDir . $safeStem . '%03d.png';
}

$exportCmdArray = [
    'ffmpeg',
    '-y',
    '-i', $tempSnippet,
    '-vf', $filterGraph,
];

$fpsArg = filter_var($fpsVal, FILTER_VALIDATE_FLOAT);
$exportCmdArray[] = '-r';
$exportCmdArray[] = $fpsArg;

$exportCmdArray[] = '-start_number';
$exportCmdArray[] = '0';
$exportCmdArray[] = $framePattern;

$descriptors = [
    0 => ['pipe', 'r'],
    1 => ['file', $debugLogFile, 'a'],
    2 => ['file', $debugLogFile, 'a']
];

writeDebugLog("Running Frame Export Command...");
$process = proc_open($exportCmdArray, $descriptors, $pipes);
$exportStatus = is_resource($process) ? proc_close($process) : -1;

if ($exportStatus !== 0) {
    $logContent = file_exists($debugLogFile) ? file_get_contents($debugLogFile) : 'No log generated.';
    writeDebugLog("ERROR: Export failed with status $exportStatus.");
    echo json_encode([
        'success' => false,
        'error' => 'FFmpeg frame export failed (Exit code ' . $exportStatus . ').',
        'details' => $logContent
    ]);
    exit;
}

writeDebugLog("Frame export completed successfully! Prefix: $safeStem");

echo json_encode([
    'success' => true,
    'message' => 'Frames extracted successfully!',
    'framesPrefix' => $safeStem
]);
exit;
?>