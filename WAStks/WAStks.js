//	App Variables
let selectedTheme;
let filteredFolder;
let caller;
let previouscaller = document.getElementById('clipBoard');
let catsToSearch = [];
let videoStream = null;
let scanning = false;
let isOwner = false;

//	System Functions
function getTimestamp() {
	const now = new Date();
	let hour = now.getHours();
	let minute = now.getMinutes();
	let second = now.getSeconds();
	if ( hour   < 10 ) {hour   = '0'+hour;}
	if ( minute < 10 ) {minute = '0'+minute;}
	if ( second < 10 ) {second = '0'+second;}
	return hour+':'+minute+':'+second;
}
function getSimpleTimestamp() {
	const now = new Date();
	let hour = now.getHours();
	let minute = now.getMinutes();
	let ampm;
	if ( hour > 12 ) {
		hour = hour - 12;
		ampm = 'PM';
	} else {
		ampm = 'AM';
	}
	if ( minute < 10 ) {minute = '0'+minute;}
	return hour+':'+minute+' '+ampm;
}
function getFullDate() {
    const now = new Date();
    const options = { month: 'long', day: 'numeric', year: 'numeric' };
    return new Intl.DateTimeFormat('en-US', options).format(now);
}
function getCookie(name) {
    var nameEQ = name + "=";
    var ca = document.cookie.split(';');
    for(var i=0;i < ca.length;i++) {
        var c = ca[i];
        while (c.charAt(0)==' ') c = c.substring(1,c.length);
        if (c.indexOf(nameEQ) == 0) return c.substring(nameEQ.length,c.length);
    }
    return null;
}
function setCookie(name,value,days) {
    var expires = "";
    if (days) {
        var date = new Date();
        date.setTime(date.getTime() + (days*24*60*60*1000));
        expires = "; expires=" + date.toUTCString();
    }
    document.cookie = name + "=" + (value || "")  + expires + "; path=/";
}
function audioPlay(audioSource) {
  const audioPlayer = document.querySelector('#audioPlayer');
  audioPlayer.src = audioSource;
  audioPlayer.play();
}
function themeSet(kind) {
	setCookie('selectedTheme',kind,1);
	
	const b = document.querySelector('body');
	
	if (kind=="light") {
		b.style.setProperty('--color',					'var(--light-color)');
		b.style.setProperty('--color-title',			'var(--light-color-title)');
		b.style.setProperty('--background-color',		'var(--light-background-color)');
		b.style.setProperty('--background-title',		'var(--light-background-title)');
		b.style.setProperty('--background-img',			'var(--light-background-img)');
		b.style.setProperty('--background-input',		'var(--light-background-input)');
		b.style.setProperty('--background-myinput',		'var(--light-background-myinput)');
		b.style.setProperty('--background-sysinput',	'var(--light-background-sysinput)');
		b.style.setProperty('--background-sys',			'var(--light-background-sys)');
		b.style.setProperty('--custom-green',			'var(--light-custom-green)');
		b.style.setProperty('--background-color-inv',	'var(--dark-background-color)');
		b.style.setProperty('--background-img-inv',		'var(--dark-background-img)');

		b.style.setProperty('--background-position',	'var(--real-background-position)');
		b.style.setProperty('--background-size',		'var(--real-background-size)');
	}
	if (kind=="dark") {
		b.style.setProperty('--color',					'var(--dark-color)');
		b.style.setProperty('--color-title',			'var(--dark-color-title)');
		b.style.setProperty('--background-color',		'var(--dark-background-color)');
		b.style.setProperty('--background-title',		'var(--dark-background-title)');
		b.style.setProperty('--background-img',			'var(--dark-background-img)');
		b.style.setProperty('--background-input',		'var(--dark-background-input)');
		b.style.setProperty('--background-myinput',		'var(--dark-background-myinput)');
		b.style.setProperty('--background-sysinput',	'var(--dark-background-sysinput)');
		b.style.setProperty('--background-sys',			'var(--dark-background-sys)');
		b.style.setProperty('--custom-green',			'var(--dark-custom-green)');
		b.style.setProperty('--background-color-inv',	'var(--light-background-color)');
		b.style.setProperty('--background-img-inv',		'var(--light-background-img)');
							 
		b.style.setProperty('--background-position',	'var(--real-background-position)');
		b.style.setProperty('--background-size',		'var(--real-background-size)');
	}
	if (kind=="avdlight") {
		b.style.setProperty('--color',					'var(--avd-light-color)');
		b.style.setProperty('--color-title',			'var(--avd-light-color-title)');
		b.style.setProperty('--background-color',		'var(--avd-light-background-color)');
		b.style.setProperty('--background-title',		'var(--avd-light-background-title)');
		b.style.setProperty('--background-img',			'var(--avd-light-background-img)');
		b.style.setProperty('--background-input',		'var(--avd-light-background-input)');
		b.style.setProperty('--background-myinput',		'var(--avd-light-background-myinput)');
		b.style.setProperty('--background-sysinput',	'var(--avd-light-background-sysinput)');
		b.style.setProperty('--background-sys',			'var(--avd-light-background-sys)');
		b.style.setProperty('--custom-green',			'var(--avd-light-custom-green)');
		b.style.setProperty('--background-color-inv',	'var(--avd-dark-background-color)');
		b.style.setProperty('--background-img-inv',		'var(--avd-dark-background-img)');

		b.style.setProperty('--background-position',	'var(--avd-background-position)');
		b.style.setProperty('--background-size',		'var(--avd-background-size)');
	}
	if (kind=="avddark") {
		b.style.setProperty('--color',					'var(--avd-dark-color)');
		b.style.setProperty('--color-title',			'var(--avd-dark-color-title)');
		b.style.setProperty('--background-color',		'var(--avd-dark-background-color)');
		b.style.setProperty('--background-title',		'var(--avd-dark-background-title)');
		b.style.setProperty('--background-img',			'var(--avd-dark-background-img)');
		b.style.setProperty('--background-input',		'var(--avd-dark-background-input)');
		b.style.setProperty('--background-myinput',		'var(--avd-dark-background-myinput)');
		b.style.setProperty('--background-sysinput',	'var(--avd-dark-background-sysinput)');
		b.style.setProperty('--background-sys',			'var(--avd-dark-background-sys)');
		b.style.setProperty('--custom-green',			'var(--avd-dark-custom-green)');
		b.style.setProperty('--background-color-inv',	'var(--avd-light-background-color)');
		b.style.setProperty('--background-img-inv',		'var(--avd-light-background-img)');
							 
		b.style.setProperty('--background-position',	'var(--avd-background-position)');
		b.style.setProperty('--background-size',		'var(--avd-background-size)');
	}
	if (kind=="system") {
		b.style.setProperty('--color',					'var(--system-color)');
		b.style.setProperty('--color-title',			'var(--system-color-title)');
		b.style.setProperty('--background-color',		'var(--system-background-color)');
		b.style.setProperty('--background-title',		'var(--system-background-title)');
		b.style.setProperty('--background-img',			'var(--system-background-img)');
		b.style.setProperty('--background-input',		'var(--system-background-input)');
		b.style.setProperty('--background-myinput',		'var(--system-background-myinput)');
		b.style.setProperty('--background-sysinput',	'var(--system-background-sysinput)');
		b.style.setProperty('--background-sys',			'var(--system-background-sys)');
		b.style.setProperty('--custom-green',			'var(--system-custom-green)');
		b.style.setProperty('--background-color-inv',	'var(--system-background-color-inv)');
		b.style.setProperty('--background-img-inv',		'var(--system-background-img-inv)');

		b.style.setProperty('--background-position',	'var(--real-background-position)');
		b.style.setProperty('--background-size',		'var(--real-background-size)');
	}
	document.getElementById('themePickerTog').classList.remove('toggled');
	if (!document.getElementById('themePicker').classList.contains('softhide')) document.getElementById('themePicker').classList.add('softhide');
}
function show(e,manysecs) {
	document.getElementById(e).style.opacity = '1';
	document.getElementById(e).style.visibility = 'visible';
	const TimeoutID = setTimeout( function () {
		if (document.getElementById(e).lastTimeoutID == TimeoutID) {
			document.getElementById(e).style.opacity = '0';
			document.getElementById(e).style.visibility = 'hidden';
		}
	}, (manysecs * 1000));
	document.getElementById(e).lastTimeoutID = TimeoutID;
}
function toggle(elem) {
	const target = document.getElementById(elem);
	if (target) {
		target.classList.toggle('softhide');
		const targetTog = document.getElementById(elem+'Tog');
		if (targetTog) targetTog.classList.toggle('toggled');
	}
}
function loadContent(elementID, phpFile) {
    const target = document.getElementById(elementID);
    if (!target) return;

    return fetch(phpFile)
	.then(response => {
		if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
		return response.text();
	})
	.then(html => {
		target.innerHTML = html;
		// Re-scan for emoji tooltips in the new content
		if (typeof updateEmojiTitles === 'function') updateEmojiTitles(elementID);
	})
	.catch(err => console.error(`Failed to load ${phpFile}:`, err));
}
function updateDiv(parsedResponse, divID) {
    return new Promise((resolve) => {
        let divtoupdate = parsedResponse.getElementById(divID);
        if (divtoupdate) {
            let update = divtoupdate.innerHTML;
            let target = document.getElementById(divID);
            if (target) {
                target.innerHTML = update;
                updateEmojiTitles(divID);
            } else {
                console.log('Warning: Could not find ' + divID + ' in current document');
            }
        } else {
            console.log('Warning: Could not find ' + divID + ' in server response');
        }
        // Signal that the DOM manipulation is finished
        resolve();
    });
}
async function post(command, reference) {
    let data = new FormData();
    let reqID = Date.now();
	data = await preparePost(data, command, reference, reqID);
	
	fetch('fetch.php', { method: "POST", body: data })
    .then(response => { return response.text(); })
    .then(htmlString => {
        const parser = new DOMParser();
        const parsedResponse = parser.parseFromString(htmlString, "text/html");
		
		postSuccessful(parsedResponse, command, reference, reqID);
    })
    .catch(error => { console.error(error); });
}
async function preparePost(data, command, reference, reqID) {
	data.append(command, reference);
	data.append('reqID', reqID);
	if (command=='Assemble') {
		const seqnum = document.getElementById('ImgSeq'+reference).value;
		const FPS = document.getElementById('FPS_'+seqnum).value;
		const FirstFrameDuration = document.getElementById('FirstFrameDuration_'+seqnum).value;
		const showcmd = document.getElementById('showcmd_'+seqnum).checked;
		let FirstFrame = 'first';
		if (document.getElementById('last'+seqnum).checked == true) {
			FirstFrame = 'last';
		}
		data.append('FPS', FPS);
		data.append('FirstFrame', FirstFrame);
		data.append('FirstFrameDuration', FirstFrameDuration);
		data.append('ShowCommand', showcmd);
	}
	else if (command=='Convert2WebP') {
		const seqnum = document.getElementById('ImgSeq'+reference).value;
		let QualityValue = document.getElementById('Quality_'+seqnum);
		if (QualityValue) {
			data.append('Quality', QualityValue.value);
			setCookie('Quality', QualityValue.value, 7);
		}
	}
	else if (command=='Disassemble') {
		const index = document.getElementById('workshop'+reference);
		if (index) {
			const FrameCount = document.getElementById(index.value+'FrameCount');
			if (FrameCount) {	data.append('FrameCount', FrameCount.value);}
			else {				console.log(getTimestamp()+' Error: '+reference+' has NO FrameCount');}
			const first = document.getElementById(index.value+'first');
			if (first) {		data.append('first', first.value);	}
			const FFD = document.getElementById(index.value+'ffd');
			if (FFD) {			data.append('FFD', FFD.value);}
		} else {				console.log(getTimestamp()+' Error: Index not found');	}
	}
	else if (command=='ToggleFav') {
		const filename = reference;
		const i = document.getElementById('workshop'+filename).value;
		data.append('workshopindex', i);
		
		let source;
		sourceElem = document.getElementById('workshop'+i+'obg');
		if (sourceElem) source = sourceElem.getAttribute('src');
		if (source) data.append('src', source);

	}
	else if (command=='SaveEmojis') {
		const filename = reference;
		const i = document.getElementById('workshop'+filename).value;
		data.append('workshopindex', i);
		
		const emoji1 = document.getElementById(i+'_emoji1');
		const emoji2 = document.getElementById(i+'_emoji2');
		const emoji3 = document.getElementById(i+'_emoji3');
		
		if (emoji1)	data.append('emoji1', emoji1.innerText);
		if (emoji2)	data.append('emoji2', emoji2.innerText);
		if (emoji3)	data.append('emoji3', emoji3.innerText);

	}
	else if (command=='Rename') {
		// const index = document.getElementById('workshop'+reference).value;
		const renameto = document.getElementById(reference+'renameto').value;
		const audio = document.getElementById(reference+'audio').checked;
		const emojis = document.getElementById(reference+'emojis').checked;
		const log = document.getElementById(reference+'log').checked;
		const timestamp = getTimestamp();
		data.append('renameto', renameto);
		data.append('audio', audio);
		data.append('emojis', emojis);
		data.append('log', log);
		console.log(timestamp+' Rename '+reference+' to '+renameto+' audio:'+audio+' emojis:'+emojis+' log:'+log);
	}
	else if (command=='Refresh') { if (reference=='Manifest') goToPage('serverChatPage'); }
	else if (command=='Update') goToPage('serverChatPage');
	else if (command=='Prepare') { goToPage('serverChatPage'); }
	else if (command=='Clean') { goToPage('serverChatPage'); }
	else if ((command=='zrokShare')||(command=='zrokStop')) {
		document.getElementById('serverChatPage').scrollIntoView({ behavior: 'smooth' });
	}
	else if (command == 'LinkRemote') {
		try {
			const urlObj = new URL(reference);
			const basename = reference.split('/').pop(); 
			const filename = basename.replace(/\.[^/.]+$/, ""); 
			
			let response;
			try {
				response = await fetch(reference); 
			} catch (corsErr) {
				const path = urlObj.pathname.startsWith('/') ? urlObj.pathname.substring(1) : urlObj.pathname;
				const fetchUrl = `${urlObj.origin}/fetch.php?get_file=${encodeURIComponent(path)}`;
				response = await fetch(fetchUrl);
			}

			const blob = await response.blob();
			data.append('sticker_blob', blob, basename);

			// Find the card to check for audio
			const card = document.querySelector(`.stickercardholder[data-filename="${filename}"]`);
			const audioBtn = card?.querySelector('button[title="Audio"]');

			if (audioBtn) {
				const audioUrl = audioBtn.getAttribute('data-src');
				const audioBasename = audioUrl.split('/').pop();
				const aUrlObj = new URL(audioUrl);
				
				let aResponse;
				try {
					aResponse = await fetch(audioUrl);
				} catch (e) {
					// Use the same gate; the PHP now handles the audio mime-type
					const aPath = aUrlObj.pathname.startsWith('/') ? aUrlObj.pathname.substring(1) : aUrlObj.pathname;
					const aFetchUrl = `${aUrlObj.origin}/fetch.php?get_file=${encodeURIComponent(aPath)}`;
					aResponse = await fetch(aFetchUrl);
				}

				if (aResponse.ok) {
					const aBlob = await aResponse.blob();
					data.append('audio_blob', aBlob, audioBasename);
					console.log(`${getTimestamp()} Audio blob prepared: ${audioBasename}`);
				}
			}

		} catch (err) {
			console.error("LinkRemote preparation failed:", err);
		}
	}
	else if (command == 'Save') {
		if (reference == 'OwnerName') {
			const OwnerNameInput = document.getElementById('ownerName');
			if (OwnerNameInput) {
				let OwnerName = OwnerNameInput.value;
				data.append('OwnerName', OwnerName);
			}
		}
		else if (reference == 'DeviceName') {
			const DeviceNameInput = document.getElementById('deviceName');
			if (DeviceNameInput) {
				let DeviceName = DeviceNameInput.value;
				data.append('DeviceName', DeviceName);
			}
		}
		else if (reference == 'Publisher') {
			const PublisherInput = document.getElementById('publisher');
			if (PublisherInput) {
				let Publisher = PublisherInput.value;
				data.append('Publisher', Publisher);
			}
		}
	}
	
	if ( (command=='Link') || (command=='LinkRemote') ) {
		const filename = reference.split('/').pop();
		clientRequest('Link '+filename, reqID);
		console.log(getTimestamp()+' Link '+filename+' from '+reference);
	} else {
		clientRequest(command+' '+reference, reqID);
		console.log(getTimestamp()+' '+command+' '+reference);
	}
	
	return data;
}
async function postSuccessful(parsedResponse, command, reference, reqID) {
	let serverResponse = parsedResponse.querySelectorAll('div.serverMsgDiv');
	serverResponse.forEach(msg => {
		console.log(msg.textContent.trim());
		serverMsg(msg.outerHTML, reqID);
		if (command=='ToggleFav') {
			const favCountElem = document.getElementById('favCount');
			if (favCountElem) {
				let favCount = favCountElem.innerText;
				if (msg.textContent.includes('added')) {
					favCount = parseInt(favCount) + 1;
				} else if (msg.textContent.includes('removed')) {
					favCount = parseInt(favCount) - 1;
				}
				favCountElem.innerText = favCount;
			}
		}
	});
	
	if (command=='Clear') {
		if (reference=='ImgSeq') { loadContent('imgseq', 'imgseq.php'); document.getElementById('stickers').style.display="block"; }
		else if (reference=='Workshop') { loadContent('workshop', 'workshop.php');	}
	}
	else if (command=='ToggleFav') {
		const filename = reference;
		const stkcard = document.querySelector(`span.stickercardholder[data-filename="${filename}"]`);
		if (stkcard) { stkcard.classList.toggle('favorites'); }
		//updateDiv(parsedResponse, index+'webpactions');
		const workshopcardindex = document.getElementById('workshop'+filename);
		if (workshopcardindex) {
			const workshopcard = document.getElementById('workshop'+workshopcardindex.value+'card');
			if (workshopcard) updateDiv(parsedResponse, 'workshop'+workshopcardindex.value+'card');
		}
	}
	else if (command=='MoveIntoPackage') {	updateDiv(parsedResponse, 'workshop');	}
	else if (command=='MoveIntoPrivatePackage') {	updateDiv(parsedResponse, 'workshop');	}
	else if (command=='RemoveCollection') {	updateDiv(parsedResponse, 'collections-content');	}
	else if (command=='Link') {
		await updateDiv(parsedResponse, 'workshop');
		const PackageNameInput = document.getElementById("PackageName");
		const stickerPackName = document.getElementById("stickerPackName");
		if (stickerPackName && PackageNameInput) PackageNameInput.value = stickerPackName.value;
		document.getElementById('workshopPage').scrollIntoView({ behavior: 'smooth' });
	}
	else if (command=='LinkRemote') {
		await updateDiv(parsedResponse, 'workshop');
		const PackageNameInput = document.getElementById('PackageName');
		const stickerPackName = document.getElementById('stickerPackName');
		if (stickerPackName && PackageNameInput) PackageNameInput.value = stickerPackName.value;
		document.getElementById('workshopPage').scrollIntoView({ behavior: 'smooth' });
		const basename = reference.split('/').pop();
		const filename = basename.replace('.webp', '');
		const stkcard = document.querySelector(`span.stickercardholder[data-filename="${filename}"]`);
		const stkcardEmojis = stkcard.querySelectorAll('button.emoji');
		// console.log(stkcardEmojis);
		const workshopcard = document.querySelector(`div.workshopCard[data-filename="${filename}"]`);
		const wscardEmojis = workshopcard.querySelectorAll('button.signemojiinput');
		let emojisUpdated = false;
		// console.log(wscardEmojis);
		if (stkcardEmojis.length && wscardEmojis.length) {
			stkcardEmojis.forEach((btn, index) => {
				if (wscardEmojis[index].innerText == "") {
					wscardEmojis[index].innerText = btn.innerText.trim();
					emojisUpdated = true;
					console.log('Updated emoji value of '+wscardEmojis[index].id);
				}
			});
			if (emojisUpdated) post('SaveEmojis', filename);
		}
	}
	else if (command=='Unlink') {
		updateDiv(parsedResponse, 'workshop');
		toggleSignature('');
	}
	else if (command=='BackToPng') {	updateDiv(parsedResponse, 'imgseq'); document.getElementById('serverChatPage').scrollIntoView({ behavior: 'smooth' }); }
	else if (command=='Disassemble') {	updateDiv(parsedResponse, 'imgseq'); document.getElementById('serverChatPage').scrollIntoView({ behavior: 'smooth' }); }
	else if (command=='Assemble') {		updateDiv(parsedResponse, 'workshop'); document.getElementById('workshopPage').scrollIntoView({ behavior: 'smooth' }); }
	else if (command=='Convert2WebP') {
		const seqnum = document.getElementById('ImgSeq'+reference).value;
		updateDiv(parsedResponse, seqnum+'ImgSeq');
		updateDiv(parsedResponse, 'workshop');
	}
	else if ((command=='DeleteWebPSequence') || (command=='DeletePNGSequence')) {
		updateDiv(parsedResponse, 'imgseq');
	}
	else if (command=='SaveEmojis') {
		const filename = reference;
		const i = document.getElementById('workshop'+filename).value;
		console.log('Updating only div "workshop'+i+'card"');
		updateDiv(parsedResponse, 'workshop'+i+'card');
		document.getElementById('searchInput').value="";
		callEmojiPicker('clipBoard');
	}
	else if (command=='Rename') {
		updateDiv(parsedResponse, 'workshop');
		document.getElementById('workshopPage').scrollIntoView({ behavior: 'smooth' });
	}
	else if (command=='Update') {
		if (reference!='Server') {
			updateDiv(parsedResponse, 'workshop'); document.getElementById('workshopPage').scrollIntoView({ behavior: 'smooth' });
		}
	}
	else if (command=='Refresh') {
		if (reference=='Manifest') {
			updateDiv(parsedResponse, 'owner-server-content');
			await buildStickersFromManifest();
			filteredFolder = getCookie('filteredFolder');
			if (filteredFolder) {
				const filterButton = document.querySelector('button[title="filteredFolder"]');
				if (filterButton) toggleFolderFilter(filteredFolder);
			}
		}
		else if (reference=='Stickers') {
			isOwner = getCookie('owner_auth');
			if (isOwner) updateDiv(parsedResponse, 'owner-server-content');
			await buildStickersFromManifest();
			filteredFolder = getCookie('filteredFolder');
			if (filteredFolder) {
				const filterButton = document.querySelector('button[title="filteredFolder"]');
				if (filterButton) toggleFolderFilter(filteredFolder);
			}
		}
		else if (reference=='ImgSeq') {	loadContent('imgseq', 'imgseq.php'); }
		else if (reference=='Workshop') { loadContent('workshop', 'workshop.php'); }
		const request = document.getElementById('cr'+reqID);
		if (request) {
			react = request.querySelector('span.react');
			request.classList.add('success');
			react.innerHTML = '👍';
			react.style.display = 'flex';
			scrollToBottomOfDiv('serverChat');
		}
	}
	else if ((command=='zrokShare')||(command=='zrokStop')) {
		updateDiv(parsedResponse, 'owner-server-content');
	}
	scrollToBottomOfDiv('serverChat');
}
function dragOverHandler(ev) {
	ev.preventDefault();
	ev.dataTransfer.dropEffect = "link";
}
function dropHandlerWorkshop(ev) {
    ev.preventDefault();

    // 1. Check for Internal/Remote URL (The "String" kind)
    const urlData = ev.dataTransfer.getData("text/uri-list") || ev.dataTransfer.getData("text/plain");
    
    if (urlData) {
        //console.log("DRAGGED URL/PATH:", urlData);
		try {
			const url = new URL(urlData);
			const isLocal = (url.origin === window.location.origin);

			if (isLocal) {
				console.log("Verdict: LOCAL - Path:", url.pathname);
				localPath = decodeURIComponent(url.pathname);
				post('Link', localPath.substring(1));
			} else {
				console.log("Verdict: REMOTE - Full URL:", urlData);
				linkSticker(urlData);
			}
		} catch (e) {
			console.error("Invalid URL dropped:", urlData);
		}
		return; // Exit early if we found a URL
	}

    // 2. Check for Local Files (The "File" kind)
    if (ev.dataTransfer.items) {
        [...ev.dataTransfer.items].forEach((item) => {
            if (item.kind === "file") {
                const file = item.getAsFile();
                console.log("LOCAL FILE:", file.name);
                // processFile(file);
            }
        });
    }
}
//	Dynamic Height for accounting the Onscreen Keyboard
const adjustDynamicHeight = () => {
    const currentHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    document.querySelector('html').style.setProperty('--v-height', `${currentHeight}px`);
};
if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', adjustDynamicHeight);
    window.visualViewport.addEventListener('scroll', adjustDynamicHeight);
}

