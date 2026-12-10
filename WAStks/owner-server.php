<?php

echo'<div id=owner-server-content>';
	if (!is_dir('Favorites'))	mkdir('Favorites', 0777, true);
	if (!is_dir('packs'))		mkdir('packs', 0777);
	if (!is_dir('privatepacks'))mkdir('privatepacks', 0777);
	$htpasswdDir = realpath(__DIR__ . '/..');
	$htpasswdAbsPath = ($htpasswdDir ? str_replace('\\', '/', $htpasswdDir) : __DIR__ . '/..') . '/.htpasswd';
	if (!file_exists('privatepacks/.htaccess')) {
		$htaccessContent = "Options -Indexes\n" .
						   "AuthType Basic\n" .
						   "AuthName \"Restricted Private Packs\"\n" .
						   "AuthUserFile \"" . $htpasswdAbsPath . "\"\n" .
						   "Require valid-user\n";
		file_put_contents('privatepacks/.htaccess', $htaccessContent);
	}
	$ownerNameFile = '.owner/name.txt';
	if (file_exists($ownerNameFile)) 			$ownerName = trim(file_get_contents($ownerNameFile));
	$htpasswdPath = __DIR__ . '/../.htpasswd';
	if (!file_exists($htpasswdPath)) {
		if (isset($ownerName)) $username = $ownerName;
		else					$username = 'admin';
		$password = $_COOKIE['owner_auth'];
		
		$hash = password_hash($password, PASSWORD_BCRYPT);
		
		file_put_contents($htpasswdPath, "{$username}:{$hash}\n");
	}
	if (!is_dir('workshop'))	mkdir('workshop', 0777);
	if (!is_dir('Logs'))		mkdir('Logs', 0777);
	if (!is_dir('temp'))		mkdir('temp', 0777);
	if (!is_dir('temp/png'))	mkdir('temp/png', 0777);
	if (!is_dir('temp/webp'))	mkdir('temp/webp', 0777);

	if (php_uname('s') == 'Windows NT')		$foldsep = "\\";
	else									$foldsep = "/";

	require 'qrcode.php';

	/*	Functions	*/
	function genQRcode($link) {
		$generator = new QRCode($link);
		$reflector = new ReflectionClass('QRCode');
		$method = $reflector->getMethod('qr_encode');
		$result = $method->invoke($generator, $link, 0);
		
		$matrix = $result['b']; 
		$size = count($matrix);
		
		$svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '.$size.' '.$size.'" shape-rendering="crispEdges" style="">';
		$svg .= '<path fill="currentColor" d="';
		foreach ($matrix as $y => $row) {
			foreach ($row as $x => $val) {
				if ($val) $svg .= "M{$x},{$y}h1v1h-1z ";
			}
		}
		$svg .= '"/></svg>';
		
		return $svg;
	}

	if (!function_exists('cdate_asc')) {function cdate_asc($element1, $element2)	{ return filectime($element1) <=> filectime($element2);	}	}
	if (!function_exists('cdate_desc')) {function cdate_desc($element1, $element2)	{ return filectime($element2) <=> filectime($element1);	}	}
	if (!function_exists('mdate_asc')) {function mdate_asc($element1, $element2)	{ return filemtime($element1) <=> filemtime($element2);	}	}
	if (!function_exists('mdate_desc')) {function mdate_desc($element1, $element2)	{ return filemtime($element2) <=> filemtime($element1);	}	}

	function getAllFolders() {
		if (is_dir('Favorites')) $allFolders['Favorites'] = count(glob('Favorites/*.fav'));
		if (is_dir('packs')) {
			$stickerPacks = glob("packs/*", GLOB_ONLYDIR);
			if ($stickerPacks) {
				$allFolders['packs'] = count($stickerPacks);
				rsort($stickerPacks);
				foreach($stickerPacks as $first) {
					$count = count(glob($first.'/*.webp'));
					$allFolders[$first] = $count;
				}
			}
		}
		if (is_dir('privatepacks')) {
			$stickerPacks = glob("privatepacks/*", GLOB_ONLYDIR);
			if ($stickerPacks) {
				$allFolders['privatepacks'] = count($stickerPacks);
				rsort($stickerPacks);
				foreach($stickerPacks as $first) {
					$count = count(glob($first.'/*.webp'));
					$allFolders[$first] = $count;
				}
			}
		}
		if (is_dir('WA-Media/WhatsApp Stickers')) {
			$folderStickers = glob('WA-Media/WhatsApp Stickers/*.webp');
			$count = count($folderStickers);
			if ($count) $allFolders['WA-Media/WhatsApp Stickers'] = $count;
		}
		if (is_dir('ComfyUI')) $allFolders['ComfyUI'] = count(glob('ComfyUI/*.webp'));
		if (is_dir('User-Media/Stickers')) {
			$folderStickers = glob('User-Media/Stickers/*.webp');
			if (count($folderStickers)) $allFolders['User-Media/Stickers'] = count($folderStickers);
			$stickerFolders = glob("User-Media/Stickers/*", GLOB_ONLYDIR);
			if ($stickerFolders) {
				rsort($stickerFolders);
				foreach($stickerFolders as $first) {
					$subFolderStickers = glob($first.'/*.webp');
					if (count($subFolderStickers)) $allFolders[$first] = count($subFolderStickers);
					$stickerSubFolders = glob($first."/*", GLOB_ONLYDIR);
					if ($stickerSubFolders) {
						rsort($stickerSubFolders);
						foreach($stickerSubFolders as $second) {
							$subFolder2Stickers = glob($second.'/*.webp');
							if (count($subFolder2Stickers)) $allFolders[$second] = count($subFolder2Stickers);
						}
					}
				}
			}
		}
		return $allFolders;
	}
	function getAllStickers() {
		$allStickers = [];
		if (!isset($allFolders)) $allFolders = getAllFolders();
		if (isset($allFolders)) {
			foreach($allFolders as $folder => $count) {
				$folderStickers = glob($folder.'/*.webp');
				if ($folderStickers) {
					if (str_starts_with($folder,'packs')) {
						// sort by name ascending
						sort($folderStickers);
					} else if (str_starts_with($folder,'privatepacks')) {
						// sort by name ascending
						sort($folderStickers);
					} else if (str_starts_with($folder,'WA-Media/WhatsApp Stickers/')) {
						// sort by name descending == date descending
						rsort($folderStickers);
					} else if (str_starts_with($folder,'User-Media/Stickers/_Compare')) {
						// sort by name ascending
						sort($folderStickers);
					} else if (str_starts_with($folder,'User-Media/Stickers/_Improved')) {
						// sort by name ascending
						sort($folderStickers);
					} else if (str_starts_with($folder,'User-Media/Stickers/')) {
						// sort by modified date descending
						usort($folderStickers,'mdate_desc');
					} else {
						// sort by modified date descending
						usort($folderStickers,'mdate_desc');
					}
					foreach($folderStickers as $stickerfile) {
						$allStickers[] = $stickerfile;
					}
					// foreach($folderStickers as $i => $stickerfile) { $allStickers[] = $stickerfile; if($i>30) break; }
				}
			}
		}
		return $allStickers;
	}
	function enrichStickerData($allStickers) {
		$enriched = [];
		
		$jsonPath = 'metadata.json';
		$metadata = file_exists($jsonPath) ? json_decode(file_get_contents($jsonPath), true) : [];

		foreach ($allStickers as $i => $stk) {
			$info = pathinfo($stk);
			$meta = $metadata[$info['filename']] ?? [];
			
			// Normalize Name and Publisher
			$rawName = $meta['sticker-pack-name'] ?? '';
			$rawPub  = $meta['sticker-pack-publisher'] ?? '';

			$isUnknown = ($rawName === '' || $rawName === 'Unknown' || $rawPub === '' || $rawPub === 'Unknown');

			$stickerData = [
				'id'						=> $i,
				'filename'					=> $info['filename'],
				'dirname'					=> $info['dirname'],
				'sticker-pack-name'			=> $isUnknown ? 'Unknown' : $rawName,
				'sticker-pack-publisher'	=> $isUnknown ? 'Unknown' : $rawPub,
				'emojis'					=> $meta['emojis'] ?? [],
				'audioFile'					=> null,
				'isFavorite'				=> false
			];

			// Gets audio file, if there is one
			if ( (str_starts_with($info['filename'],'STK-')) && (strlen($info['filename'])==19) ) {
				$stkdate = substr($info['filename'],4,8);
				$stkindex = substr($info['filename'],-4,4);
				$audindex = sprintf("%04d", intval($stkindex) + 1);
				$audfile = 'WA-Media/WhatsApp Audio/AUD-'.$stkdate.'-WA'.$audindex.'.aac';
				if (file_exists($audfile)) $stickerData['audioFile'] = $audfile;
				else {
					$audfilesent = 'WA-Media/WhatsApp Audio/Sent/AUD-'.$stkdate.'-WA'.$audindex.'.aac';
					if (file_exists($audfilesent)) $stickerData['audioFile'] = $audfilesent;
				}
			} else {
				if (file_exists($info['dirname'].'/'.$info['filename'].'.aac'))
					$stickerData['audioFile'] = $info['dirname'].'/'.$info['filename'].'.aac';
			}

			// Favorites
			if (file_exists('Favorites/'.$info['filename'].'.fav'))	{
				$realfavfile = file_get_contents('Favorites/'.$info['filename'].'.fav');
				if ($info['dirname'].'/'.$info['filename'].'.webp'==$realfavfile) {
					$stickerData['isFavorite'] = true;
				}
			}
			
			$enriched[] = $stickerData;
		}
		
		return $enriched;
	}
	function saveManifest($hostname, $allStickers, $allFolders, $manifestPath) {
		global $foldsep;
		$data = [
			'hostname'    => $hostname,
			'generated'   => date("Y-m-d H:i:s"),
			'separator'   => $foldsep,
			'allFolders'  => $allFolders,
			'allStickers' => $allStickers
		];

		$json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PARTIAL_OUTPUT_ON_ERROR | JSON_PRETTY_PRINT);
		if ($json) {
			file_put_contents($manifestPath.'.tmp', $json);
			rename($manifestPath.'.tmp', $manifestPath);
		}
	}
	function getZrokState($alias) {
		if (php_uname('s') == 'Windows NT') {
			// --- Your existing Windows Logic ---
			$psCommand = "powershell -Command \"Get-CimInstance Win32_Process -Filter \\\"Name = 'zrok.exe'\\\" | Where-Object { \$_.CommandLine -like '*$alias*' } | Select-Object ProcessId\"";
			$psOutput = shell_exec($psCommand) ?? '';
			if (preg_match('/\d+/', $psOutput)) return 'running';
		} else {
			// Linux / Termux
			$check = shell_exec("pgrep -f \"[z]rok share reserved $alias\" 2>&1");
			if (trim((string)$check) !== '') return 'running';
		}
		
		// 2. Check zrok overview
		$overview_json = shell_exec("zrok overview") ?? '{}';
		$data = json_decode($overview_json, true);

		if (isset($data['environments']) && is_array($data['environments'])) {
			foreach ($data['environments'] as $env) {
				if (isset($env['shares']) && is_array($env['shares'])) {
					foreach ($env['shares'] as $share) {
						if ($share['shareToken'] === $alias) {
							return 'reserved';
						}
					}
				}
			}
		}

		return 'idle';
	}
	function getAvailableVideos() {
		$searchDirs = [
			__DIR__ . '/WA-Media/WhatsApp Video/',
			__DIR__ . '/User-Media/Videos/'
		];
		
		$videos = [];
		$allowedExtensions = ['mp4', 'mkv', 'mov', 'webm', 'm4v'];

		foreach ($searchDirs as $dir) {
			if (is_dir($dir)) {
				// Recursive or flat scan — let's check files
				$iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir, RecursiveDirectoryIterator::SKIP_DOTS));
				foreach ($iterator as $file) {
					$ext = strtolower($file->getExtension());
					if (in_array($ext, $allowedExtensions)) {
						$absolutePath = $file->getPathname();
						// Generate a server-relative path to pass to our player/FFmpeg
						$relativePath = str_replace(__DIR__ . '/', '', $absolutePath);
						$videos[] = [
							'name' => $file->getFilename(),
							'path' => $relativePath,
							'size' => round($file->getSize() / (1024 * 1024), 2) . ' MB'
						];
					}
				}
			}
		}
		return $videos;
	}

	if (isset($_COOKIE['privateVisibility'])) 	$privateVisibility = $_COOKIE['privateVisibility'];
	else										$privateVisibility = 'show';
	$deviceNameFile = '.owner/device.txt';
	if (file_exists($deviceNameFile)) 			$deviceName = trim(file_get_contents($deviceNameFile));
	else										$deviceName = gethostname();
	$hostname = $ownerName.$deviceName.'WAStks';
	$publisherFile = '.owner/publisher.txt';
	if (file_exists($publisherFile)) 			$publisher = trim(file_get_contents($publisherFile));
	else										$publisher = $ownerName;

	if (!file_exists('owner-manifest.json')) {
		$allFolders = [];
		$allStickers = [];

		$allFolders = getAllFolders();
		$rawStickers = getAllStickers();
		$allStickers = enrichStickerData($rawStickers);
		
		saveManifest($hostname, $allStickers, $allFolders, 'owner-manifest.json');

		$publicFolders = [];
		$publicStickers = [];

		foreach($allFolders as $folderpath => $count) {
			$foldername = basename($folderpath);
			if ( !str_starts_with($foldername, '_') && !str_contains($folderpath, 'private') && !str_starts_with($folderpath, 'WA-Media')) {
				$publicFolders[$folderpath] = $count;
			}
		}
		foreach($allStickers as $stk) {
			$folderpath = $stk['dirname'];
			$foldername = basename($folderpath);
			if ( !str_starts_with($foldername, '_') && !str_contains($folderpath, 'private') && !str_starts_with($folderpath, 'WA-Media')) {
				$publicStickers[] = $stk;
			}
		}
		
		saveManifest($hostname, $publicStickers, $publicFolders, 'manifest.json');
		
		echo '<div class="serverMsgDiv" style="display:none;">';
			echo '<img width="40px" src="assets/ghost_1f47b_Spuqui.webp">';
			echo '<div class="serverMsg">';
				echo '<div class="timestamp">'.date("H:i:s").' </div>';
				echo 'Manifest created!';
			echo '</div>';
		echo '</div>'.PHP_EOL;
	} else {
		$manifestData = json_decode(file_get_contents('owner-manifest.json'), true);
		$allFolders = $manifestData['allFolders'] ?? [];
		$allStickers = $manifestData['allStickers'] ?? [];
		$publicManifestData = json_decode(file_get_contents('manifest.json'), true);
		$publicFolders = $publicManifestData['allFolders'] ?? [];
		$publicStickers = $publicManifestData['allStickers'] ?? [];
	}
	if ( (isset($_POST['Refresh']))&&( $_POST['Refresh']=='Manifest' || $_POST['Refresh']=='Stickers' ) ) {
		$reqID = $_REQUEST['reqID'];
		
		$allFolders = [];
		$allStickers = [];
		$publicFolders = [];
		$publicStickers = [];

		$allFolders = getAllFolders();
		$rawStickers = getAllStickers();
		$allStickers = enrichStickerData($rawStickers);

		saveManifest($hostname, $allStickers, $allFolders, 'owner-manifest.json');

		foreach($allFolders as $folderpath => $count) {
			$foldername = basename($folderpath);
			if ( !str_starts_with($foldername, '_') && !str_contains($folderpath, 'private')  && !str_starts_with($folderpath, 'WA-Media')) {
				$publicFolders[$folderpath] = $count;
			}
		}
		foreach($allStickers as $stk) {
			$folderpath = $stk['dirname'];
			$foldername = basename($folderpath);
			if ( !str_starts_with($foldername, '_') && !str_contains($folderpath, 'private')  && !str_starts_with($folderpath, 'WA-Media')) {
				$publicStickers[] = $stk;
			}
		}

		saveManifest($hostname, $publicStickers, $publicFolders, 'manifest.json');
		
		echo '<div class="serverMsgDiv" style="display:none;" id="'.$reqID.'">';
			echo '<img width="40px" src="assets/ghost_1f47b_Spuqui.webp">';
			echo '<div class="serverMsg">';
				echo '<div class="timestamp">'.date("H:i:s").' </div>';
				echo '<span title="Success" class="reply up">👍</span> Manifest updated!';
			echo '</div>';
		echo '</div>'.PHP_EOL;
	}

	if (php_uname('s') == 'Windows NT')	{	$ipconfig = shell_exec('ipconfig');
		if ($ipconfig) {
			$ipconfigArray = explode("\n", $ipconfig);
			foreach($ipconfigArray as $line) {
				$pair = explode(" : ", $line);
				if (str_contains($pair[0], 'IPv4 Address')) { $serverIP = $pair[1]; break; }
			}
		}
	}
	else {									$ifconfig = shell_exec("ifconfig | grep inet");
		if ($ifconfig) {
			$ifconfigArray = explode("\n", $ifconfig);
			unset($ifconfigArray[count($ifconfigArray)-1]);
			foreach($ifconfigArray as $line) {
				$pair = explode("netmask", $line);
				$serverIP = trim($pair[0]);
			}
			$serverIP = substr($serverIP,5);
		}
	}

	// <!-- Video Preview & Range Selection Panel -->
	echo'<div id="videoEditorModal" style="display: none; position: fixed; top: 6.6vh; left: 0; width: 100%; height: 93.3vh; background: rgba(0,0,0,0.8); z-index: 9999; justify-content: center; align-items: center; flex-direction: column;">';
		echo'<div id="videoEditorModalContent" style="background: #222; border-radius: 8px; padding: 8px; max-width: 550px; width: 96%; max-height: 93.3vh; height: 100%; overflow-y: auto; color: #fff; font-family: sans-serif;">';
			
			// <!-- Action Buttons -->
			echo'<div style="display: flex; align-items: center; justify-content: space-between;">';
				echo'<span style="min-width: 50%; text-align:center;">Select Range (<= 5s)</span>';
				echo'<div style="display: flex; justify-content: flex-end; padding: 8px;">';
					echo'<button onclick="closeVideoEditor()" style="padding: 8px 16px; cursor: pointer;">Cancel</button>';
					echo'<button onclick="submitStickerSnippet()" id="processBtn" disabled style="padding: 8px 16px; cursor: pointer; background: #4caf50; color: white; border: none; border-radius: 4px;">Process Sticker</button>';
				echo'</div>';
			echo'</div>';
			
			// <!-- Video Preview Wrapper + Non-Interactable Visual Mask Overlay -->
			echo'<div id="previewVideoWrapper" style="position: relative; width: 100%; max-height: 280px; background: #000; border-radius: 4px; overflow: hidden; display: flex; justify-content: center; align-items: center;">';
				echo'<video id="previewVideo" controls playsinline style="width: 100%; max-height: 280px; display: block; background: #000;"></video>';
				echo'<div id="videoPreviewMaskIndicator" style="display: none; position: absolute; pointer-events: none; border: 2px solid #fff; box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.45); box-sizing: border-box;"></div>';
			echo'</div>';
			
			echo'<div id="mediaStatusMsg" role="status" aria-live="polite"></div>';

			// <!-- Precision Frame Stepping Controls -->
			echo'<div style="display: flex; justify-content: center; gap: 8px; flex-wrap: wrap;">';
				echo'<button onclick="stepSeconds(-1)" style="padding: 4px 8px; cursor: pointer;">◀ -1s</button>';
				echo'<button onclick="stepFrames(-1)" style="padding: 4px 8px; cursor: pointer;">◀ -1f</button>';
				echo'<button onclick="stepFrames(1)" style="padding: 4px 8px; cursor: pointer;">+1f ▶</button>';
				echo'<button onclick="stepSeconds(1)" style="padding: 4px 8px; cursor: pointer;">+1s ▶</button>';
			echo'</div>';

			// <!-- Timing Info & Set Buttons -->
			echo'<div style="display: flex; justify-content: space-between; align-items: center; background: #333; padding: 8px; border-radius: 4px;">';
				echo'<div>';
					echo'<button onclick="setStartTime()" style="cursor: pointer;">Set Start</button>';
					echo'<div id="displayStartTime" style="margin-left: 8px; font-size: 0.9em; color: #ccc;">0.00s</div>';
				echo'</div>';
				echo'<div style="text-align: center;">';
					echo'<div style="font-size: 0.8em; color: #aaa;">Duration (Max 5s)</div>';
					echo'<div id="displayDuration" style="margin-top: 8px; font-weight: bold; font-size: 1em;">0.00s</div>';
				echo'</div>';
				echo'<div style="text-align: right;">';
					echo'<button onclick="setEndTime()" style="cursor: pointer;">Set End</button>';
					echo'<div id="displayEndTime" style="margin-right: 8px; font-size: 0.9em; color: #ccc;">0.00s</div>';
				echo'</div>';
			echo'</div>';

			// <!-- Dedicated Interactive Framing Mask Stage & Mode Selection -->
			echo'<div style="margin-top: 8px; background: #333; padding: 8px; border-radius: 4px;">';
				echo'<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">';
					echo'<span style="font-size: 0.9em; color: #ccc;">Framing Mask &amp; Mode:</span>';
					echo'<button type="button" onclick="captureFramingSnapshot()" style="padding: 4px 8px; cursor: pointer; font-size: 0.8em;">Use Current Frame</button>';
				echo'</div>';

				// <!-- Dedicated Canvas/Stage for Moving & Resizing Square Mask -->
				echo'<div id="framingStageContainer" style="position: relative; width: 100%; height: 220px; background: #181818; border-radius: 4px; overflow: hidden; display: flex; justify-content: center; align-items: center; user-select: none; touch-action: none;">';
					echo'<div id="framingStageCanvas" style="position: relative; background: #000;">';
						echo'<img id="framingSnapshotImg" alt="Framing reference frame" style="display: block; width: 100%; height: 100%; object-fit: contain; pointer-events: none;">';
						echo'<div id="framingMaskBox" style="position: absolute; top: 0; left: 0; width: 100px; height: 100px; border: 2px solid #fff; box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.5); box-sizing: border-box; cursor: move;">';
							echo'<span data-resize="nw" style="position: absolute; top: -5px; left: -5px; width: 10px; height: 10px; background: #fff; cursor: nwse-resize;"></span>';
							echo'<span data-resize="ne" style="position: absolute; top: -5px; right: -5px; width: 10px; height: 10px; background: #fff; cursor: nesw-resize;"></span>';
							echo'<span data-resize="sw" style="position: absolute; bottom: -5px; left: -5px; width: 10px; height: 10px; background: #fff; cursor: nesw-resize;"></span>';
							echo'<span data-resize="se" style="position: absolute; bottom: -5px; right: -5px; width: 10px; height: 10px; background: #fff; cursor: nwse-resize;"></span>';
						echo'</div>';
					echo'</div>';
				echo'</div>';

				// <!-- Framing Mode Radios (Zoom default) -->
				echo'<div style="margin-top: 8px; display: flex; justify-content: space-evenly;">';
					echo'<label style="cursor: pointer;">';
						echo'<input type="radio" name="framingMode" value="zoom" checked> Zoom (Crop to fill)';
					echo'</label>';
					echo'<label style="cursor: pointer;">';
						echo'<input type="radio" name="framingMode" value="letterbox"> Letterbox (Fit with bars)';
					echo'</label>';
				echo'</div>';
			echo'</div>';
			
			echo'<div style="display: flex; justify-content: space-evenly; align-items: center; margin-top: 8px;">';
				// <!-- Export FPS selection -->
				echo'<div style="background: #333; padding: 8px; border-radius: 4px;">';
					echo'<label for="exportFpsSelect">FPS: </label>';
					echo'<select id="exportFpsSelect">';
						echo'<option value="original" selected>original</option>';
						echo'<option value="30">30</option>';
						echo'<option value="25">25</option>';
						echo'<option value="24">24</option>';
						echo'<option value="20">20</option>';
						echo'<option value="16">16</option>';
						echo'<option value="15">15</option>';
						echo'<option value="12">12</option>';
						echo'<option value="10">10</option>';
						echo'<option value="8">8</option>';
						echo'<option value="6">6</option>';
						echo'<option value="4">4</option>';
						echo'<option value="2">2</option>';
						echo'<option value="1">1</option>';
					echo'</select>';
				echo'</div>';

				// <!-- Exposure Option -->
				echo'<div style="background: #333; padding: 8px; border-radius: 4px;">';
					echo'<label for="exposureSlider">Exposure</label>';
					echo'<input type="range" id="exposureSlider" min="0" max="2" step="0.05" value="0">';
				echo'</div>';

				// <!-- Color Key Option -->
				echo'<div style="background: #333; padding: 8px; border-radius: 4px;">';
					echo'<label style="display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 0.9em;">';
						echo'<input type="checkbox" id="useColorKey" name="useColorKey" value="1">';
						echo'<span>Color Key</span>';
						echo'<input type="color" id="colorKeyHex" name="colorKeyHex" value="#00ff00" style="margin-left: auto; cursor: pointer; border: none; background: transparent;">';
					echo'</label>';
				echo'</div>';
			echo'</div>';
		echo'</div>';
	echo'</div>';

	echo'<table width="100%">';
	echo'<tr>';
	echo'<td>';
	echo'<button onclick="post(\'Update\', \'Server\')"><span class="mediumButton">🔄</span> <span align=left>Update WAStks Server</span></button><br>';
	echo'</td>';
	echo'<td>';
	echo'<button onclick="post(\'Refresh\', \'Manifest\')"><span class="mediumButton">♻</span> <span align=left>Refresh Manifest</span></button><br>';
	echo'</td>';
	echo'</tr>';
	echo'<tr>';
	echo'<td>';
	echo'<button onclick="indexMetadata()"><span class="mediumButton">📇</span> <span align=left>Index Metadata</span></button><br>';
	echo'</td>';
	echo'<td>';
	echo'<button onclick="post(\'Prepare\', \'StickerPacks\')"><span class="mediumButton">📦</span> <span align=left>Prepare Sticker Packs</span></button><br>';
	echo'</td>';
	echo'</tr>';
	echo'<tr>';
	echo'<td>';
	echo'<button onclick="post(\'Clean\', \'Favorites\')"><span class="mediumButton">🧼</span> <span align=left>Clean Favorites</span></button><br>';
	echo'</td>';
	echo'<td>';
	echo'<button onclick="openVideoPicker()"><span class="mediumButton">➕</span> <span align=left>Create Animated Sticker</span></button><br>';
	echo'</td>';
	echo'</tr>';
	echo'</table>';
	// echo'<button onclick="post(\'Refresh\', \'Manifest\')"><span class="mediumButton">♻</span> <span align=left>Refresh Manifest</span></button><br>';

	echo'<div class="flex row space-evenly">';
		$zrokAlias = $ownerName.$deviceName.'WAStks';
		$zrokalias = strtolower($zrokAlias);
		$zrokState = getZrokState($zrokalias);
		echo'<div id="owner-sharing">';
			if ($zrokState == 'running') {
				$serverWanLink = 'https://'.$zrokalias.'.share.zrok.io';
				echo'<div class="qrcode">';
					echo'<span>🌐 WAN</span>';
					echo'<span><a href="'.$serverWanLink.'">'.$zrokalias.'.share.zrok.io</a></span>';
					echo genQRcode($serverWanLink);
				echo'</div>';
			}
			else {
				if (isset($serverIP)) {
					$serverLanLink = 'http://'.$serverIP.':8269';
					echo'<div class="qrcode">';
						echo'<span>🛜 LAN</span>';
						echo'<a href="'.$serverLanLink.'">'.$serverLanLink.'</a>';
						echo genQRcode($serverLanLink);
					echo'</div>';
				}
			}
		echo'</div>';
		echo'<div id=owner-actions>';
			if ($zrokState == 'running') {
				echo'<button onclick="post(\'zrokStop\',\''.$zrokalias.'\')"><span class="mediumButton"><span class="subicon">⏹</span>🌐</span> <span align=left>zrok stop sharing</span></button><br>';
			} else {
				echo'<button onclick="post(\'zrokShare\',\''.$zrokalias.'\')"><span class="mediumButton"><span class="subicon">▶</span>🌐</span> <span align=left>zrok share</span></button><br>';
			}
			echo $zrokalias.' ('.$zrokState.')<br>';
			echo'Total: <span id=localAllStickersCount>'.count($allStickers).'</span> stks<br>';
			echo'Public: <span id=localPublicStickersCount>'.count($publicStickers).'</span> stks<br>';
			echo'Private: ';
			if ($privateVisibility == 'hide')
				echo'<input type="radio" style="font-size:calc(0.9vh + 1.1vmin);" name="privatevisibility" id="privhide" value="hide" checked><label for="privhide">hide</label>';
			else 
				echo'<input type="radio" style="font-size:calc(0.9vh + 1.1vmin);" name="privatevisibility" id="privhide" value="hide"><label for="privhide">hide</label>';
			if ($privateVisibility == 'show')
				echo'<input type="radio" style="font-size:calc(0.9vh + 1.1vmin);" name="privatevisibility" id="privshow" value="show" checked><label for="privshow">show</label>';
			else
				echo'<input type="radio" style="font-size:calc(0.9vh + 1.1vmin);" name="privatevisibility" id="privshow" value="show"><label for="privshow">show</label>';
			echo'<button onclick="savePrivateVisibility()" title="Save Private Visibility">💾</button><br>';
			echo'<div style="width:100%;display:flex;align-items:center;justify-content:space-between;"><span style="font-size:1.5vmin;display:block;">Owner Name:</span><input id="ownerName" type="text" style="max-width:12ch;" value="'.$ownerName.'" /><button onclick="post(\'Save\',\'OwnerName\')" title="Save Owner Name">💾</button></div>';
			echo'<div style="width:100%;display:flex;align-items:center;justify-content:space-between;"><span style="font-size:1.5vmin;display:block;">Device Name:</span><input id="deviceName" type="text" style="max-width:12ch;" value="'.$deviceName.'" /><button onclick="post(\'Save\',\'DeviceName\')" title="Save Device Name">💾</button></div>';
			echo'<div style="width:100%;display:flex;align-items:center;justify-content:space-between;"><span style="font-size:1.5vmin;display:block;">Pack Publisher:</span><input id="publisher" type="text" style="max-width:11ch;" value="'.$publisher.'" /><button onclick="post(\'Save\',\'Publisher\')" title="Save Publisher">💾</button></div>';
			$androidMediaBase = '/storage/emulated/0/Android/media';
			if (is_dir($androidMediaBase)) {
				echo'<br>Get the <a href="https://play.google.com/store/apps/details?id=app.spuqui.wastks" target="_blank">WAStks</a> Android app from <a href="https://play.google.com/store/apps" target="_blank">Google Play Store</a>.<br>';
			}
		echo'</div>';
	echo'</div>';

	echo '=== Checking requirements ===<br>';
	if (phpversion()) 								echo '👍 PHP(v'.phpversion().') webserver<br>';
	else											echo '⚠ PHP(missing) webserver<br>';
	$cwebpVersion = shell_exec('cwebp -version');
	if ($cwebpVersion)								echo '👍 WebP Encoder version: '.$cwebpVersion.'<br>';
	else {
		echo '⚠ WebP Encoder: missing<br>';
		if (php_uname('s') != 'Windows NT')			echo(shell_exec('pkg install -y libwebp'));
	}
	$webpinfoVersion = shell_exec('webpinfo -version');
	if ($webpinfoVersion)							echo '👍 '.$webpinfoVersion.'<br>';
	else {
		echo '⚠ WebP Decoder: missing<br>';
		if (php_uname('s') != 'Windows NT')			echo(shell_exec('pkg install -y libwebp'));
	}
	$webpmuxVersion = shell_exec('webpmux -version');
	if ($webpmuxVersion)							echo '👍 WebP Muxer version: '.$webpmuxVersion.'<br>';
	else {
		echo '⚠ WebP Muxer: missing<br>';
		if (php_uname('s') != 'Windows NT')			echo(shell_exec('pkg install -y libwebp'));
	}
	$exiftoolVersion = shell_exec('exiftool -ver');
	if ($exiftoolVersion)							echo '👍 ExifTool version: '.$exiftoolVersion.'<br>';
	else {
		echo '⚠ ExifTool: missing<br>';
		if (php_uname('s') != 'Windows NT')			echo(shell_exec('pkg install -y exiftool'));
	}
	if (file_exists('assets/NotoColorEmoji.ttf'))	echo '👍 Font NotoColorEmoji.ttf<br>';
	else {
		$fontData = file_get_contents('https://github.com/googlefonts/noto-emoji/raw/main/2D/fonts/NotoColorEmoji.ttf');
		if ($fontData !== false) file_put_contents('assets/NotoColorEmoji.ttf', $fontData);
		if (file_exists('assets/NotoColorEmoji.ttf'))	echo '👍 Font NotoColorEmoji.ttf<br>';
		else											echo '⚠ Font NotoColorEmoji.ttf missing<br>';
	}
	$wamedia = glob('WA-Media/*');
	$usermedia = glob('User-Media/*');
	if ($wamedia || $usermedia)						echo '👍 Media<br>';
	else 											echo '⚠ Media is not accessible. Please map either WA-Media or User-Media<br>';
	echo'<br>';



	function showFavoritesDetails() {
		$fav = glob('Favorites/*.fav');
		if ($fav) {
			usort($fav,'cdate_desc');

			echo 'Favorites Details:<br>';

			echo '<table>';
			echo '<tr>';
				echo '<th>#</th>';
				echo '<th>Filename</th>';
				echo '<th>Sample</th>';
				echo '<th>Emojis</th>';
				echo '<th>File Size</th>';
				echo '<th>Canvas Size</th>';
				echo '<th>Total Duration</th>';
			echo '</tr>';
			foreach($fav as $i => $favor) {
				$file = file_get_contents($favor);
				if (file_exists($file)) {
					$stk = pathinfo($file);
					
					//	Local Emojis DB
					if (file_exists('EmojisDB/'.$stk['filename'].'.emj')) $stk['emojis'] = str_getcsv(file_get_contents('EmojisDB/'.$stk['filename'].'.emj'),",","\"","\\");
					
					//	webpinfo
					$stk['webpinfo'] = shell_exec('webpinfo "'.$file.'"');
					$webpinfo = explode("\n", $stk['webpinfo']);
					$stk['TotalDuration']=0;
					$stk['FrameCount']=0;
					if ($webpinfo) forEach($webpinfo as $line) {
						$pair = explode(":", $line);
						if (!isset($stk['FileSize'])) if ($pair[0]=='  File size') $stk['FileSize']=trim($pair[1]);
						if (!isset($stk['EXIF'])) if ($pair[0]=='  EXIF') $stk['EXIF']=trim($pair[1]);
						if (!isset($stk['CanvasSize'])) {
							if (str_starts_with($pair[0],'  Canvas size ')) {
								$stk['CanvasSize']=substr($pair[0],14);
							} else {
								if (!isset($stk['Width'])) {
									if ($pair[0]=='  Width') $stk['Width']=trim($pair[1]);
								}
								if (!isset($stk['Height'])) {
									if ($pair[0]=='  Height') $stk['Height']=trim($pair[1]);
								}
							}
						}
						if ($pair[0]=='  Duration') {
							$stk['TotalDuration']+=trim($pair[1]);
							$stk['FrameCount']+=1;
						}
					}
					if (!isset($stk['CanvasSize'])) {
						if ( (isset($stk['Width']))&&(isset($stk['Height'])) ) {
							$stk['CanvasSize'] = $stk['Width'].' x '.$stk['Height'];
						}
					}
					echo '<tr>';
						echo '<td>'.$i.'</td>';
						echo '<td>'.$stk['filename'].'</td>';
						echo '<td><img width="64px" src="'.$file.'"></td>';
						$emojis = "";
						if (isset($stk['emojis'])) {
							if (isset($stk['emojis'][0])) $emojis = $stk['emojis'][0];
							if (isset($stk['emojis'][1])) $emojis = $emojis.','.$stk['emojis'][1];
							if (isset($stk['emojis'][2])) $emojis = $emojis.','.$stk['emojis'][2];
						}
						echo '<td>'.$emojis.'</td>';
						if (isset($stk['FileSize'])) {
							if ($stk['FileSize']<=512000)			echo '<td style="background-color:green;">'.$stk['FileSize'].'</td>';
							else									echo '<td style="background-color:red;">'.$stk['FileSize'].'</td>';
						} else										echo '<td style="background-color:red;">Unknown</td>';
						if (isset($stk['CanvasSize'])) {
							if ($stk['CanvasSize']=='512 x 512')	echo '<td style="background-color:green;">'.$stk['CanvasSize'].'</td>';
							else									echo '<td style="background-color:red;">'.$stk['CanvasSize'].'</td>';
						} else										echo '<td style="background-color:red;">Unknown</td>';
						if (isset($stk['TotalDuration'])) {
							if ($stk['TotalDuration'] <= 10000)		echo '<td style="background-color:green;">'.$stk['TotalDuration'].'</td>';
							else									echo '<td style="background-color:red;">'.$stk['TotalDuration'].'</td>';
						} else										echo '<td style="background-color:red;">Unknown</td>';
					echo '</tr>';
				}
				else {
					echo '<tr>';
						echo '<td>'.$i.'</td>';
						echo '<td>X</td>';
						echo '<td>'.$favor.'</td>';
						echo '<td>'.$file.'</td>';
					echo '</tr>';
				}
			}
			echo '</table>';
		}
		else echo 'No favorites yet.<br>';
		echo '<br>';
	}
	function updateFavorites($operation,$reference1,$reference2) {
		$fav = glob('Favorites/*.fav');
		usort($fav,'cdate_desc');
		
		echo 'Favorites count: '.count($fav).'<br>';
		foreach($fav as $favor) {
			$file = file_get_contents($favor);
			if (!file_exists($file)) {
				if ($operation=='check') {
					echo $favor.' is broken as '.$file.' does not exist.<br>';
				} else if ($operation=='rename') {
					$newfile = str_replace($reference1, $reference2, $file);
					file_put_contents($favor, $newfile);
					echo $favor.' renamed from '.$file.' to '.$newfile.'.<br>';
				}
			}
		}
		echo'Favorites check complete.<br>';
	}
	
	//	Process Favorites ( Check / Update Path )
	$processFavorites = 0;
	if ($processFavorites) {
		// updateFavorites('rename','WhatsApp Stickers/','WA-Media/WhatsApp Stickers/');
		// updateFavorites('rename','WhatsApp Sticker Packs/','WA-Media/WhatsApp Sticker Packs/');
		// updateFavorites('rename','2026-05-WAStks','2026-04');
		
		//cleanUpFavorites();
		//updateFavorites('check','','');
		//updateFavorites('rename','Privatepacks/','privatepacks/');
		//updateFavorites('rename','PrivatePacks/','privatepacks/');
		//updateFavorites('rename','packs/','packs/spuqui.');
		showFavoritesDetails();
	}
	
	//	Process translation of emojis json
	$translateEmojis = 0;
	if ($translateEmojis) {
		echo '<br>';
		// translate Emojis json to another language
		$language = 'PT';
		$emojisLanguageV17 = [];
		
		// load emojis in English
		if (file_exists('emojis-latest.json')) {
			$emojisENcoded = file_get_contents('emojis-latest.json');
			$emojisEN = json_decode($emojisENcoded, true);
			echo 'Loaded emojis in English<br>';
			if (file_exists($language.'.annotations.json')) {
				$annotationsLanguagecoded = file_get_contents($language.'.annotations.json');
				$annotationsLanguage = json_decode($annotationsLanguagecoded, true);
				echo 'Loaded annotations in language '.$language.'<br>';
			}
			if (file_exists($language.'.annotationsDerived.json')) {
				$annotationsLanguageDcoded = file_get_contents($language.'.annotationsDerived.json');
				$annotationsLanguageD = json_decode($annotationsLanguageDcoded, true);
				echo 'Loaded annotations Derived in '.$language.'<br>';
			}
			
			// Load version 17 file as fallback
			$v17Filename = 'emojis-17-'.$language.'.json';
			if (file_exists($v17Filename)) {
				$v17Coded = file_get_contents($v17Filename);
				$v17Decoded = json_decode($v17Coded, true);
				// Index version 17 entries by sample or id for quick lookup
				if (isset($v17Decoded['emojis'])) {
					foreach ($v17Decoded['emojis'] as $v17Item) {
						$emojisLanguageV17[$v17Item['sample']] = $v17Item;
					}
				}
				echo 'Loaded version 17 fallback file: '.$v17Filename.'<br>';
			}

			// print_r($annotationsPT['annotations']['annotations']);
			foreach($emojisEN['emojis'] as $emj) {
				// print_r($emj['sample']);
				$id = $emj['id'];
				$code = $emj['code'];
				$sample = $emj['sample'];
				$cat =  $emj['cat'];
				$subcat =  $emj['subcat'];
				$name = '';
				$keywords = [];
				
				if (isset($annotationsLanguage['annotations']['annotations'][$sample])) {
					$name = implode(", ", $annotationsLanguage['annotations']['annotations'][$sample]['tts']);
					$keywords = $annotationsLanguage['annotations']['annotations'][$sample]['default'];
				} else {
					if (isset($annotationsLanguageD['annotationsDerived']['annotations'][$sample])) {
						$name = implode(", ", $annotationsLanguageD['annotationsDerived']['annotations'][$sample]['tts']);
						$keywords = $annotationsLanguageD['annotationsDerived']['annotations'][$sample]['default'];
					} else {
						// Fallback to version 17 if available
						if (isset($emojisLanguageV17[$sample])) {
							$name = $emojisLanguageV17[$sample]['name'];
							$keywords = $emojisLanguageV17[$sample]['keywords'];
						} else {
							// Final fallback to English
							$name = $emj['name'];
							$keywords = $emj['keywords'];
						}
					}
				}
				$emojisLanguage['emojis'][] = ['id' => $id, 'code' => $code, 'sample' => $sample, 'cat' => $cat, 'subcat' => $subcat, 'name' => $name, 'keywords' => $keywords];
			}
			file_put_contents('emojis-latest-'.$language.'.json', json_encode($emojisLanguage, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
			echo 'Saved emojis-latest-'.$language.'.json';
		}
	}
	

echo'</div>';



?>