//	Server Chat Functions
function systemMsg(msg) {
	const msgHTML = `<div class="systemMsgDiv">
						<div class="systemMsg">
							${msg}
						</div>
					</div>`;
	serverMsg(msgHTML,'');
}
function clientRequest(msg,reqID) {
	const message = '<div class=clientRequestDiv id="cr'+reqID+'"><div class=clientRequest>'+msg+' <div class=timestamp>'+getTimestamp()+' <img height=14 src="assets/tick.webp"></div></div><span class=react></span></div>';
	document.getElementById('serverChat').innerHTML += message;
	scrollToBottomOfDiv('serverChat');
}
function fullServerMsg(msg) {
	const msgHTML = `<div class="serverMsgDiv">
						<img width="40px" src="assets/ghost_1f47b_Spuqui.webp">
						<div class="serverMsg">
							<div class="timestamp">${getTimestamp()}</div>
								${msg}
							</div>
					</div>`;
	serverMsg(msgHTML,'');
}
function serverMsg(msg,reqID) {
	const request = document.getElementById('cr'+reqID);
	if (request) {
		react = request.querySelector('span.react');
		if (msg.includes('reply up')) {
			request.classList.add('success');
			react.innerHTML = '👍';
			react.style.display = 'flex';
			if (msg) document.getElementById('serverChat').innerHTML += msg;
			scrollToBottomOfDiv('serverChat');
		} else if (msg.includes('reply down')) {
			request.classList.add('failed');
			react.innerHTML = '👎';
			react.style.display = 'flex';
			document.getElementById('serverChat').innerHTML += msg;
			scrollToBottomOfDiv('serverChat');
		} else {
			document.getElementById('serverChat').innerHTML += msg;
			scrollToBottomOfDiv('serverChat');
		}
	} else {
		document.getElementById('serverChat').innerHTML += msg;
		scrollToBottomOfDiv('serverChat');
	}
}
function scrollToBottomOfDiv(divId) {
	const divElement = document.getElementById(divId);
	divElement.scrollTop = divElement.scrollHeight;
}
function toggleChatMode(isChat) {
	const searchInput = document.getElementById('searchInput');
	const sendBtn = document.getElementById('sendBtn');
	const docsMenu = document.getElementById('docsMenu');
	const mediaMenu = document.getElementById('mediaMenu');

	if (isChat) {
		searchInput.placeholder = "Message";
		sendBtn.style.display = "flex";
		// Hide menus to make room for the message
		if (docsMenu) docsMenu.style.display = "none";
		if (mediaMenu) mediaMenu.style.display = "none";
	} else {
		searchInput.placeholder = "Search";
		sendBtn.style.display = "none";
		if (docsMenu) docsMenu.style.display = "flex";
		if (mediaMenu) mediaMenu.style.display = "flex";
	}
}
function sendMessage() {
	const input = document.getElementById('searchInput');
	const msg = input.value.trim();
	if (msg != '') {
		// post is your existing function to talk to server-chat.php
		post('ClientMessage', msg);
		input.value = '';
		toggleChatMode(false);
	}
}

//	Navigation Functions
function hardtoggleflex(elem) {
	const target = document.getElementById(elem);
	if (target) {
		if (target.style.display != 'flex') {
			target.style.display = 'flex';
		} else {
			target.style.display = 'none';
		}
	}
}
function toggleStickers() {
	if (stickers.style.display!='none') {
		stickers.style.display='none';
		scrollToBottomOfDiv('serverChat');
	} else {
		stickers.style.display='block';
		scrollToBottomOfDiv('serverChat');
	}
}
function showStickers() {
	if (stickers.style.display=='none') {
		stickers.style.display='block';
		scrollToBottomOfDiv('serverChat');
	}
}
function hideStickers() {
	if (stickers.style.display=='block') {
		stickers.style.display='none';
		scrollToBottomOfDiv('serverChat');
	}
}
function toggleSearch() {
	const allStickers = document.getElementById("allStickers");
	const stickerSearchTog = document.getElementById("stickerSearchTog");
	if (stickerSearchTog) if (stickerSearchTog.classList.contains('toggled')) {
		stickerSearchTog.classList.remove('toggled');
		stickerSearchTog.value="";
		notsearchablestkcards = allStickers.querySelectorAll('span.stickercardholder:not(.searchable)');
		if (notsearchablestkcards) notsearchablestkcards.forEach( function (stkcard) {
			if (stkcard.classList.contains('hide')) stkcard.classList.remove('hide');
		});
		updateVisibleStickersCount();
	} else {
		toggleFolderFilter('');
		stickerSearchTog.classList.add('toggled');
		notsearchablestkcards = allStickers.querySelectorAll('span.stickercardholder:not(.searchable)');
		if (notsearchablestkcards) notsearchablestkcards.forEach( function (stkcard) {
			if (!stkcard.classList.contains('hide')) stkcard.classList.add('hide');
		});
		updateVisibleStickers(searchInput.value);
		updateVisibleStickersCount();
		searchInput.focus();
	}
}
function toggleFolderFilter(folder) {
	clearAllFilterVisuals();
	const stickerSearchTog = document.getElementById("stickerSearchTog");
	if (stickerSearchTog) if (stickerSearchTog.classList.contains('toggled')) {
		stickerSearchTog.classList.remove('toggled');
		stickerSearchTog.value="";
		notsearchablestkcards = allStickers.querySelectorAll('span.stickercardholder:not(.searchable)');
		if (notsearchablestkcards) notsearchablestkcards.forEach( function (stkcard) {
			if (stkcard.classList.contains('hide')) stkcard.classList.remove('hide');
		});
		updateVisibleStickersCount();
	}
	const StickerCards = document.getElementById('allStickers').querySelectorAll("span.stickercardholder");
	const allFolders = document.getElementById('allFolders');
	let searchMode = stickerSearchTog.classList.contains('toggled');
	if (folder) {
		// Apply a folder filter
		const folderToggles = allFolders.querySelectorAll('button.toggled');
		folderToggles.forEach( function (togs) {
			togs.classList.remove('toggled');
		} );
		const folderToggle = allFolders.querySelector(`button[title='${folder}']`);
		if (folderToggle) {
			if (!folderToggle.classList.contains('toggled')) folderToggle.classList.add('toggled');
			setCookie('filteredFolder',folder,1);
			// console.log("folder: ", JSON.stringify(folder));
			let packName = folder;
			if (folder.startsWith("packs/")) {
				packName = folder.slice(6);
				let ownerName;
				const ownerNameSpan = document.getElementById('owner_name');
				if (ownerNameSpan) ownerName = ownerNameSpan.innerText.trim();
				if (ownerName && packName.startsWith(ownerName.toLowerCase() + '.')) {
					let prefixLength = ownerName.length + 1;
					packName = packName.slice(prefixLength);
				}
			} else if (folder.startsWith("privatepacks/")) {
				packName = folder.slice(13);
			} else if (folder.startsWith("WA-Media/")) {
				packName = folder.slice(9);
			} else if (folder.startsWith("User-Media/Stickers/")) {
				packName = folder.slice(20);
			}
			if (packName.startsWith("_private/")) packName = packName.slice(9);
			if (packName.startsWith("_")) packName = packName.slice(1);
			// console.log("packName: ", JSON.stringify(packName));
			
			const packNameInput = document.getElementById('PackageName');
			if (packNameInput) packNameInput.value = packName;
			
			const stickerPackNameInput = document.getElementById('stickerPackName');
			if (stickerPackNameInput) stickerPackNameInput.value = packName;
			
			if (StickerCards) StickerCards.forEach( function (stkcard) {
				let show = false;
				if (folder=='Favorites') {
					if (stkcard.classList.contains('favorites')) show = true;
				} else {
					const cardfolder = stkcard.getAttribute("data-folder");
					if (cardfolder) if (cardfolder == folder) show = true;
				}
				
				if (!show) {
					if (!stkcard.classList.contains('hide')) stkcard.classList.add('hide');
					if (!stkcard.classList.contains('folderfiltered')) stkcard.classList.add('folderfiltered');
				} else {
					if (searchMode) {
						if (stkcard.classList.contains('searchable')) {
							if (stkcard.classList.contains('hide')) stkcard.classList.remove('hide');
						}
						if (stkcard.classList.contains('folderfiltered')) stkcard.classList.remove('folderfiltered');
					} else {
						if (stkcard.classList.contains('hide')) stkcard.classList.remove('hide');
						if (stkcard.classList.contains('folderfiltered')) stkcard.classList.remove('folderfiltered');
					}
				}
			} );
		} else {
			const favCount = document.getElementById('favCount');
			if (favCount) if ( Number(favCount.innerText) > 0 ) toggleFolderFilter('Favorites');
			else {
				const WAStickers = document.querySelector('button[title="WA-Media/WhatsApp Stickers"]');
				if (WAStickers) toggleFolderFilter('WA-Media/WhatsApp Stickers');
				else {
					const UserStickers = document.querySelector('button[title="User-Media/Stickers"]');
					if (UserStickers) toggleFolderFilter('User-Media/Stickers');
				}
			}
		}
	} else {
		// Clear all filters
		setCookie('filteredFolder','',1);
		if (StickerCards) StickerCards.forEach( function (stkcard) {
			// Remove folder-specific tracking
			stkcard.classList.remove('folderfiltered');
			
			// Nuclear reset: If we aren't in search mode, nothing should be hidden
			if (!searchMode) {
				stkcard.classList.remove('hide');
			} else {
				// If searching, only show searchable items
				if (stkcard.classList.contains('searchable')) {
					stkcard.classList.remove('hide');
				} else {
					stkcard.classList.add('hide');
				}
			}
		} );
		
		const stickerPackNameInput = document.getElementById('stickerPackName');
		if (stickerPackNameInput) stickerPackNameInput.value="";

		const folderToggles = allFolders.querySelectorAll('button.toggled');
		folderToggles.forEach( function (togs) {
			togs.classList.remove('toggled');
		} );
	}
	
	if (searchMode) {
		updateVisibleStickers(searchInput.value);
	}
	updateVisibleStickersCount();
}
function clearAllFilterVisuals() {
    const allStickers = document.getElementById('allStickers');
	if (allStickers) {
		// 1. Target every possible button in the filter bar
		const filterButtons = allStickers.querySelectorAll('.folderButton button');
		filterButtons.forEach(btn => {
			btn.classList.remove('toggled');
			btn.classList.remove('active');
		});

		// 2. Clear Search UI (Optional but recommended for a 'Total Reset')
		const stickerSearchTog = document.getElementById("stickerSearchTog");
		if (stickerSearchTog) {
			stickerSearchTog.classList.remove('toggled');
			stickerSearchTog.value = "";
		}
		const stickerPackNameInput = document.getElementById('stickerPackName');
		if (stickerPackNameInput) stickerPackNameInput.value="";
	}
}
function stkzoom(index) {
	const img = document.getElementById(index+'img');
	const StickerCard = document.getElementById(index+'card');
	const audioButton = StickerCard.querySelector('button[title=Audio]');
	let audioSource = "";
	if (audioButton) audioSource = audioButton.getAttribute('data-src');
	
	const container = document.getElementById('allStickers');
	
	const stkcardbox = StickerCard.getBoundingClientRect();
	const containerbox = container.getBoundingClientRect();
	//console.log('StkCardWidth:'+stkcardbox.width+' StkCardHeight:'+stkcardbox.height);
	//console.log('ContainerWidth:'+containerbox.width+' ContainerHeight:'+containerbox.height);

	let scale;
	const maxscaleX = containerbox.width / stkcardbox.width;
	const maxscaleY = containerbox.height / stkcardbox.height;
	if (maxscaleY > maxscaleX)	scale = maxscaleX;
	else						scale = maxscaleY;
	//console.log('Scale:'+scale+' MaxScaleX:'+maxscaleX+' MaxScaleY:'+maxscaleY);

	const from_x = stkcardbox.left + stkcardbox.width/2;
	let to_x = from_x;
	if (from_x < (containerbox.left + 3*stkcardbox.width))
		to_x = containerbox.left + stkcardbox.width/2*(scale + 1);
	if (from_x > (containerbox.right - 3*stkcardbox.width))
		to_x = containerbox.right - stkcardbox.width/2*(scale + 1);
	//console.log('from_x:'+from_x+' to_x:'+to_x);

	const from_y = stkcardbox.top + stkcardbox.height/2;
	const to_y = containerbox.top + containerbox.height/2;
	//console.log('from_y:'+from_y+' to_y:'+to_y);
	
	const offset_x = ( to_x - from_x ) / scale;
	const offset_y = ( to_y - from_y ) / scale;
	//console.log('offset_x:'+offset_x+' offset_y:'+offset_y);

	img.setAttribute( 'onclick', 'stkzoomOut(\''+index+'\');');
	StickerCard.style.position = 'absolute';
	StickerCard.style.zIndex = 10;
	StickerCard.style.backgroundColor = 'rgba(var(--background-input),0.9)';
	StickerCard.style.transform = 'scale('+scale+') translateX('+offset_x+'px) translateY('+offset_y+'px)';
	if (audioSource) { audioPlay(audioSource); }
	const webpActionsTop = StickerCard.querySelector('span.webpactions-top');
	if (webpActionsTop) webpActionsTop.style.opacity = 1;
}
function stkzoomOut(index) {
	const img = document.getElementById(index+'img');
	const StickerCard = document.getElementById(index+'card');
	img.setAttribute( 'onclick', 'stkzoom(\''+index+'\');');
	img.setAttribute( 'style', 'cursor:pointer;');
	StickerCard.style.transform = 'scale(1)';
	StickerCard.style.backgroundColor = '';
	const webpActionsTop = StickerCard.querySelector('span.webpactions-top');
	if (webpActionsTop) webpActionsTop.style.opacity = 0.2;
	setTimeout( function () {
		StickerCard.style.zIndex = '';
		StickerCard.style.position = 'static';
	}, 500 );
}
function goToPage(pageId) {
    document.getElementById(pageId).scrollIntoView({ behavior: 'smooth' });
}
function toggleCollections() {
	const overlay = document.getElementById('workshopOverlay');
	const container = document.getElementById('collections');
	if (container.classList.contains('hide')) {
		container.classList.remove('hide');
		const urlParams = new URLSearchParams(window.location.search);
		const collection = urlParams.get('collection') || '';
		loadContent('collections', `collections.php?collection=${encodeURIComponent(collection)}`);
		overlay.classList.add('active');
	} else {
		container.classList.add('hide');
		overlay.classList.remove('active');
	}
}
function refreshStickers() {
	const stickersSource = document.getElementById('stickersSource');
	if (stickersSource) {
		if (stickersSource.title=="Home Collection") {
			post('Refresh', 'Stickers');
		} else {
			buildStickersFromManifest();
		}
		goToPage('serverChatPage');
	}
}
function howtoinstall() {
	document.getElementById('ownerLoginPage').scrollIntoView({ behavior: 'smooth'});
	hideStickers();
}

//	Emojis / Search
async function buildEmojisFrom(pathfile) {
    try {
        // 1. Fetch and parse the JSON file
        const response = await fetch(pathfile);
        const decoded = await response.json();
        
        // 2. Access the 'emojis' array
        const emojis = decoded.emojis;

        // 3. Find your container (make sure this ID exists in your HTML)
        const container = document.getElementById('emojis');
        
        // Clear previous content if necessary
        container.innerHTML = '';

        // 4. Generate the HTML buttons
        const html = emojis.map(emj => {
            // Join keywords array into a space-separated string (like PHP implode)
            const keywords = emj.keywords.join(" ");
            
            // Build the button string using Template Literals
            return `
                <button 
                    id="emj${emj.id}" 
                    code="${emj.code}" 
                    class="emoji shadow" 
                    onclick="emojicopy('${emj.sample}')" 
                    title="${emj.name}" 
                    cat="${emj.cat}" 
                    subcat="${emj.subcat}" 
                    keywords="${keywords}" 
                    sample="${emj.sample}">
                    ${emj.sample}
                </button>
            `.trim();
        }).join('\n');

        // 5. Inject into the DOM
        container.insertAdjacentHTML('beforeend', html);

    } catch (error) {
        console.error("Error loading emojis:", error);
    }
}
function clearClipboard() {
	if (document.getElementById('clipBoardPlaceholder').classList.contains('softhide')) document.getElementById('clipBoardPlaceholder').classList.remove('softhide');
	document.getElementById('clipBoard').value = "";
	document.getElementById('emojiDetails').innerHTML = '';
	document.getElementById('emojiDetails').style.opacity = 0;
	if (caller) caller.value = "";
	const cleanClipBoard = document.getElementById("cleanClipBoard");
	if (cleanClipBoard) cleanClipBoard.style.display="none";

	navigator.clipboard.writeText('');
}
function updateEmojiDetails(sample) {
	emojiBtn = document.querySelector('button[sample="'+sample+'"]');
	if (emojiBtn) {
		const kwString = emojiBtn.getAttribute('keywords') || "";
		const kwHtml = kwString.split(' ')
			.map(word => `<span class="kw-item">${word}</span>`)
			.join('');
		const title = '<span class=emojiTitle>'+emojiBtn.title+'</span>';
		const keywords = '<span class=emojiKeywords>'+kwHtml+'</span>';
		document.getElementById('emojiDetails').innerHTML = title+keywords;
		document.getElementById('emojiDetails').style.opacity = 1;
	}
}
function emojicopy(text) {
	const searchInput = document.getElementById('searchInput');
	const clipBoard = document.getElementById('clipBoard');
	const stickerSearchTog = document.getElementById("stickerSearchTog");
	const clipBoardPlaceholder = document.getElementById("clipBoardPlaceholder");
	const cleanClipBoard = document.getElementById("cleanClipBoard");
	
	if (cleanClipBoard) cleanClipBoard.style.display="flex";
	updateEmojiDetails(text);
	show('emojiDetails',7);
	if (stickerSearchTog) {
		if (stickerSearchTog.classList.contains('toggled')) {
			stickerSearchTog.value = text;
			searchInput.value = text;
			updateVisibleStickers(text);
		}
	}
	if (caller) {
		if (caller == clipBoard) {
			clipBoard.value = text;
			if (!clipBoardPlaceholder.classList.contains('softhide')) clipBoardPlaceholder.classList.add('softhide');
			navigator.clipboard.writeText(text);
		} else {
			caller.innerText = text;
		}
	}
	else {
		clipBoard.value = text;
		if (!clipBoardPlaceholder.classList.contains('softhide')) clipBoardPlaceholder.classList.add('softhide');
		navigator.clipboard.writeText(text);
	}
}
function callEmojiPicker(callerID) {
	const clipBoard = document.getElementById('clipBoard');
	const searchInput = document.getElementById('searchInput');
	if (callerID) {
		caller = document.getElementById(callerID);
		if (caller!=previouscaller) {
			// Switches to new caller
			previouscaller.classList.remove('toggled');
			caller.classList.add('toggled');
			//if (caller.classList.contains('signemojiinput')) {
			//	if (window.innerWidth < window.innerHeight) {
			//		document.getElementById('stickers').style.display='none';
			//	}
			//}
			if (window.innerWidth > window.innerHeight) searchInput.focus();
			previouscaller = caller;
		}
		else {
			previouscaller.classList.remove('toggled');
			previouscaller = clipBoard;
			caller = clipBoard;
			caller.classList.add('toggled');
		}
	}
}
function toggleCatFilter(cat) {
	if (catsToSearch.includes(cat)) {
		// Deactivates category filter
		setCatFilterState(cat, 0);
	} else {
		// Activates category filter
		setCatFilterState(cat, 1);
	}
}
function setCatFilterState(cat, newState) {
	const emojis = document.getElementById('emojis');
	document.getElementById(cat).filterState = newState;
	if (newState=="0") {
		// Category filter has been deactivated
		const thisCategory = emojis.querySelectorAll("[cat='"+cat+"']");
		(Object.keys(thisCategory)).forEach(key => {
			thisCategory[key].classList.toggle("hide", 1);
		})
		document.getElementById(cat).style.opacity = 0.6;
		document.getElementById(cat).classList.remove('toggled');
		const i = catsToSearch.indexOf(cat);
		catsToSearch.splice(i, 1);
		//console.log("Category filter deactivated for "+cat);
	} else {
		// Category filter has been activated
		const thisCategory = emojis.querySelectorAll("[cat='"+cat+"']");
		(Object.keys(thisCategory)).forEach(key => {
			thisCategory[key].classList.toggle("hide", 0);
		})
		document.getElementById(cat).style.opacity = 1;
		document.getElementById(cat).classList.add('toggled');
		catsToSearch.push(cat);
		//console.log("Category filter activated for "+cat);
	}
	// console.log("Current category filters: ", catsToSearch);
	updateVisible();
}
function searchAll() {
	const searchInput = document.getElementById('searchInput');
	const categoryButtons = document.getElementById("emojiCategs").querySelectorAll("button.cat");
	(Object.keys(categoryButtons)).forEach(key => {
		categoryButtons[key].style.opacity = 0.6;
		categoryButtons[key].classList.remove('toggled');
	})
	catsToSearch = [];
	// console.log("Category filters deactivated for all categories");
	updateVisible();
	searchInput.focus();
}
function getEmojiName(sample) {
	const allEmojis = document.getElementById('emojis');
	if (allEmojis) {
		const match = allEmojis.querySelector('button[sample="'+sample+'"]');
		if (match) return match.title;
	}
}
function updateEmojiTitles(container) {
	const cont = document.getElementById(container);
	if (cont) {
		const emojis = cont.querySelectorAll('button.emoji.Language');
		emojis.forEach( function (e){
			if (getEmojiName(e.innerHTML)) e.title = getEmojiName(e.innerHTML);
		} );
	} else {
		console.log('Could not find element of ID '+container);
	}
}
function updateVisible() {
	const emojis = document.getElementById('emojis');
	const value = searchInput.value.toLowerCase();
	const allEmojis = emojis.querySelectorAll("button");
	(Object.keys(allEmojis)).forEach(key => {
		if (typeof catsToSearch !== 'undefined') {
			if (catsToSearch.length == 0) {
				const name = allEmojis[key].getAttribute('title').toLowerCase();
				const keywords = allEmojis[key].getAttribute('keywords').toLowerCase();
				const sample = allEmojis[key].getAttribute('sample');
				const isVisible = name.includes(value) || keywords.includes(value) || value.includes(sample);
				allEmojis[key].classList.toggle("hide", !isVisible);
			} else {
				const name = allEmojis[key].getAttribute('title').toLowerCase();
				const keywords = allEmojis[key].getAttribute('keywords').toLowerCase();
				const sample = allEmojis[key].getAttribute('sample');
				const wasFound = name.includes(value) || keywords.includes(value) || value.includes(sample);

				const cat = allEmojis[key].getAttribute('cat');
				const isCatFiltered = catsToSearch.includes(cat);

				const isVisible = wasFound && isCatFiltered;
				allEmojis[key].classList.toggle("hide", !isVisible);
			}
		}
		else {
			const name = allEmojis[key].getAttribute('title').toLowerCase();
			const keywords = allEmojis[key].getAttribute('keywords').toLowerCase();
			const sample = allEmojis[key].getAttribute('sample');
			const isVisible = name.includes(value) || keywords.includes(value) || value.includes(sample);
			allEmojis[key].classList.toggle("hide", !isVisible);
		}
	});
	const stickerSearchTog = document.getElementById("stickerSearchTog");
	if (stickerSearchTog) {
		if (stickerSearchTog.classList.contains('toggled')) {
			updateVisibleStickers(value);
		}
	}
}
function updateVisibleStickers(value) {
	allStickers = document.getElementById('allStickers');
	if (allStickers) {
		let singletarget;
		const stickerSearchTog = document.getElementById('stickerSearchTog');
		if (stickerSearchTog.classList.contains('toggled')) {
			if (value=="") stickerSearchTog.value = "";
			singletarget = stickerSearchTog.value;
		} else {
			singletarget = "";
		}
		const searchableStickerCards = allStickers.querySelectorAll("span.stickercardholder.searchable");
		if (searchableStickerCards) searchableStickerCards.forEach( function (stkcard) {
			let show = false;
			if (value) {
				if (singletarget) {
					const cardbuttons = stkcard.querySelectorAll("button.emoji");
					if (cardbuttons) cardbuttons.forEach( function (cb) {
						const cardemoji = cb.innerHTML;
						if ( value==cardemoji )	show = true;
					});
				} else {
					const cardbuttons = stkcard.querySelectorAll("button.emoji");
					if (cardbuttons) cardbuttons.forEach( function (cb) {
						const cardemoji = cb.innerHTML;
							const ResultEmoji = emojis.querySelector("button[sample='"+cardemoji+"']");
							if (ResultEmoji) if (!ResultEmoji.classList.contains('hide'))	show = true;
					});
					const stkfilename = stkcard.dataset.filename.toLowerCase();
					const stkfolder = stkcard.dataset.folder.replace(/[_-]/g, ' ').toLowerCase();
					const stkpackname = stkcard.dataset.packName.replace(/[_-]/g, ' ').toLowerCase();
					if (stkfilename.includes(value)) show = true;
					if (stkfolder.includes(value)) show = true;
					if (stkpackname.includes(value)) show = true;
				}
			} else {
				show = true;
			}
			if (!show) {
				if (!stkcard.classList.contains('hide'))	stkcard.classList.add('hide');
			} else {
				if (stkcard.classList.contains('hide'))		stkcard.classList.remove('hide');
			}
		} );
		updateVisibleStickersCount();
	}
}
function updateVisibleStickersCount() {
	const allStickers = document.getElementById("allStickers");
	if (allStickers) visiblestkcards = allStickers.querySelectorAll('span.stickercardholder:not(.hide)');
	const visibleStickersCount = visiblestkcards.length;
	const visibleStickersCountSpan = document.getElementById("visibleStickersCount");
	if (visibleStickersCountSpan) visibleStickersCountSpan.innerHTML = visibleStickersCount;
}
function updateAllStickersCount() {
	const allStickers = document.getElementById("allStickers");
	if (allStickers) stkcards = document.getElementById('allStickers').querySelectorAll('span.stickercardholder');
	const allStickersCount = stkcards.length;
	const allStickersCountSpan = document.getElementById("allStickersCount");
	if (allStickersCountSpan) allStickersCountSpan.innerHTML = allStickersCount;
}
function toggleLanguage() {
	const languageMenuDiv = document.getElementById('languageMenu');
	if (languageMenuDiv.classList.contains('softhide')) {
		languageMenuDiv.classList.remove('softhide');
	} else {
		languageMenuDiv.classList.add('softhide');
	}
}
async function setLanguageEnglish() {
	await buildEmojisFrom('emojis-latest.json');
	updateEmojiTitles("allStickers");
	document.getElementById('languageMenu').classList.add('softhide');
	document.getElementById('language').innerHTML='🇺🇸';
	document.getElementById('searchInput').placeholder='Search';
	setCookie('Language','English',30);
	
}
async function setLanguagePortuguese() {
	await buildEmojisFrom('emojis-latest-PT.json');
	updateEmojiTitles("allStickers");
	document.getElementById('languageMenu').classList.add('softhide');
	document.getElementById('language').innerHTML='🇧🇷';
	document.getElementById('searchInput').placeholder='Pesquisar';
	setCookie('Language','Portuguese',30);
}
async function setLanguageSpanish() {
	await buildEmojisFrom('emojis-latest-ES.json');
	updateEmojiTitles("allStickers");
	document.getElementById('languageMenu').classList.add('softhide');
	document.getElementById('language').innerHTML='🇪🇸';
	document.getElementById('searchInput').placeholder='Buscar';
	setCookie('Language','Spanish',30);
}

//	Camera
function tick() {
    const video = document.getElementById('video');
    const canvasElement = document.getElementById('canvas');
    const canvas = canvasElement.getContext('2d', { willReadFrequently: true });

    // Only process if the video is actually playing and receiving data
    if (video.readyState === video.HAVE_ENOUGH_DATA && scanning) {
        canvasElement.height = video.videoHeight;
        canvasElement.width = video.videoWidth;
        
        // Draw the current video frame onto the hidden canvas
        canvas.drawImage(video, 0, 0, canvasElement.width, canvasElement.height);
        
        // Extract the raw RGBA pixel data from the canvas
        const imageData = canvas.getImageData(0, 0, canvasElement.width, canvasElement.height);
        
        // The jsQR magic happens here
		const code = jsQR(imageData.data, imageData.width, imageData.height, {
			inversionAttempts: "attemptBoth", // Now supports both Light and Dark themes
		});

        if (code) {
            // Success! Send the data to your handler
            handleScanResult(code.data);
            return; // Exit the loop
        }
    }
    
    // If no code found, request the next animation frame to try again
    if (scanning) {
        requestAnimationFrame(tick);
    }
}
async function startScanner() {
    const video = document.getElementById('video');
    const container = document.getElementById('camera-container');

    try {
        // Request access to the back camera specifically
        videoStream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: "environment" } 
        });
        
        // Link the camera stream to your video element
        video.srcObject = videoStream;
        video.setAttribute("playsinline", true); 
        video.play();
		
        // Show the container now that the stream is ready
        container.style.display = "flex";
		goToPage('serverChatPage');
        
        // Next step will be the 'tick' function to start scanning...
        scanning = true;
		requestAnimationFrame(tick);
		
    } catch (err) {
        console.error("Camera access denied or unavailable:", err);
        alert("Unable to access camera.");
    }
}
function stopScanner() {
    scanning = false;
	if (videoStream) {
        // Correctly shut down the camera hardware
        videoStream.getTracks().forEach(track => track.stop());
        videoStream = null;
    }
    document.getElementById('camera-container').style.display = "none";
}
function toggleScanner() {
    const container = document.getElementById('camera-container');
    const toggleBtn = document.getElementById('cameraTog');
	
	toggleBtn.classList.toggle('toggled');
    if (container.style.display === 'none') { startScanner(); }
	else									{ stopScanner();  }
}
function handleScanResult(scannedData) {
    toggleScanner(); 

    try {
        const url = new URL(scannedData);
        // Extract the IP or hostname (e.g., "192.168.68.103")
        const collection = url.hostname; 

        if (collection) {
            // Check if we are scanning ourselves (optional safety)
            if (collection === "localhost" || collection === "127.0.0.1") {
                alert("You are scanning your own local server.");
                return;
            }

            // Redirect to local app but pull data from the scanned IP
            window.location.href = `http://127.0.0.1:8269/?collection=${collection}`;
        }
    } catch (e) {
        console.error("Invalid QR Code:", scannedData);
        alert("This QR code does not contain a valid wastks link.");
    }
}

//	Owner section
function login() {
	document.getElementById('ownerLoginPage').scrollIntoView({ behavior: 'smooth' });
	document.getElementById('owner-passwd').focus();
}
async function ownerLogin() {
    const passwd = document.getElementById('owner-passwd');
	if (passwd.value!="") {
		let data = new FormData();
		const command = 'Authentication';
		const reference = 'Attempt';
		let reqID = Date.now();
		let password = passwd.value;
		data.append(command, reference);
		data.append('reqID', reqID);
		data.append('passwd', password);
		
		fetch("fetch.php", { method: "POST", body: data })
		.then(response => { return response.text(); })
		.then(htmlString => {
			const parser = new DOMParser();
			const parsedResponse = parser.parseFromString(htmlString, "text/html");
			// postSuccessful(parsedResponse, command, reference, reqID);
			let serverResponse = parsedResponse.querySelectorAll('div.serverMsgDiv');
			serverResponse.forEach(msg => {
				console.log(msg.textContent.trim());
				serverMsg(msg.outerHTML, reqID);
				if (msg.innerText.includes('Owner logged in')) {
					setCookie('owner_auth', password, 365);
					loadContent('owner-login','owner-login.php');
					buildStickersFromManifest();
				}
				else {
					passwd.value = "";
				}
			});
		});
	}
}
function ownerLogout() {
	fullServerMsg('Owner logged out');
	console.log(getTimestamp() + ' Owner logged out')
	setCookie('owner_auth', '', 0.0001);
	loadContent('owner-login','owner-login.php');
	buildStickersFromManifest();
}
async function unlockUI() {
	let isOwner = getCookie('owner_auth');
	if (isOwner) {
		const allStickers = document.getElementById('allStickers');
		const linkBtns = allStickers.querySelectorAll('button[title="Link"]');
		const workshopPage = document.getElementById('workshopPage');
		
		if (workshopPage.classList.contains('hide')) workshopPage.classList.remove('hide');
		loadContent('workshop','workshop.php');
		loadContent('imgseq','imgseq.php');
		if (linkBtns) linkBtns.forEach((btn) => btn.style.display = "flex");
	}
}
function indexMetadata() {
	const allStickersCount = Number(document.getElementById('localAllStickersCount').innerText);
	const showProgress = document.getElementById("showProgress");
	let resumeFrom = Number(getCookie('indexMetadata'));
	
	let data = new FormData();
    const reqID = Date.now();
	
	data.append('indexMetadata',resumeFrom);
	data.append('reqID', reqID);
	
	// console.log('resumeFrom='+resumeFrom);
	if ( (resumeFrom == 0) || (resumeFrom == allStickersCount) ) {
		goToPage('serverChatPage');
		clientRequest('Index metadata.', reqID);
		console.log(getTimestamp()+' Indexing metadata');
		updateProgress(0);
		if (showProgress) showProgress.classList.remove('softhide');
		resumeFrom=0;
	} else {
		console.log(getTimestamp()+' Resuming index of metadata from '+resumeFrom);
		let progress = resumeFrom/allStickersCount*100;
		updateProgress(progress.toFixed(2));
		if (showProgress) showProgress.classList.remove('softhide');
	}
	
    fetch('fetch.php', { method: "POST", body: data })
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return response.text();
    })
    .then(htmlString => {
        
		const parser = new DOMParser();
        const parsedResponse = parser.parseFromString(htmlString, "text/html");
		let serverResponse = parsedResponse.querySelectorAll('div.serverMsgDiv');
		serverResponse.forEach(msg => {
			if ( msg.innerHTML.includes('Updated ') ) {
				serverMsg(msg.outerHTML, reqID);
			}
			if ( msg.innerHTML.includes('Resume from index') ) {
				resumeFrom = parseInt(msg.innerHTML.slice(-10));
				setCookie('indexMetadata', resumeFrom, 0.01);
				if (Number.isFinite(resumeFrom)) {
					let progress = resumeFrom/allStickersCount*100;
					updateProgress(progress.toFixed(2));
					resumeIndexMetadata(reqID);
				}
			}
			else if ( msg.innerHTML.includes('Completed!') ) {
				serverMsg(msg.outerHTML, reqID);
				setCookie('indexMetadata', allStickersCount, 0.01);
				updateProgress(100);
				setTimeout(() => {showProgress.classList.add('softhide');}, 2000);
			}
			console.log(msg.textContent.trim());
		});
		if (serverResponse.length === 0 && htmlString.length > 0) {
			// If the server sent text but NO .serverMsgDiv, it's likely a PHP error
			fullServerMsg(htmlString);
		}
    })
    .catch(error => { console.error(error);	});
}
function resumeIndexMetadata(reqID) {
	const allStickersCount = Number(document.getElementById('localAllStickersCount').innerText);
	const showProgress = document.getElementById("showProgress");
	let resumeFrom = Number(getCookie('indexMetadata'));
	
	let data = new FormData();
	
	data.append('indexMetadata',resumeFrom);
	data.append('reqID', reqID);
	
	// console.log('resumeFrom='+resumeFrom);
	console.log(getTimestamp()+' Resuming index of metadata from '+resumeFrom);
	let progress = resumeFrom/allStickersCount*100;
	updateProgress(progress.toFixed(2));
	if (showProgress) showProgress.classList.remove('softhide');
	
    fetch('fetch.php', { method: "POST", body: data })
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return response.text();
    })
    .then(htmlString => {
        
		const parser = new DOMParser();
        const parsedResponse = parser.parseFromString(htmlString, "text/html");
		let serverResponse = parsedResponse.querySelectorAll('div.serverMsgDiv');
		serverResponse.forEach(msg => {
			if ( msg.innerHTML.includes('Updated ') ) {
				serverMsg(msg.outerHTML, reqID);
			}
			if ( msg.innerHTML.includes('Resume from index') ) {
				resumeFrom = parseInt(msg.innerHTML.slice(-10));
				setCookie('indexMetadata', resumeFrom, 0.01);
				if (Number.isFinite(resumeFrom)) {
					let progress = resumeFrom/allStickersCount*100;
					updateProgress(progress.toFixed(2));
					resumeIndexMetadata(reqID);
				}
			}
			else if ( msg.innerHTML.includes('Completed!') ) {
				serverMsg(msg.outerHTML, reqID);
				setCookie('indexMetadata', allStickersCount, 0.01);
				updateProgress(100);
				setTimeout(() => {showProgress.classList.add('softhide');}, 2000);
			}
			console.log(msg.textContent.trim());
		});
		if (serverResponse.length === 0 && htmlString.length > 0) {
			// If the server sent text but NO .serverMsgDiv, it's likely a PHP error
			fullServerMsg(htmlString);
		}
    })
    .catch(error => { console.error(error);	});
}
function updateProgress(percentage) {
  const progressBar = document.getElementById("progressBar");
  const progressContainer = document.getElementById("progressContainer");
  if (progressBar) progressBar.style.width = percentage + "%";
  if (progressContainer) progressContainer.innerText = percentage + "%";
}
function savePrivateVisibility() {
	const privateVisibilityButton = document.querySelector('input[name="privatevisibility"]:checked');
	if (privateVisibilityButton) {
		let privateVisibility = privateVisibilityButton.value;
		setCookie('privateVisibility',privateVisibility,365);
		goToPage('serverChatPage');
		showStickers();
		refreshStickers();
	}
	
}
//	Workshop
async function linkSticker(url) {
	// 1. Convert the direct URL to a PHP-gated URL
    // From: http://192.168.68.100:8269/WA-Media/stk.webp
    // To:   http://192.168.68.100:8269/fetch.php?get_file=WA-Media/stk.webp
    
	const urlObj = new URL(url);
    let proxiedUrl = url;
	
	if (urlObj.hostname !== window.location.hostname) {
		const serverBase = urlObj.origin + '/fetch.php';
		// urlObj.pathname includes the leading slash, 
		// so we remove it to match your strpos($filePath, 'WA-Media/') === 0 check
		const filePath = urlObj.pathname.startsWith('/') ? urlObj.pathname.substring(1) : urlObj.pathname;
		proxiedUrl = `${serverBase}?get_file=${encodeURIComponent(filePath)}`;
	}	

    try {
        // 1. Fetch the file into browser memory as a Blob
        const response = await fetch(proxiedUrl);
        const blob = await response.blob();
        
        // Extract original filename from the URL
        const filename = url.split('/').pop(); 

        // 2. Prepare the payload for your LOCAL server
        const formData = new FormData();
        // Command is 'Link', Reference is the filename
        formData.append('LinkRemote', filename);
        // Pass the actual file binary
        formData.append('sticker_blob', blob, filename);
        formData.append('reqID', 'link_' + Date.now());

        // 3. POST to the local root (fetch.php)
        const localResponse = await fetch('fetch.php', {
            method: 'POST',
            body: formData
        });

		const result = await localResponse.text();
		const parser = new DOMParser();
		const parsedResponse = parser.parseFromString(result, "text/html");
		await updateDiv(parsedResponse, 'workshop');
        
    } catch (error) {
        console.error("Link failed:", error);
    }
}
function toggleSignature(filename) {
	const overlay = document.getElementById('workshopOverlay');
	const signForm = document.getElementById('signForm');
	
	// 1. Handle "Force Close" or empty call
	if (!filename || filename === '') {
		const currentSign = overlay.querySelector('#SignatureFor');
		if (currentSign) {
			const currentFilename = currentSign.value;
			const prevBtn = document.querySelector('button[title="ToggleSign '+currentFilename+'"]');
			if (prevBtn) prevBtn.classList.remove('toggled');
		}
		signForm.innerHTML = "";
		overlay.classList.remove('active');
		return;
	}

	const toggleBtn = document.querySelector('button[title="ToggleSign '+filename+'"]');
	if (overlay.classList.contains('active')) {
		const currentSign = overlay.querySelector('#SignatureFor');
		if (currentSign) {
			const currentFilename = currentSign.value;
			if (currentFilename == filename) {
				// Clear and deactivate overlay
				signForm.innerHTML = "";
				overlay.classList.remove('active');
				if (toggleBtn) toggleBtn.classList.remove('toggled');
			} else {
				// Deactivate previous toggleButton
				const prevtoggleBtn = document.querySelector('button[title="ToggleSign '+currentFilename+'"]');
				if (prevtoggleBtn) prevtoggleBtn.classList.remove('toggled');
				// Load signature for filename
				loadSignForm(filename);
				if (toggleBtn) toggleBtn.classList.add('toggled');
			}
		}
	} else {
		// Load signature for filename
		loadSignForm(filename);
		if (toggleBtn) toggleBtn.classList.add('toggled');
	}
}
function loadSignForm(filename) {
	let data = new FormData();
    data.append('GetExifForm', filename);

    fetch('fetch.php', {
        method: "POST",
        body: data
    })
    .then(response => response.text()) // Get the full page HTML
    .then(htmlString => {
        const parser = new DOMParser();
        const parsedResponse = parser.parseFromString(htmlString, "text/html");
        
        // Use your existing logic to find the new form in the returned HTML
        // Assuming your PHP puts the form inside an element with ID 'sign-form'
        const responseSignForm = parsedResponse.getElementById('signForm');
		const overlay = document.getElementById('workshopOverlay');
		const signForm = document.getElementById('signForm');
		
        if (responseSignForm && signForm && overlay) {
            signForm.innerHTML = responseSignForm.innerHTML;
			updateEmojiTitles('signForm');
            overlay.classList.add('active');
        } else {
            console.error("Could not find #signForm in server response");
        }
        
        // If you need to update other parts of the UI (like serverChat) 
        // you can call your updateDiv logic here too
        // updateDiv(parsedResponse, "workshopContent");
    })
    .catch(error => console.error('Workshop Fetch Error:', error));
}
function applySignatureTemplate() {
    const currentSign = document.getElementById('SignatureFor');
    if (!currentSign) return;

    const filename = currentSign.value;
    const form = document.getElementById('form-' + filename);
    if (!form) return;

    /* 1. Retrieve hidden data and input fields */
    const originPath = document.getElementById('origin-' + filename)?.value || "";
    const defaultPublisher = document.getElementById('default-pub-' + filename)?.value || "";
	const soundSha256 = document.getElementById('sound-sha256-' + filename)?.value.trim() || "";

    const soundSha256Input = form.querySelector('input[name="exif_data[sound-sha256]"]');
    const packInput = form.querySelector('input[name="exif_data[sticker-pack-name]"]');
    const newPackInput = document.getElementById('PackageName');
    const ownerNameSpan = document.getElementById('owner_name');
	if (ownerNameSpan) ownerName = ownerNameSpan.innerText.trim().toLowerCase();
    const pubInput = form.querySelector('input[name="exif_data[sticker-pack-publisher]"]');
    const idInput = form.querySelector('input[name="exif_data[sticker-pack-id]"]');
    const accessInput = form.querySelector('input[name="exif_data[accessibility-text]"]');

    let packName = "";
	let packNameShow = "";
    let accessibilityText = "";
	let workshopAudioSize = "";
	let workshopAudioHash = "";
	
    /* Sync Emojis from Card */
    const indexInput = document.getElementById('workshop' + filename);
    const i = (indexInput !== null) ? indexInput.value : null;
    const workshopCard = (i !== null) ? document.getElementById('workshop' + i + 'card') : null;

    if (workshopCard) {
        const workshopEmojis = Array.from(workshopCard.querySelectorAll('.workshopEmojis .emoji')).map(e => e.innerText);
        workshopEmojis.forEach((emoji, index) => {
            const editorInput = document.getElementById(`workshop_emoji_${index + 1}`);
            if (editorInput) editorInput.value = emoji;
        });
		const workshopAudio = workshopCard.querySelector('button[title="Play"]');
		if (workshopAudio) workshopAudioSize = workshopAudio.getAttribute('data-audio-size');
    }

    /* 2. Pack Name */
	if (packInput)		packName = packInput.value.trim();
	if (newPackInput)	packName = newPackInput.value.trim();

    /* 3. Logic for Origin Path extraction */
    if (originPath) {
        const lastSlash = originPath.lastIndexOf('/');
        const pathPart = originPath.substring(0, lastSlash);
        const filePart = originPath.substring(lastSlash + 1).replace('.webp', '').replace('_Sub_', '_');

        if (pathPart.includes('packs/')) {
            const parts = pathPart.split('packs/');
            if (parts[1]) packName = parts[1].split('/')[0];
			if (ownerName) {
				if (packName.startsWith(ownerName)) {
					prefixLength = ownerName.length + 1;
					packNameShow = packName.substring(prefixLength);
				}
			}
			if (packName.substring(0,1)=='_') packName = packName.substring(1);
        }
        
        if (packNameShow) {
			if (workshopAudioSize)
				accessibilityText = `${filePart} in ${packNameShow} with audio (${workshopAudioSize})`;
			else
				accessibilityText = `${filePart} in ${packNameShow}`;
		} else {
			if (workshopAudioSize)
				accessibilityText = `${filePart} in ${packName} with audio (${workshopAudioSize})`;
			else
				accessibilityText = `${filePart} in ${packName}`;
		}
    }
	else {
        if (workshopAudioSize)
			accessibilityText = `${filename} in ${packName} with audio (${workshopAudioSize})`;
		else
			accessibilityText = `${filename} in ${packName}`;
	}

    
    if (packName) {
        const unsubbedFilename = filename.replace('.webp', '').replace('_Sub_', '_');
		
        if (packNameShow) {
			if (workshopAudioSize)
				accessibilityText = `${unsubbedFilename} in ${packNameShow} with audio (${workshopAudioSize})`;
			else
				accessibilityText = `${unsubbedFilename} in ${packNameShow}`;
		} else {
			if (workshopAudioSize)
				accessibilityText = `${unsubbedFilename} in ${packName} with audio (${workshopAudioSize})`;
			else
				accessibilityText = `${unsubbedFilename} in ${packName}`;
		}
    }

    /* 4. Update the Standard Form Fields */
    if (packName) {
        if (packInput) {
			packInput.value = packName;
			if (packNameShow) packInput.value = packNameShow;
		}
        if (idInput) idInput.value = `app.spuqui.wastks.stickercontentprovider ${packName}`;
    }

    if (accessibilityText && accessInput) {
        accessInput.value = accessibilityText;
    }
	
	if (soundSha256 && soundSha256Input) {
        soundSha256Input.value = soundSha256;
    }

    if (pubInput && !pubInput.value.trim()) {
        pubInput.value = defaultPublisher;
    }

    console.log(`${getTimestamp()} Template Applied for ${filename}`);
}
function updateSignature(filename) {
	// 1. Target the specific form ID
	const formElement = document.getElementById('form-' + filename);
	if (!formElement) return console.error('Form not found for', filename);
	
	// 2. Capture all fields (Dynamic EXIF array + Emoji slots)
	let data = new FormData(formElement);
	
	// 3. Attach metadata for the PHP router
	data.append('UpdateEXIF', filename);
	const reqID = Date.now();
	data.append('reqID', reqID);
	
	clientRequest('Update signature for ' + filename, reqID);
	
	// 4. POST to server
	fetch('fetch.php', {
		method: "POST",
		body: data
	})
	.then(response => {
		if (!response.ok) throw new Error('Network response was not ok');
		return response.text();
	})
	.then(htmlString => {
		const parser = new DOMParser();
		const parsedResponse = parser.parseFromString(htmlString, "text/html");
		
		// Handle the Server Message (Success/Error log)
		let srvMsgElement = parsedResponse.getElementById(reqID);
		if (srvMsgElement) {
			serverMsg(srvMsgElement.outerHTML, reqID);
		}

		// 5. REFRESH THE EDITOR
		// We reload the form specifically to verify the file content changed.
		// This leaves the window open and the button "toggled" as requested.
		loadSignForm(filename);
	})
	.catch(error => { 
		console.error('Workshop Update Failed:', error);
	});
}
function toggleRenaming(filename) {
	const div = document.getElementById(filename+'renaming');
	const tog = document.getElementById(filename+'renametoggle');
	const input = document.getElementById(filename+'renameto');
	if (tog) tog.classList.toggle('toggled');
	if (div) div.classList.toggle('softhide');
	if (input) {
		if (tog.classList.contains('toggled'))
			setTimeout(() => {input.focus();}, 10);
		else
			setTimeout(() => {
				document.getElementById('view-pager').focus();
				if (window.innerWidth < window.innerHeight) {
					showStickers();
				}
			}, 10);
	}
}

function togglePhone(filename) {
	const overlay = document.getElementById('workshopOverlay');
	
	// 1. Handle "Force Close" or empty call
	if (!filename || filename === '') {
		const currentPhone = overlay.querySelector('#PhoneFor');
		if (currentPhone) {
			const currentFilename = currentPhone.value;
			const prevBtn = document.querySelector('button[title="TogglePhone '+currentFilename+'"]');
			if (prevBtn) prevBtn.classList.remove('toggled');
		}
		overlay.innerHTML = "";
		overlay.classList.remove('active');
		return;
	}

	const toggleBtn = document.querySelector('button[title="TogglePhone '+filename+'"]');
	if (overlay.classList.contains('active')) {
		const currentPhone = overlay.querySelector('#PhoneFor');
		if (currentPhone) {
			const currentFilename = currentPhone.value;
			if (currentFilename == filename) {
				// Clear and deactivate overlay
				overlay.innerHTML = "";
				overlay.classList.remove('active');
				if (toggleBtn) toggleBtn.classList.remove('toggled');
			} else {
				// Deactivate previous toggleButton
				const prevtoggleBtn = document.querySelector('button[title="TogglePhone '+currentFilename+'"]');
				if (prevtoggleBtn) prevtoggleBtn.classList.remove('toggled');
				// Load signature for filename
				loadPhoneForm(filename);
				if (toggleBtn) toggleBtn.classList.add('toggled');
			}
		}
	} else {
		// Load signature for filename
		loadPhoneForm(filename);
		if (toggleBtn) toggleBtn.classList.add('toggled');
	}
}
function loadPhoneForm(filename) {
	let data = new FormData();
    data.append('GetPhoneForm', filename);

    fetch('fetch.php', {
        method: "POST",
        body: data
    })
    .then(response => response.text())
    .then(htmlString => {
        const parser = new DOMParser();
        const parsedResponse = parser.parseFromString(htmlString, "text/html");
        
        const newForm = parsedResponse.getElementById('phone-form');
		const overlay = document.getElementById('workshopOverlay');
		
        if (newForm && overlay) {
            overlay.innerHTML = newForm.outerHTML;
            overlay.classList.add('active');
        } else {
            console.error("Could not find #phone-form in server response");
        }
        
    })
    .catch(error => console.error('Workshop Fetch Error:', error));
}
function updateLastSticker(filename, lastSticker) {
	let data = new FormData();
    data.append('updateLastSticker', filename);
    data.append('lastSticker', lastSticker);

    let reqID = Date.now();
	data.append('reqID', reqID);
	
	clientRequest('Update Phone\'s Last Sticker with '+filename, reqID);
	
    fetch('fetch.php', {
        method: "POST",
        body: data
    })
    .then(response => response.text())
    .then(htmlString => {
		const parser = new DOMParser();
        const parsedResponse = parser.parseFromString(htmlString, "text/html");
		postSuccessful(parsedResponse, 'updateLastSticker', filename, reqID);
		loadPhoneForm(filename);
    })
    .catch(error => console.error('Workshop Fetch Error:', error));
}

//	Stickers
async function buildStickersFromManifest() {
    const urlParams = new URLSearchParams(window.location.search);
    const collection = urlParams.get('collection');
    let manifestUrl;
	let remoteBaseUrl = "";

    if (collection) {
		// Regex to check for a valid IPv4 address (e.g., 192.168.1.100)
        const ipRegex = /^(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)){3}$/;
        const isNumericIP = ipRegex.test(collection);
        
        // Logic: 
        // 1. If it's a numeric IP, use HTTP and port 8269.
        // 2. If it's a domain (zrok, no-ip, etc.), use HTTPS and no port.
        const protocol = isNumericIP ? 'http:' : 'https:';
        const portSuffix = isNumericIP ? ':8269' : '';
		remoteBaseUrl = `${protocol}//${collection}${portSuffix}/`;
		manifestUrl = `proxy-fetch.php?get_remote_manifest=${encodeURIComponent(collection)}`;
		const stickersSource = document.getElementById('stickersSource');
		if (isNumericIP) {
			stickersSource.innerText = '🛜';
			stickersSource.title = 'LAN Collection: '+collection;
		} else {
			stickersSource.innerText = '🌐';
			stickersSource.title = 'WAN Collection: '+collection;
		}
    }
	else {
		const protocol = window.location.protocol;
		const host = window.location.hostname;
        const port = window.location.port;
        const isOwner = getCookie('owner_auth');
		if (isOwner) {
			const privateVisibility = getCookie('privateVisibility');
			if (privateVisibility=='hide')
				manifestUrl = `${protocol}//${host}:${port}/manifest.json?v=${Date.now()}`;
			else
				manifestUrl = `${protocol}//${host}:${port}/owner-manifest.json?v=${Date.now()}`;
		} else {
			manifestUrl = `${protocol}//${host}:${port}/manifest.json?v=${Date.now()}`;
		}
		stickersSource.innerText = '🏠';
		stickersSource.title = 'Home Collection';
    }

    try {
        const response = await fetch(manifestUrl, { credentials: 'include' });
        if (!response.ok) {
			if (collection) {
				fullServerMsg('Collection '+collection+' is offline. Please try again later.');
			} else {
				fullServerMsg('<span>Home Collection is not available. If you just installed the server, <button onclick="login()">login</button> with your password to create the manifest.</span>');
			}
			return;
		}
		const manifest = await response.json();

        if (manifest && Array.isArray(manifest.allStickers)) {
			// 1. Update Count
			const countSpan = document.getElementById('allStickersCount');
			if (countSpan) countSpan.innerText = manifest.allStickers.length;

			// 2. Render Sticker Grid
			const baseUrl = remoteBaseUrl;
			const grid = document.getElementById('allStickers');
			const stickerHtmlArray = manifest.allStickers.map((stk) => {
				const i = stk.id;
				let classList = "stickercardholder";
				let folder = stk.dirname ? stk.dirname.split(/[\\/]/).filter(Boolean).pop() || '' : '';
				if (stk.emojis && stk.emojis.length > 0 && !folder.startsWith('_')) classList += " searchable";
				if (stk.isFavorite) classList += " favorites";

				const placeholderBtn = `<button style="opacity:0;pointer-events:none;" disabled>⚠</button>`;
				
				// Inside your loop
				if (!stk.emojis || typeof stk.emojis.map !== 'function') {
					console.error("Found a broken sticker entry:", stk);
				}
				
				const emojiButtons = stk.emojis.map(e => 
					`<button title="Copy emoji" class="emoji Language" onclick="emojicopy('${e}')">${e}</button>`
				).join('');

				const audioBtn = stk.audioFile 
					? `<button title="Audio" draggable=true class="audio-draggable" data-src="${baseUrl}${stk.audioFile}" onclick="audioPlay('${baseUrl}${stk.audioFile}')">🔊</button>`
					: placeholderBtn;

				const favIcon = stk.isFavorite 
					? `<button title="Favorite">❤</button>`
					: placeholderBtn;

				const fullPath = `${stk.dirname}/${stk.filename}.webp`;
				const linkAction = collection 
					? `post('LinkRemote', '${baseUrl}${fullPath}')` 
					: `post('Link', '${fullPath}')`;
				const linkBtn = `<button title="Link" style="display:none;" onclick="${linkAction}">🔗</button>`;

				return `
					<span id="${i}cardholder" class="${classList}"
									data-id="${i}" 
									data-filename="${stk.filename}" 
									data-folder="${stk.dirname}" 
									data-pack-name="${stk['sticker-pack-name']}" 
									data-publisher="${stk['sticker-pack-publisher']}">
						<span id="${i}card" class="stickercard"> 
							<span class="webpactions" id="${i}webpactions">
								<span class="webpactions-top">
									<span>${favIcon}</span>
									<span>${audioBtn}</span>
									<span>${linkBtn}</span>
								</span>
								<span class="webpactions-bottom">
									<span></span>
									<span>${emojiButtons}</span>
									<span></span>
								</span>
							</span>
							<span class="webpimage">
								<img id="${i}img" class="imgtoload" 
									 title="${stk.dirname}/${stk.filename}" 
									 name="${stk.filename}" 
									 onclick="stkzoom(${i})"
									 src="assets/wastk.webp" 
									 data-src="${baseUrl}${stk.dirname}/${stk.filename}.webp">
							</span>
						</span>
					</span>`;
			});
			grid.innerHTML = stickerHtmlArray.join('');
			
			// 3. Render allFolders Bar
			const folderContainer = document.getElementById('allFolders');
			if (folderContainer) {
				let barHtml = "";

				// 1. MAIN BUTTONS: Favorites
				if (manifest.allFolders['Favorites'] !== undefined) {
					barHtml += buildFolderButtonJS('Favorites', manifest.allFolders['Favorites'], 'assets/favorites.webp');
				}

				// 2. STICKER PACKS: Individual buttons for each pack
				const packs = Object.keys(manifest.allFolders);
				const packSubfolders = packs.filter(f => f.startsWith('packs/') && f !== 'packs');
				packSubfolders.forEach(f => {
					const trayPath = `${baseUrl}${f}/_tray.png`;
					barHtml += buildStickerPackButtonJS(f, manifest.allFolders[f], trayPath);
				});

				// 3. PRIVATE STICKER PACKS: Individual buttons for each pack
				const privatePackSubfolders = packs.filter(f => f.startsWith('privatepacks/') && f !== 'privatepacks');
				privatePackSubfolders.forEach(f => {
					const trayPath = `${baseUrl}${f}/_tray.png`;
					barHtml += buildStickerPackButtonJS(f, manifest.allFolders[f], trayPath);
				});

				// 4. RECURSIVE FOLDERS (Stickers Branch) - Always Visible
				const folders = Object.keys(manifest.allFolders);
				const mSep = folders.find(f => f.includes('\\')) ? '\\' : '/';
				const WAlibRoot = 'WA-Media' + mSep + 'WhatsApp Stickers';
				const libRoot = 'User-Media' + mSep + 'Stickers';

				// Filter the manifest keys directly to ensure we have the exact strings for lookup
				const libraryFolderKeys = folders.filter(f => {
					return f === 'ComfyUI' || f === WAlibRoot || f === libRoot || f.startsWith(libRoot + mSep) || f.startsWith(libRoot + '/');
				});

				libraryFolderKeys.forEach(f => {
					const normalize = (path) => path.replace(/\\+|\//g, '/');
					const fNorm = normalize(f);
					const comfyNorm = normalize('ComfyUI');
					const libRootNorm = normalize(libRoot);
					const WAlibRootNorm = normalize(WAlibRoot);

					let parentPathNorm = "";
					if (fNorm !== libRootNorm) {
						const parts = fNorm.split('/');
						parts.pop();
						parentPathNorm = parts.join('/');
					}

					const isRoot = (fNorm === libRootNorm) || (fNorm === WAlibRootNorm);

					// Determine thumbnail immediately without lazy-loading placeholders
					const staticPlaceholder = 'assets/wastk.webp'; 
					let currentThumb = isRoot ? 'assets/wastk.webp' : null;
					if (f === 'ComfyUI') currentThumb = 'assets/comfyui.png';
					
					if (!currentThumb) {
						const firstStk = manifest.allStickers.find(s => s.dirname === f);
						currentThumb = firstStk ? `${baseUrl}${firstStk.dirname}${mSep}${firstStk.filename}.webp` : staticPlaceholder;
					}

					// BUILD BUTTON
					const count = manifest.allFolders[f];
					let btnHtml = buildFolderButtonJS(f, count, currentThumb);

					// Render without folder-hidden or pending attributes so everything stays visible
					btnHtml = btnHtml.replace('class="folderButton"', 
						`class="folderButton" data-lib="true" data-norm-path="${fNorm}" data-norm-parent="${parentPathNorm}"`);
					
					barHtml += btnHtml;
				});

				// FINAL ASSEMBLED RENDER
				folderContainer.innerHTML = barHtml;
			}
			
			// 4. Post-Render Logic
			requestAnimationFrame(() => {
				updateVisibleStickersCount();
				updateEmojiTitles('stickers');
				filteredFolder = getCookie('filteredFolder');
				if (filteredFolder) toggleFolderFilter(filteredFolder);
				unlockUI();
				if (typeof initStickerObserver === 'function') { initStickerObserver(); }
				showStickers();
				console.log(getTimestamp() + ' Finished Loading Stickers');
			});
		}
    } catch (e) {
        if (collection) {
			console.error('Collection '+collection+' is offline:', e);
			fullServerMsg('Collection '+collection+' is offline. Please try again later.');
		} else {
			console.error('Home Collection is offline:', e);
			fullServerMsg('Home Collection is offline. Please start your http server.');
		}
    }
}
function buildFolderButtonJS(folder, count, img) {
    const title = folder;

    // Equivalent to PHP's basename(folder)
    const baseName = folder ? folder.split('/').filter(Boolean).pop() : '';
    const isPrivate = ( baseName.startsWith('_') || folder.includes('private') );

    // If img exists, use an <img> tag. Otherwise, use the emoji as text.
    const isUrl = img && ( img.startsWith('http') || img.startsWith('WA-Media') || img.startsWith('User-Media') || img.startsWith('assets') );
    let imgHtml = isUrl ? `<img src="${img}">` : `📁`;

    // Prepend lock subicon if the folder name starts with '_'
    if (isPrivate) {
        imgHtml = imgHtml + `<span class="foldersubicon">🔒</span>`;
    }

    const spanId = folder === 'Favorites' ? 'id="favCount"' : '';

    return `
        <span class="folderButton">
            <button title="${title}" onclick="toggleFolderFilter('${folder}');">
                ${imgHtml}
            </button>
            <span ${spanId}>${count}</span>
        </span>`;
}
function buildStickerPackButtonJS(folder, count, img) {
    const isPrivate = (img && img.startsWith('privatepacks')) || (folder && folder.startsWith('privatepacks'));
    const isUrl = img && ( img.startsWith('http') || img.startsWith('packs') || img.startsWith('privatepacks') || img.startsWith('assets') );
    
    let imgHtml = isUrl ? `<img src="${img}">` : `📦`;
    
    // Prepend the lock subicon if this is a private pack
    if (isPrivate) {
        imgHtml = imgHtml + `<span class="foldersubicon">🔒</span>`;
    }
    
    const countStyle = (count >= 3 && count <= 30) 
        ? 'style="color:rgba(var(--custom-green),1);text-shadow:0.1vh 0.1vh black;"' 
        : 'style="color:red;text-shadow:0.1vh 0.1vh black;"';
        
    return `
        <span class="folderButton">
            <button title="${folder}" onclick="toggleFolderFilter('${folder}');">
                ${imgHtml}
            </button>
            <span ${countStyle}>${count}</span>
        </span>`;
}
function initStickerObserver() {
    const allStickers = document.getElementById('allStickers');
	if (allStickers) {
		const stickersToLoad = allStickers.querySelectorAll('.imgtoload');
		const options = { root: allStickers, threshold: 0.1 };

		const observer = new IntersectionObserver((entries, observer) => {
			entries.forEach(entry => {
				if (entry.isIntersecting) {
					const img = entry.target;
					img.src = img.dataset.src;
					img.classList.remove('imgtoload');
					img.classList.add('imgloaded');
					observer.unobserve(img);
				}
			});
		}, options);

		stickersToLoad.forEach(img => observer.observe(img));
	}
}
function enableHorizontalDrag(selector) {
    const slider = document.querySelector(selector);
    if (!slider) return;

    let isDown = false;
    let startX;
    let scrollLeft;

    slider.addEventListener('mousedown', (e) => {
        isDown = true;
        startX = e.pageX - slider.offsetLeft;
        scrollLeft = slider.scrollLeft;
		e.preventDefault(); // Stop text selection immediately
    });

    slider.addEventListener('mouseleave', () => {
        isDown = false;
    });

    slider.addEventListener('mouseup', () => {
        isDown = false;
    });

    slider.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - slider.offsetLeft;
        const walk = (x - startX) * 1.333; // Feel free to adjust multiplier
        slider.scrollLeft = scrollLeft - walk;
    });

    // Prevent image/button ghosting
    slider.addEventListener('dragstart', (e) => e.preventDefault());
}

//	Create Animated Sticker
let selectedVideoFile = null;
let selectedFileMeta = null;
let startTime = 0;
let endTime = 0;
let FRAME_STEP = 1 / 30;
let framingResizeBound = false;
const MIN_MASK_SIZE = 64;
let framingState = {
    videoWidth: 0,
    videoHeight: 0,
    x: 0,
    y: 0,
    size: 0,
    mode: 'zoom', // 'zoom' | 'letterbox'
    dragging: null // null | { type: 'move' | 'resize', handle?: string, startClientX: number, startClientY: number, startX: number, startY: number, startSize: number, scaleToSource: number }
};
let rawSnapshotDataUrl = null;
let keyRenderToken = 0;

function openVideoPicker() {
    const fileInput = document.getElementById('videoFileInput');
    if (fileInput) {
        fileInput.value = ''; // Reset so selecting the same file twice triggers 'change'
        fileInput.click();
    }
}
function getExposureFilterValue() {
    const slider = document.getElementById('exposureSlider');
    if (!slider) return 'none';

    const raw = parseFloat(slider.value);
    const ev = Number.isFinite(raw) ? raw : 0;

    // Exposure gain in EV stops: 2^ev (0 => 1.0, +1 => 2.0, -1 => 0.5)
    // Paired with subtle Lumetri-like contrast/saturation when exposure > 0
    const brightness = Math.pow(2, ev);
    if (Math.abs(ev) < 0.001) {
        return 'none';
    }

    return `brightness(${brightness.toFixed(3)}) contrast(1.15) saturate(1.05)`;
}
function applyFramingSnapshotExposure() {
    const snapshotImg = document.getElementById('framingSnapshotImg');
    if (!snapshotImg) return;

    snapshotImg.style.filter = getExposureFilterValue();
}
function hexToRgb(hex) {
    const clean = (hex || '#00ff00').replace('#', '').trim();
    if (clean.length !== 6) return { r: 0, g: 255, b: 0 };
    const num = parseInt(clean, 16);
    return {
        r: (num >> 16) & 255,
        g: (num >> 8) & 255,
        b: num & 255
    };
}
function despillRgb(r, g, b, keyRgb, spillStrength = 0.85) {
    let nr = r;
    let ng = g;
    let nb = b;

    if (keyRgb.g >= keyRgb.r && keyRgb.g >= keyRgb.b) {
        const otherMax = Math.max(nr, nb);
        if (ng > otherMax) {
            ng = ng - spillStrength * (ng - otherMax);
        }
    } else if (keyRgb.b >= keyRgb.r && keyRgb.b >= keyRgb.g) {
        const otherMax = Math.max(nr, ng);
        if (nb > otherMax) {
            nb = nb - spillStrength * (nb - otherMax);
        }
    } else {
        const otherMax = Math.max(ng, nb);
        if (nr > otherMax) {
            nr = nr - spillStrength * (nr - otherMax);
        }
    }

    return {
        r: Math.max(0, Math.min(255, Math.round(nr))),
        g: Math.max(0, Math.min(255, Math.round(ng))),
        b: Math.max(0, Math.min(255, Math.round(nb)))
    };
}
function renderProcessedSnapshot() {
    const snapshotImg = document.getElementById('framingSnapshotImg');
    const useColorKeyEl = document.getElementById('useColorKey');
    const colorKeyHexEl = document.getElementById('colorKeyHex');

    if (!snapshotImg || !rawSnapshotDataUrl) return;

    const useColorKey = Boolean(useColorKeyEl?.checked);
    const keyRgb = hexToRgb(colorKeyHexEl?.value);
    const currentToken = ++keyRenderToken;

    const srcImg = new Image();
    srcImg.onload = () => {
        if (currentToken !== keyRenderToken) return;

        if (!useColorKey) {
            snapshotImg.src = rawSnapshotDataUrl;
            applyFramingSnapshotExposure();
            renderFramingViews();
            return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = srcImg.naturalWidth || srcImg.width;
        canvas.height = srcImg.naturalHeight || srcImg.height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx || !canvas.width || !canvas.height) return;

        ctx.drawImage(srcImg, 0, 0);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imgData.data;

        // Match FFmpeg colorkey similarity (0.18) and blend (0.12) in 0..1 RGB space
        const similarity = 0.18;
        const blend = 0.12;
        const maxNormDist = Math.sqrt(3); // Max RGB Euclidean distance in [0..1]^3

        for (let i = 0; i < data.length; i += 4) {
            const rawR = data[i];
            const rawG = data[i + 1];
            const rawB = data[i + 2];

            // Apply spill suppression first, matching filter order
            const despilled = despillRgb(rawR, rawG, rawB, keyRgb, 0.85);
            data[i] = despilled.r;
            data[i + 1] = despilled.g;
            data[i + 2] = despilled.b;

            const dr = (rawR - keyRgb.r) / 255;
            const dg = (rawG - keyRgb.g) / 255;
            const db = (rawB - keyRgb.b) / 255;
            const normDist = Math.sqrt(dr * dr + dg * dg + db * db) / maxNormDist;

            if (normDist <= similarity) {
                data[i + 3] = 0;
            } else if (blend > 0 && normDist < similarity + blend) {
                const factor = (normDist - similarity) / blend;
                data[i + 3] = Math.round(data[i + 3] * factor);
            }
        }

        ctx.putImageData(imgData, 0, 0);
        snapshotImg.src = canvas.toDataURL('image/png');
        applyFramingSnapshotExposure();
        renderFramingViews();
    };
    srcImg.src = rawSnapshotDataUrl;
}
function attachStartFrameSnapshot(previewVideo) {
    const snapshotImg = document.getElementById('framingSnapshotImg');
    if (snapshotImg) {
        snapshotImg.removeAttribute('src');
        snapshotImg.style.zIndex = '1';
    }
    const maskBox = document.getElementById('framingMaskBox');
    if (maskBox) {
        maskBox.style.zIndex = '2';
    }

    const snapNow = () => {
        if (!previewVideo.videoWidth || !previewVideo.videoHeight) return;
        if (!framingState.videoWidth || !framingState.videoHeight || !framingState.size) {
            resetFramingMaskForVideo(previewVideo.videoWidth, previewVideo.videoHeight);
        }
        captureFramingSnapshot();
    };

    if (previewVideo.readyState >= 2) {
        snapNow();
    } else {
        previewVideo.addEventListener('loadeddata', snapNow, { once: true });
    }
    previewVideo.addEventListener('seeked', snapNow, { once: true });
}
function getSelectedFramingMode() {
    const checked = document.querySelector('input[name="framingMode"]:checked');
    return checked ? checked.value : 'zoom';
}
function getMaskSizeBounds(mode, videoWidth, videoHeight) {
    const minSide = Math.min(videoWidth, videoHeight);
    const maxSide = Math.max(videoWidth, videoHeight);
    if (mode === 'letterbox') {
        return {
            min: Math.max(MIN_MASK_SIZE, minSide),
            max: Math.max(MIN_MASK_SIZE, maxSide)
        };
    }
    return {
        min: Math.min(MIN_MASK_SIZE, minSide),
        max: Math.max(MIN_MASK_SIZE, minSide)
    };
}
function clampFramingMask() {
    const { videoWidth: vw, videoHeight: vh, mode } = framingState;
    if (!vw || !vh) return;

    const bounds = getMaskSizeBounds(mode, vw, vh);
    framingState.size = Math.max(bounds.min, Math.min(framingState.size, bounds.max));

    const s = framingState.size;
    if (mode === 'zoom') {
        // Must stay completely inside [0, vw] x [0, vh]
        framingState.x = Math.max(0, Math.min(framingState.x, Math.max(0, vw - s)));
        framingState.y = Math.max(0, Math.min(framingState.y, Math.max(0, vh - s)));
    } else {
        // Letterbox: horizontal borders cannot exceed [0, vw] when s <= vw;
        // vertical borders cannot exceed [0, vh] when s <= vh;
        // when s > side, clamp to [side - s, 0] so the video remains inside the square.
        if (s <= vw) {
            framingState.x = Math.max(0, Math.min(framingState.x, vw - s));
        } else {
            framingState.x = Math.max(vw - s, Math.min(framingState.x, 0));
        }

        if (s <= vh) {
            framingState.y = Math.max(0, Math.min(framingState.y, vh - s));
        } else {
            framingState.y = Math.max(vh - s, Math.min(framingState.y, 0));
        }
    }
}
function applyModeDefaultLayout(mode) {
    const { videoWidth: vw, videoHeight: vh } = framingState;
    if (!vw || !vh) return;

    const minSide = Math.min(vw, vh);
    const maxSide = Math.max(vw, vh);

    if (mode === 'letterbox') {
        framingState.size = Math.max(MIN_MASK_SIZE, maxSide);
        framingState.x = vw >= framingState.size ? (vw - framingState.size) / 2 : (vw - framingState.size) / 2;
        framingState.y = vh >= framingState.size ? (vh - framingState.size) / 2 : (vh - framingState.size) / 2;
    } else {
        framingState.size = Math.max(MIN_MASK_SIZE, minSide);
        framingState.x = (vw - framingState.size) / 2;
        framingState.y = (vh - framingState.size) / 2;
    }

    clampFramingMask();
}
function resetFramingMaskForVideo(videoWidth, videoHeight) {
    framingState.videoWidth = videoWidth;
    framingState.videoHeight = videoHeight;
    framingState.mode = getSelectedFramingMode();
    applyModeDefaultLayout(framingState.mode);
    renderFramingViews();
}
function captureFramingSnapshot() {
    const previewVideo = document.getElementById('previewVideo');
    const snapshotImg = document.getElementById('framingSnapshotImg');
    if (!previewVideo || !snapshotImg || !previewVideo.videoWidth || !previewVideo.videoHeight) return;

    const canvas = document.createElement('canvas');
    canvas.width = previewVideo.videoWidth;
    canvas.height = previewVideo.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    try {
        ctx.drawImage(previewVideo, 0, 0, canvas.width, canvas.height);
        rawSnapshotDataUrl = canvas.toDataURL('image/png');
        renderProcessedSnapshot();
    } catch (err) {
        console.warn('Could not capture video frame snapshot:', err);
    }
}
function getRenderedVideoRect(videoEl) {
    const box = videoEl.getBoundingClientRect();
    const vw = videoEl.videoWidth;
    const vh = videoEl.videoHeight;
    if (!box.width || !box.height || !vw || !vh) {
        return { left: 0, top: 0, width: box.width, height: box.height };
    }

    const videoAspect = vw / vh;
    const boxAspect = box.width / box.height;
    let drawW, drawH, offsetX, offsetY;

    if (videoAspect > boxAspect) {
        drawW = box.width;
        drawH = box.width / videoAspect;
        offsetX = 0;
        offsetY = (box.height - drawH) / 2;
    } else {
        drawH = box.height;
        drawW = box.height * videoAspect;
        offsetX = (box.width - drawW) / 2;
        offsetY = 0;
    }

    return { left: offsetX, top: offsetY, width: drawW, height: drawH };
}
function getStageScale() {
    const stageContainer = document.getElementById('framingStageContainer');
    const { videoWidth: vw, videoHeight: vh } = framingState;
    if (!stageContainer || !vw || !vh) return 1;

    const maxSide = Math.max(vw, vh);
    const availW = Math.max(140, stageContainer.clientWidth - 24);
    const availH = Math.max(220, stageContainer.clientHeight - 24);
    const fitDim = Math.min(availW, availH);
    return fitDim / maxSide;
}
function renderFramingViews() {
    const { videoWidth: vw, videoHeight: vh, x, y, size } = framingState;
    if (!vw || !vh || !size) return;

    // 1. Update dedicated interactive stage using maxSide as reference height/width
    const stageContainer = document.getElementById('framingStageContainer');
    const stageCanvas = document.getElementById('framingStageCanvas');
    const snapshotImg = document.getElementById('framingSnapshotImg');
    const maskBox = document.getElementById('framingMaskBox');

    if (stageContainer && stageCanvas && maskBox) {
        const maxSide = Math.max(vw, vh);
        const stageScale = getStageScale();

        // Ensure container has enough height so the full maxSide square fits without top/bottom clipping
        const neededBoxPx = Math.ceil(maxSide * stageScale) + 24;
        stageContainer.style.minHeight = `${Math.max(220, neededBoxPx)}px`;

        const refSquarePx = maxSide * stageScale;
        const vidDispW = vw * stageScale;
        const vidDispH = vh * stageScale;
        const vidOffsetX = (refSquarePx - vidDispW) / 2;
        const vidOffsetY = (refSquarePx - vidDispH) / 2;

        stageCanvas.style.width = `${refSquarePx}px`;
        stageCanvas.style.height = `${refSquarePx}px`;

        if (snapshotImg) {
            snapshotImg.style.position = 'absolute';
            snapshotImg.style.left = `${vidOffsetX}px`;
            snapshotImg.style.top = `${vidOffsetY}px`;
            snapshotImg.style.width = `${vidDispW}px`;
            snapshotImg.style.height = `${vidDispH}px`;
        }

        maskBox.style.left = `${vidOffsetX + x * stageScale}px`;
        maskBox.style.top = `${vidOffsetY + y * stageScale}px`;
        maskBox.style.width = `${size * stageScale}px`;
        maskBox.style.height = `${size * stageScale}px`;
    }

    // 2. Update non-interactive visual indicator over #previewVideo
    const previewVideo = document.getElementById('previewVideo');
    const indicator = document.getElementById('videoPreviewMaskIndicator');
    if (previewVideo && indicator) {
        const rect = getRenderedVideoRect(previewVideo);
        if (rect.width > 0 && rect.height > 0) {
            const scaleX = rect.width / vw;
            const scaleY = rect.height / vh;
            indicator.style.display = 'block';
            indicator.style.left = `${rect.left + x * scaleX}px`;
            indicator.style.top = `${rect.top + y * scaleY}px`;
            indicator.style.width = `${size * scaleX}px`;
            indicator.style.height = `${size * scaleY}px`;
        }
    }
}
function initFramingControls() {
    const maskBox = document.getElementById('framingMaskBox');
    const previewVideo = document.getElementById('previewVideo');
    const modeInputs = document.querySelectorAll('input[name="framingMode"]');
    modeInputs.forEach(radio => {
        if (radio.dataset.framingBound === '1') return;
        radio.dataset.framingBound = '1';
        radio.addEventListener('change', () => {
            framingState.mode = getSelectedFramingMode();
            applyModeDefaultLayout(framingState.mode);
            renderFramingViews();
        });
    });

	const exposureSlider = document.getElementById('exposureSlider');
	if (exposureSlider && exposureSlider.dataset.framingBound !== '1') {
		exposureSlider.dataset.framingBound = '1';
		exposureSlider.addEventListener('input', () => {
			applyFramingSnapshotExposure();
			renderFramingViews();
		});
	}
	
	const useColorKeyEl = document.getElementById('useColorKey');
	if (useColorKeyEl && useColorKeyEl.dataset.framingBound !== '1') {
		useColorKeyEl.dataset.framingBound = '1';
		useColorKeyEl.addEventListener('change', renderProcessedSnapshot);
	}

	const colorKeyHexEl = document.getElementById('colorKeyHex');
	if (colorKeyHexEl && colorKeyHexEl.dataset.framingBound !== '1') {
		colorKeyHexEl.dataset.framingBound = '1';
		colorKeyHexEl.addEventListener('input', renderProcessedSnapshot);
	}
	
    if (previewVideo && previewVideo.dataset.framingBound !== '1') {
        previewVideo.dataset.framingBound = '1';
        previewVideo.addEventListener('seeked', () => {
            renderFramingViews();
        });
        previewVideo.addEventListener('loadeddata', () => {
			captureFramingSnapshot();
        });
    }

    if (maskBox && maskBox.dataset.framingBound !== '1') {
        maskBox.dataset.framingBound = '1';

        maskBox.addEventListener('pointerdown', (e) => {
            if (!framingState.videoWidth || !framingState.videoHeight) return;
            e.preventDefault();
            e.stopPropagation();

            const scale = getStageScale();
            const handle = e.target?.dataset?.resize || null;

            framingState.dragging = {
                type: handle ? 'resize' : 'move',
                handle,
                startClientX: e.clientX,
                startClientY: e.clientY,
                startX: framingState.x,
                startY: framingState.y,
                startSize: framingState.size,
                scaleToSource: scale > 0 ? (1 / scale) : 1
            };

            maskBox.setPointerCapture(e.pointerId);
        });

        maskBox.addEventListener('pointermove', (e) => {
            const drag = framingState.dragging;
            if (!drag) return;

            const dx = (e.clientX - drag.startClientX) * drag.scaleToSource;
            const dy = (e.clientY - drag.startClientY) * drag.scaleToSource;

            if (drag.type === 'move') {
                framingState.x = drag.startX + dx;
                framingState.y = drag.startY + dy;
            } else if (drag.type === 'resize') {
                // Keep square: drive size change from dominant axis delta
                const delta = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
                let newSize = drag.startSize;
                let newX = drag.startX;
                let newY = drag.startY;

                switch (drag.handle) {
                    case 'se':
                        newSize = drag.startSize + delta;
                        break;
                    case 'nw':
                        newSize = drag.startSize - delta;
                        newX = drag.startX + (drag.startSize - newSize);
                        newY = drag.startY + (drag.startSize - newSize);
                        break;
                    case 'ne':
                        newSize = drag.startSize + (dx >= -dy ? dx : -dy);
                        newY = drag.startY + (drag.startSize - newSize);
                        break;
                    case 'sw':
                        newSize = drag.startSize + (-dx >= dy ? -dx : dy);
                        newX = drag.startX + (drag.startSize - newSize);
                        break;
                }

                framingState.size = newSize;
                framingState.x = newX;
                framingState.y = newY;
            }

            clampFramingMask();
            renderFramingViews();
        });

        const endDrag = (e) => {
            if (!framingState.dragging) return;
            framingState.dragging = null;
            if (e && typeof e.pointerId === 'number' && maskBox.hasPointerCapture(e.pointerId)) {
                maskBox.releasePointerCapture(e.pointerId);
            }
        };

        maskBox.addEventListener('pointerup', endDrag);
        maskBox.addEventListener('pointercancel', endDrag);
    }
}
async function captureIntervalEndSnapshot(video, targetSec, returnSec = 0) {
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const duration = Number.isFinite(video.duration) ? video.duration : targetSec;
    const safeTarget = Math.max(0, Math.min(targetSec, Math.max(0, duration - 0.001)));

    const seekTo = (sec) => new Promise((resolve) => {
        if (Math.abs(video.currentTime - sec) < 0.001 && video.readyState >= 2) {
            resolve();
            return;
        }
        const onSeeked = () => {
            clearTimeout(timer);
            resolve();
        };
        const timer = setTimeout(() => {
            video.removeEventListener('seeked', onSeeked);
            resolve();
        }, 800);
        video.addEventListener('seeked', onSeeked, { once: true });
        video.currentTime = sec;
    });

    await seekTo(safeTarget);
    captureFramingSnapshot();
    renderFramingViews();

    if (typeof returnSec === 'number') {
        await seekTo(Math.max(0, Math.min(returnSec, Math.max(0, duration - 0.001))));
        renderFramingViews();
    }
}
function getSupportedRecorderMime() {
    const candidates = [
        { mimeType: 'video/mp4;codecs=avc1,mp4a.40.2', ext: 'mp4' },
        { mimeType: 'video/mp4', ext: 'mp4' },
        { mimeType: 'video/webm;codecs=vp9,opus', ext: 'webm' },
        { mimeType: 'video/webm;codecs=vp8,opus', ext: 'webm' },
        { mimeType: 'video/webm', ext: 'webm' }
    ];
    for (const c of candidates) {
        if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(c.mimeType)) {
            return c;
        }
    }
    return { mimeType: '', ext: 'webm' };
}
function computeVideoBitrate(width, height, fps) {
    const MIN_BITRATE = 2_000_000; // 2 Mbps at 512x512 @ 24fps
    const MAX_BITRATE = 8_000_000; // 8 Mbps at 3840x2160 @ 60fps

    const MIN_RATE = 512 * 512 * 24;
    const MAX_RATE = 3840 * 2160 * 60;

    const safeW = Math.max(1, Number(width) || 512);
    const safeH = Math.max(1, Number(height) || 512);
    const safeFps = Math.max(1, Math.min(240, Number(fps) || 24));

    const rate = safeW * safeH * safeFps;
    if (rate <= MIN_RATE) return MIN_BITRATE;
    if (rate >= MAX_RATE) return MAX_BITRATE;

    const ratio = (rate - MIN_RATE) / (MAX_RATE - MIN_RATE);
    return Math.round(MIN_BITRATE + ratio * (MAX_BITRATE - MIN_BITRATE));
}
function recordVideoClip(file, startSec = 0, endSec = 5) {
    return new Promise((resolve, reject) => {
        if (typeof MediaRecorder === 'undefined') {
            reject(new Error('MediaRecorder is not supported in this browser.'));
            return;
        }

        const MAX_DURATION = 5;
        const safeStart = Math.max(0, Number(startSec) || 0);
        const requestedEnd = Number(endSec) > safeStart ? Number(endSec) : safeStart + MAX_DURATION;
        const safeEnd = Math.min(requestedEnd, safeStart + MAX_DURATION);

        const video = document.createElement('video');
        video.playsInline = true;
        video.preload = 'auto';

        const objectUrl = URL.createObjectURL(file);
        video.src = objectUrl;

        let audioCtx = null;

        const cleanup = () => {
            if (audioCtx && audioCtx.state !== 'closed') {
                audioCtx.close().catch(() => {});
            }
            URL.revokeObjectURL(objectUrl);
            video.removeAttribute('src');
            video.load();
        };

        video.onerror = () => {
            cleanup();
            reject(new Error('Failed to load selected video.'));
        };

        video.onloadedmetadata = () => {
            const actualEnd = Math.min(safeEnd, video.duration || safeEnd);
            if (actualEnd <= safeStart) {
                cleanup();
                reject(new Error('Invalid start/end range for video.'));
                return;
            }

            // Preserve original source dimensions
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth || 1;
            canvas.height = video.videoHeight || 1;
            const ctx = canvas.getContext('2d');

            const combinedStream = new MediaStream();
            const canvasStream = canvas.captureStream();
            canvasStream.getVideoTracks().forEach((track) => combinedStream.addTrack(track));

            // Attach audio track without forcing a 15fps cap
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (AudioContextClass) {
                try {
                    audioCtx = new AudioContextClass();
                    const sourceNode = audioCtx.createMediaElementSource(video);
                    const destNode = audioCtx.createMediaStreamDestination();
                    sourceNode.connect(destNode);
                    destNode.stream.getAudioTracks().forEach((track) => combinedStream.addTrack(track));
                } catch (_) {
                    // Continue with video-only if audio capture is unavailable
                }
            }

            const detectedFps = FRAME_STEP > 0 ? (1 / FRAME_STEP) : 30;
            const videoBitsPerSecond = computeVideoBitrate(canvas.width, canvas.height, detectedFps);
            const hasAudio = combinedStream.getAudioTracks().length > 0;

            const { mimeType, ext } = getSupportedRecorderMime();
            const recorderOptions = {
                videoBitsPerSecond
            };

            if (hasAudio) {
                recorderOptions.audioBitrateMode = 'variable';
                recorderOptions.audioBitsPerSecond = 128_000;
            }

            if (mimeType) {
                recorderOptions.mimeType = mimeType;
            }

            let recorder;
            try {
                recorder = new MediaRecorder(combinedStream, recorderOptions);
            } catch (_) {
                // Fallback if a browser rejects combined bitrate/mime options
                try {
                    const fallbackOptions = { videoBitsPerSecond };
                    if (mimeType) fallbackOptions.mimeType = mimeType;
                    recorder = new MediaRecorder(combinedStream, fallbackOptions);
                } catch (__) {
                    recorder = new MediaRecorder(combinedStream);
                }
            }

            const chunks = [];
            let stopped = false;
            let rafId = null;
            let safetyTimer = null;

            const stopRecording = () => {
                if (stopped) return;
                stopped = true;
                if (rafId) cancelAnimationFrame(rafId);
                if (safetyTimer) clearTimeout(safetyTimer);
                video.pause();
                if (recorder.state !== 'inactive') {
                    recorder.stop();
                }
            };

            recorder.ondataavailable = (e) => {
                if (e.data && e.data.size > 0) chunks.push(e.data);
            };

            recorder.onstop = () => {
                const finalType = recorder.mimeType || mimeType || 'video/webm';
                const blob = new Blob(chunks, { type: finalType });
                const baseName = file.name.replace(/\.[^/.]+$/, '') || 'clip';
                const clipFile = new File([blob], `${baseName}.${ext}`, { type: finalType });
                cleanup();
                resolve(clipFile);
            };

            recorder.onerror = (e) => {
                stopped = true;
                if (rafId) cancelAnimationFrame(rafId);
                if (safetyTimer) clearTimeout(safetyTimer);
                cleanup();
                reject(e.error || new Error('MediaRecorder error.'));
            };

            const drawLoop = () => {
                if (stopped) return;
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

                if (video.currentTime >= actualEnd || video.ended) {
                    stopRecording();
                    return;
                }
                rafId = requestAnimationFrame(drawLoop);
            };

            video.onseeked = async () => {
                video.onseeked = null;
                try {
                    if (audioCtx && audioCtx.state === 'suspended') {
                        await audioCtx.resume();
                    }
                    recorder.start(250);
                    await video.play();
                    drawLoop();
                    const durationMs = (actualEnd - safeStart) * 1000;
                    safetyTimer = setTimeout(stopRecording, durationMs + 400);
                } catch (err) {
                    stopped = true;
                    cleanup();
                    reject(err);
                }
            };

            video.currentTime = safeStart;
        };
    });
}
function detectVideoFps(video, { sampleCount = 10, timeoutMs = 1000 } = {}) {
  return new Promise((resolve) => {
    if (!("requestVideoFrameCallback" in HTMLVideoElement.prototype)) {
      console.warn(getTimestamp() + ' requestVideoFrameCallback not available.');
	  resolve(30);
      return;
    }

    let prevMediaTime = null;
    let prevFrames = null;
    let seeked = false;
    const deltas = [];
    let settled = false;

    const finish = (fps) => {
		if (settled) return;
		settled = true;
		clearTimeout(timer);
		video.removeEventListener("seeked", onSeeked);
		const hasValidFrames = Number.isFinite(fps) && fps > 1 && fps <= 240;
		if (!hasValidFrames) {
			console.warn(getTimestamp() + ' finish FPS fallback to 0', {
				...debugInfo,
				endReadyState: video.readyState,
				endPaused: video.paused,
				deltasCount: deltas.length,
				currentTime: video.currentTime,
				duration: video.duration,
				videoWidth: video.videoWidth,
				videoHeight: video.videoHeight
			});
		}
		const validFps = hasValidFrames ? fps : 0;
		resolve(validFps);
    };

    const onSeeked = () => {
      seeked = true;
      prevMediaTime = null;
      prevFrames = null;
    };
    const timer = setTimeout(() => {
      if (deltas.length > 0) {
        const avgDelta = deltas.reduce((a, b) => a + b, 0) / deltas.length;
        finish(1 / avgDelta);
      } else {
        console.warn(getTimestamp() + ' setTimeout FPS fallback to 0', {
			deltasCount: deltas.length,
			readyState: video.readyState,
			currentTime: video.currentTime,
			duration: video.duration,
			videoWidth: video.videoWidth,
			videoHeight: video.videoHeight
		});
		finish(0);
      }
    }, timeoutMs);

	const onFrame = (_now, metadata) => {
      if (settled) return;

      if (
        !seeked &&
        prevMediaTime !== null &&
        prevFrames !== null &&
        metadata.presentedFrames > prevFrames &&
        metadata.mediaTime > prevMediaTime
      ) {
        const frameDelta = (metadata.mediaTime - prevMediaTime) / (metadata.presentedFrames - prevFrames);
        if (frameDelta > 0 && frameDelta < 1) {
          deltas.push(frameDelta);
        }
      }

      seeked = false;
      prevMediaTime = metadata.mediaTime;
      prevFrames = metadata.presentedFrames;

      if (deltas.length >= sampleCount) {
        const avgDelta = deltas.reduce((a, b) => a + b, 0) / deltas.length;
        finish(1 / avgDelta);
        return;
      }

      video.requestVideoFrameCallback(onFrame);
    };
	
    video.addEventListener("seeked", onSeeked);
    video.requestVideoFrameCallback(onFrame);
  });
}
function stepFrames(direction) {
    const previewVideo = document.getElementById('previewVideo');
    if (!previewVideo) return;

    // Pause the video so stepping is frame-by-frame
    previewVideo.pause();

    // Adjust current time by one frame (positive or negative)
    let newTime = previewVideo.currentTime + (direction * FRAME_STEP);
    
    // Clamp within video bounds
    newTime = Math.max(0, Math.min(newTime, previewVideo.duration));
    
    previewVideo.currentTime = newTime;
}
function stepSeconds(deltaSeconds) {
    const previewVideo = document.getElementById('previewVideo');
    if (!previewVideo || isNaN(previewVideo.duration)) return;

    const nextTime = Math.min(Math.max(0, previewVideo.currentTime + deltaSeconds), previewVideo.duration);
    previewVideo.currentTime = nextTime;
}
function setStartTime() {
    const previewVideo = document.getElementById('previewVideo');
    startTime = previewVideo.currentTime;
    document.getElementById('displayStartTime').innerText = startTime.toFixed(2) + 's';
    captureFramingSnapshot();
    updateDuration();
}
function setEndTime() {
    const previewVideo = document.getElementById('previewVideo');
    endTime = previewVideo.currentTime;
    document.getElementById('displayEndTime').innerText = endTime.toFixed(2) + 's';
    updateDuration();
}
function updateDuration() {
    const duration = endTime - startTime;
    const durationSpan = document.getElementById('displayDuration');
    const processBtn = document.getElementById('processBtn');

    durationSpan.innerText = duration.toFixed(2);

    if (duration > 0 && duration <= 10) {
        durationSpan.style.color = '#4caf50';
        processBtn.disabled = false;
    } else {
        durationSpan.style.color = '#f44336';
        processBtn.disabled = true;
        if (duration > 10) {
            // Optional: alert or guide user
        }
    }
}
function closeVideoEditor() {
    const previewVideo = document.getElementById('previewVideo');
    previewVideo.pause();
    const currentSrc = previewVideo.src;
    previewVideo.removeAttribute('src');
    previewVideo.load();
	if (currentSrc && currentSrc.startsWith('blob:')) {
        URL.revokeObjectURL(currentSrc);
    }
    const indicator = document.getElementById('videoPreviewMaskIndicator');
    if (indicator) indicator.style.display = 'none';
    document.getElementById('videoEditorModal').style.display = 'none';
}
async function handleVideoSelected(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('video/')) {
        alert('Please select a valid video file.');
        return;
    }

    selectedVideoFile = file;
    selectedFileMeta = {
        name: file.name,
        size: file.size,
        lastModified: file.lastModified
    };
	console.log(getTimestamp() + ' Trying to load file ' + file.name);

    const statusEl = document.getElementById('mediaStatusMsg');
    if (statusEl) {
        statusEl.innerText = '';
    }

    const previewVideo = document.getElementById('previewVideo');
	if (!previewVideo) return;
	
    if (previewVideo.src && previewVideo.src.startsWith('blob:')) {
        URL.revokeObjectURL(previewVideo.src);
    }
	
    startTime = 0;
    document.getElementById('displayStartTime').innerText = '0.00s';
    document.getElementById('processBtn').disabled = false;

    initFramingControls();

    const applyMetadataAndRange = () => {
        const duration = Number.isFinite(previewVideo.duration) ? previewVideo.duration : 5;
        endTime = Math.min(duration, startTime + 5);

        document.getElementById('displayEndTime').innerText = endTime.toFixed(2) + 's';
        const durationSpan = document.getElementById('displayDuration');
        if (durationSpan) {
            durationSpan.innerText = (endTime - startTime).toFixed(2);
        }

        if (previewVideo.videoWidth && previewVideo.videoHeight) {
            resetFramingMaskForVideo(previewVideo.videoWidth, previewVideo.videoHeight);
        }
    };

    previewVideo.onloadedmetadata = applyMetadataAndRange;

    document.getElementById('videoEditorModal').style.display = 'flex';

    const videoUrl = URL.createObjectURL(file);
    previewVideo.src = videoUrl;
	previewVideo.load();

    attachStartFrameSnapshot(previewVideo);

    try {
        await new Promise((resolve, reject) => {
            if (previewVideo.readyState >= 2) {
                resolve();
                return;
            }
			
			const onLoadedData = () => {
                cleanup();
                resolve();
            };
            const onError = () => {
                cleanup();
                reject(new Error('Failed to load video data'));
            };
            const cleanup = () => {
                previewVideo.removeEventListener('loadeddata', onLoadedData);
                previewVideo.removeEventListener('error', onError);
            };
			
            previewVideo.addEventListener('loadedmetadata', resolve, { once: true });
            previewVideo.addEventListener('error', () => reject(new Error('Failed to load video metadata')), { once: true });
        });

        renderFramingViews();

		const prevMuted = previewVideo.muted;
        try {
            previewVideo.muted = true;

            const fpsPromise = detectVideoFps(previewVideo, { sampleCount: 10, timeoutMs: 1000 });
            await previewVideo.play();
            const detectedFps = await fpsPromise;
            previewVideo.pause();

			if (detectedFps > 0) {
				FRAME_STEP = 1 / detectedFps;
			} else {
				FRAME_STEP = 1 / 50;
			}
			
            const exportFpsSelect = document.getElementById('exportFpsSelect');
            if (exportFpsSelect) {
                exportFpsSelect.value = 'original';
            }
            console.log(getTimestamp() + ' Detected FPS: ' + detectedFps.toFixed(3));
		} finally {
            previewVideo.muted = prevMuted;
        }
		
		const lastFrameSec = Math.max(startTime, endTime - FRAME_STEP);
		await captureIntervalEndSnapshot(previewVideo, lastFrameSec, startTime);
    } catch (error) {
        console.error(getTimestamp() + ' Error:', error);
    }
}
async function submitStickerSnippet() {
    if (!selectedVideoFile && !selectedFileMeta) {
        alert('No video selected.');
        return;
    }

    if (!selectedVideoFile) {
        alert('Video file reference missing. Please re-select the video.');
        return;
    }

    const framingMode = getSelectedFramingMode();
    const useColorKey = document.getElementById('useColorKey').checked;
    const colorKeyHex = document.getElementById('colorKeyHex').value;

    const previewVideo = document.getElementById('previewVideo');
    const safeStart = Math.max(0, Number(startTime) || 0);
    const rawEnd = Number(endTime) > safeStart
        ? Number(endTime)
        : (Number.isFinite(previewVideo?.duration) ? previewVideo.duration : safeStart + 5);
    const clampedEnd = Math.min(rawEnd, safeStart + 5);
    const clipDuration = Math.max(0.1, clampedEnd - safeStart);

    const maskPayload = {
        x: Math.round(framingState.x),
        y: Math.round(framingState.y),
        size: Math.round(framingState.size),
        videoWidth: framingState.videoWidth,
        videoHeight: framingState.videoHeight
    };

	const exportFpsSelect = document.getElementById('exportFpsSelect');
	const selectedExportFps = exportFpsSelect ? exportFpsSelect.value : 'original';
	const detectedFps = FRAME_STEP > 0 ? (1 / FRAME_STEP) : 30;
	
	const exposureSlider = document.getElementById('exposureSlider');
	const rawExposure = exposureSlider ? parseFloat(exposureSlider.value) : 0;
	const exposureValue = Number.isFinite(rawExposure) ? rawExposure : 0;

    const processBtn = document.getElementById('processBtn');
    processBtn.disabled = true;
    processBtn.innerText = 'Recording...';

    try {
        const clipFile = await recordVideoClip(selectedVideoFile, safeStart, clampedEnd);

        processBtn.innerText = 'Processing...';

        const formData = new FormData();
        formData.append('videoClip', clipFile, clipFile.name);
        // Clip is already trimmed to [safeStart, clampedEnd], so server trim starts at 0
        formData.append('startTime', '0');
        formData.append('endTime', String(clipDuration));
        formData.append('duration', String(clipDuration));
        formData.append('framingMode', framingMode);
        formData.append('mask', JSON.stringify(maskPayload));
        formData.append('useColorKey', useColorKey ? '1' : '0');
        formData.append('colorKeyHex', colorKeyHex);
		const originalName = selectedVideoFile.name || selectedFileMeta?.name || 'clip';
		formData.append('sourceName', originalName);
		formData.append('exportFps', selectedExportFps);
		formData.append('detectedFps', String(detectedFps));
		formData.append('exposure', String(exposureValue));

        const response = await fetch('process_video.php', {
            method: 'POST',
            body: formData
        });

        const rawText = await response.text();
        let data;
        try {
            data = JSON.parse(rawText);
        } catch (e) {
            console.error('Non-JSON response from process_video.php:', rawText);
            throw new Error('Server returned non-JSON response: ' + rawText.slice(0, 160));
        }

        if (data.success) {
            console.log(getTimestamp() + ' Sticker frames generated successfully!');
            document.getElementById('videoEditorModal').style.display = 'none';
            post('Refresh', 'ImgSeq');
            document.getElementById('serverChatPage').scrollIntoView({ behavior: 'smooth' });
        } else {
            console.error(getTimestamp() + 'FFmpeg Details:', data.details);
            alert('Error processing video: ' + data.error + (data.details ? '\n\nCheck console for details.' : ''));
        }
    } catch (error) {
        console.error(getTimestamp() + 'Error:', error);

        const msg = error && error.message ? error.message : String(error);
        const statusEl = document.getElementById('mediaStatusMsg');
        if (statusEl) {
            statusEl.textContent = msg;
        } else {
            alert(msg);
        }
    } finally {
        processBtn.disabled = false;
        processBtn.innerText = 'Process Sticker';
    }
}


window.onload = async function() {
	systemMsg(getFullDate());
	selectedTheme = getCookie('selectedTheme');
	if (selectedTheme) themeSet(selectedTheme);

	let language = getCookie('Language');
	if (language) {
		if (language=='English') setLanguageEnglish();
		if (language=='Portuguese') setLanguagePortuguese();
		if (language=='Spanish') setLanguageSpanish();
	}
	else await buildEmojisFrom('emojis-latest.json');
	document.getElementById('searchInput').addEventListener("input", updateVisible);
	
	const viewPager = document.getElementById('view-pager');
	// 1. Hide stickers when any valid input inside view-pager gains focus
	viewPager.addEventListener('focusin', function(e) {
		if (e.target.tagName === 'INPUT' && e.target.id !== 'searchInput') {
			if (window.innerWidth < window.innerHeight) {
				hideStickers();
			}
		}
	});
	// 2. Restore stickers when an input inside view-pager loses focus (clicks away to background)
	viewPager.addEventListener('focusout', function(e) {
		if (e.target.tagName === 'INPUT' && e.target.id !== 'searchInput') {
			// Small timeout ensures that if focus just shifted to *another* input 
			// inside view-pager, we don't flash the stickers open and closed immediately.
			setTimeout(() => {
				const activeElem = document.activeElement;
				// If active element is no longer an input inside view-pager, user clicked away
				if (!viewPager.contains(activeElem) || activeElem.tagName !== 'INPUT') {
					if (window.innerWidth < window.innerHeight) {
						showStickers();
					}
				}
			}, 100);
		}
	});
	document.addEventListener('dragstart', function(e) {
		// Explicitly targeting only elements with this class
		if (e.target.classList.contains('audio-draggable')) {
			const btn = e.target;
			const audioPath = btn.getAttribute('data-src'); // Using your attribute name from the screenshot
			
			// Construct the full URI
			const fullUri = window.location.origin + '/' + audioPath;
			// Clear existing data to prevent the browser from trying to drag a file/object automatically
			e.dataTransfer.items.clear();
			// Set ONLY the text/uri-list or text/plain. 
			e.dataTransfer.setData('text/plain', fullUri);
			e.dataTransfer.setData('text/uri-list', fullUri);
			// Set drag feedback
			e.dataTransfer.effectAllowed = 'copy';
			e.dataTransfer.dropEffect = 'copy';
		}
	});
	document.addEventListener('keypress', function (e) {
		if (e.key === 'Enter' && e.target && e.target.id === 'owner-passwd') {
			document.getElementById('owner-login-button').click();
		}
		if (e.key === 'Enter' && e.target && e.target.id === 'newPackageName') {
			document.getElementById('packageworkshop').click();
		}
	});	
	
	document.getElementById('ownerLoginPage').scrollIntoView({ behavior: 'instant' });
	await loadContent('owner-login', 'owner-login.php');

	let ownerName;
	const ownerNameSpan = document.getElementById('owner_name');
	if (ownerNameSpan) ownerName = ownerNameSpan.innerText;

	let isOwner = getCookie('owner_auth');
	if (isOwner) {
		fullServerMsg('Welcome back to WAStks, '+ownerName+'!','');
		console.log(getTimestamp() + ' Welcome back to WAStks, '+ownerName+'!');
		document.getElementById('view-pager').focus();
		const workshopContent = document.getElementById('workshop-content');
		if (workshopContent) {
			if (!workshopContent.classList.contains('hide'))
				document.getElementById('workshopPage').scrollIntoView({ behavior: 'smooth' });
			else
				document.getElementById('serverChatPage').scrollIntoView({ behavior: 'smooth' });
		} else {
			document.getElementById('serverChatPage').scrollIntoView({ behavior: 'smooth' });
		}
	}
	else {
		fullServerMsg('Welcome to Spuqui\'s WAStks!','');
		console.log(getTimestamp() + ' Welcome to Spuqui\'s WAStks!');
		document.getElementById('view-pager').focus();
		document.getElementById('serverChatPage').scrollIntoView({ behavior: 'smooth' });
		fullServerMsg('For instructions on how to install the WAStks tool on an Android device, swipe right and hide stickers or just <button onclick="howtoinstall();">click here</button>.','');
	}

	console.log(getTimestamp() + ' Loading Stickers');
	await buildStickersFromManifest();
	enableHorizontalDrag('#allFolders');
	
	adjustDynamicHeight();
	scrollToBottomOfDiv('serverChat');
};
