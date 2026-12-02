// VibEQ — metin sistemi. Site yalnızca İngilizce; yeni dil eklemek için I18N'e sözlük eklemek yeterli.
// Kullanım: t('anahtar', { n: 3 })   |   HTML'de: data-i18n="anahtar"
// Yeni bir dil eklemek için I18N içine yeni bir nesne eklemen yeterli.
(function () {
  const I18N = {
    en: {
      'meta.title': 'VibEQ — Music DNA & Device-Aware Equalizer',
      'meta.desc': 'Pick your headphones, car, phone or speaker and add your 5 favorite songs. Get a custom EQ setting for Spotify, YouTube Music and Apple Music and listen to it live. Free, no account.',
      'h1': 'Your device + 5 songs = your sound.',
      'lead': 'Pick your headphones, car or speaker and add the 5 songs you play most. Your EQ setting and a shareable card are ready in seconds.',
      'hero.cta': 'Build your card',
      'hero.note': 'No account, free, your data stays in your browser.',
      'nav.label': 'Steps',
      'nav.device': 'Device', 'nav.music': 'Music', 'nav.eq': 'EQ', 'nav.listen': 'Listen',

      'wiz.start': 'Start',
      'wiz.resume': 'Pick up where you left off',
      'wiz.next': 'Next',
      'wiz.back': 'Back',
      'wiz.restart': 'Start over',
      'wiz.skipSongs': 'Continue without songs',
      'wiz.needSong': 'Add at least 1 song, or continue without songs.',
      'wiz.count': '{i} / {n}',
      'wiz.step.device': 'Device', 'wiz.step.music': 'Music', 'wiz.step.profile': 'Profile',
      'wiz.step.eq': 'EQ', 'wiz.step.listen': 'Listen', 'wiz.step.share': 'Share',
      'profile.title': 'Your music profile',
      'profile.desc': 'The sound identity your songs add up to.',
      'share.title': 'Share',
      'share.desc': 'Your card is ready. Send it anywhere.',
      'share.download': 'Download card',
      'share.saveTitle': 'Save this profile',
      'match.pill': 'Match {p}',
      'match.pillWaiting': 'Match: add songs',
      'dev.title': 'Pick your device',
      'dev.desc': 'Headphones, car, phone or speaker.',
      'dev.count': '{n} devices listed',
      'dev.search': 'Search brand or model (e.g. AirPods, Sony, BMW, iPhone, JBL)...',
      'dev.none': 'No matching brand/model. You can define your own device below.',
      'cat.all': 'All', 'cat.headphone': 'Headphones', 'cat.car': 'Car', 'cat.phone': 'Phone & Tablet', 'cat.speaker': 'Speaker', 'cat.laptop': 'Laptop & TV',

      'custom.summary': "Can't find your model? Define your own device",
      'custom.name': 'Device name (e.g. Living-room speaker)',
      'custom.cat': 'Device type',
      'custom.hint': 'Which range does your device over-emphasize (+) or lack (−)? The equalizer will compensate.',
      'custom.bass': 'Bass', 'custom.mid': 'Mids / Vocals', 'custom.treble': 'Treble',
      'custom.add': 'Add Device',
      'custom.tag': 'Custom',
      'custom.remove': 'Remove device',
      'custom.defaultName': 'My Custom Device',
      'custom.char': 'Device you described',
      'custom.added': 'Device added.',

      'song.title': 'Add your songs',
      'song.desc': 'Your 5 most-played songs is all it takes.',
      'song.example': 'Add examples',
      'song.import': 'Import',
      'song.placeholder': 'Start typing a song or artist (e.g. Tarkan, Weeknd, Daft Punk)...',
      'song.empty': 'Pick songs from the list as you type. Your Music DNA and EQ update with every choice!',
      'song.analyze': 'Refresh Analysis',
      'song.clear': 'Clear list',
      'song.max': 'You can add up to 5 favorite songs. Remove one to add another.',
      'song.searching': 'Searching songs...',
      'song.manual': 'Add "{q}" manually',
      'song.manualOffline': 'Add "{q}"',
      'song.notFound': 'Not found in the catalog',
      'song.offline': 'Offline mode',
      'song.add': '+ Add',
      'song.manualArtist': 'Manual entry',
      'song.remove': 'Remove from list',

      'dna.title': 'Music DNA Analysis',
      'dna.count': '{n}/5 songs analyzed',
      'dna.balanced': 'Balanced Profile',
      'dna.mixed': '{g}-leaning Mixed DNA',
      'dna.single': '{g} DNA',

      'eq.title': 'Tune your EQ',
      'eq.desc': 'Drag the points, then copy the values into your app.',
      'eq.dragHint': 'Drag the points up or down. Keyboard: Tab and the arrow keys.',
      'eq.note': 'Optimized for your device\'s sound character and your Music DNA.',
      'eq.refresh': 'Reset to My Profile',
      'eq.on': 'EQ: ON',
      'eq.off': 'EQ: OFF (Raw Sound)',
      'eq.custom': '{dev} (Custom Fine-Tune)',
      'eq.noteAuto': 'Combined your device character ({c}) with your listening profile.',
      'eq.noteShift': ' The curve was lowered by {n} dB to avoid distortion.',
      'eq.noteMeasured': ' Device data is based on measurements ({src}).',
      'recipe.heading': '{p} EQ Recipe',
      'recipe.copy': 'Copy values',
      'apply.time': 'About 1 minute',
      'apply.heading.car': 'Apply it in your {car}',
      'apply.car.yourCar': 'car',
      'apply.car.s1': 'On the car screen open **{path}**',
      'apply.car.s2': 'Set each control to the number shown here',
      'apply.car.s3': "Set the EQ in your music app to Flat (or off) so the two don't stack",
      'apply.car.scaleKnown': 'These numbers use a −{max} to +{max} scale.',
      'apply.car.scaleUnknown': "We couldn't confirm your system's scale, so these numbers assume −5 to +5. If your controls go further, scale them up (for −10 to +10, double them).",
      'apply.car.unitDb': 'Your car shows these values in dB.',
      'apply.car.generic': 'Menu names differ between models; look for Sound, Audio or Tone.',
      'plat.path.car': "Path: your car's sound settings",
      'ab.modeMismatch': 'That slot was saved for a different device type. Save it again.',
      'apply.heading.spotify': 'Apply it in Spotify',
      'apply.heading.ytmusic': 'Apply it on Android',
      'apply.heading.apple': 'On Mac: Music app',
      'apply.spotify.s1': 'Open Spotify and go to **Settings › Playback › Equalizer**',
      'apply.spotify.s2': 'Turn the **Equalizer** on',
      'apply.spotify.s3': 'Move each slider to the number shown here',
      'apply.ytmusic.s1': 'Open YouTube Music and go to **Settings › Playback › Equalizer**',
      'apply.ytmusic.s2': "This opens your phone's built-in equalizer (Android only)",
      'apply.ytmusic.s3': 'Move the 5 sliders to the numbers shown here',
      'apply.apple.s1': 'Open **Music › Window › Equalizer**',
      'apply.apple.s2': 'Tick **On**, then move the 10 sliders to the numbers shown here',
      'apply.iosLabel': 'On iPhone',
      'apply.iosPath': 'Settings › Apps › Music › EQ',
      'apply.iosNote': 'iPhone only has presets. This is the closest one to your curve.',
      'apply.send': 'Send to my phone',
      'apply.sendText': 'My VibEQ setting',
      'apply.linkCopied': 'Link copied. Open it on your phone.',
      'apply.advTitle': 'Advanced: EQ for your whole device',
      'apply.advSub': 'Works in every app. One file, no slider dragging.',
      'apply.tab.android': 'Android · Wavelet',
      'apply.tab.windows': 'Windows · Equalizer APO',
      'apply.android.s1': 'Install **Wavelet** (free) from Google Play and connect your headphones',
      'apply.android.s2': 'In Wavelet open **AutoEq › Import** and pick the file you downloaded',
      'apply.android.s3': 'Done. Every app on your phone now uses your curve.',
      'apply.android.note': 'Wavelet only shows Import while headphones are connected.',
      'apply.dlWavelet': 'Download for Wavelet',
      'apply.windows.s1': 'Install **Equalizer APO** (free) and pick your output device',
      'apply.windows.s2': 'Save **VibEQ.txt** into the Equalizer APO **config** folder',
      'apply.windows.s3': 'Add the line **Include: VibEQ.txt** to config.txt and save',
      'apply.dlApo': 'Download VibEQ.txt',
      'apply.copyText': 'Copy text',
      'apply.textCopied': 'Copied!',
      'apply.macNote': 'On a Mac, use the Music app guide above (switch to Apple Music).',
      'apply.downloaded': '{f} downloaded.',
      'recipe.copied': 'Copied!',
      'recipe.ios': 'iPhone (iOS) Settings > Music > EQ suggestion: {x}',

      'plat.spotify': 'Spotify',
      'plat.ytmusic': 'YouTube · Android',
      'plat.apple': 'Apple Music',
      'plat.path.spotify': 'Path: Spotify > Settings > Playback > Equalizer',
      'plat.path.ytmusic': 'Path: YouTube Music > Settings > Playback > Equalizer (opens the Android system EQ; no EQ on iOS)',
      'plat.path.apple': 'Path: Mac Music > Window > Equalizer (iOS: Settings > Music > EQ)',
      'plat.name.ytmusic': 'YouTube Music / Android',

      'band.sub': 'Sub Bass', 'band.kick': 'Kick', 'band.lowmid': 'Low Mids', 'band.vocal': 'Mids / Vocals',
      'band.clarity': 'Clarity', 'band.air': 'Air / Treble', 'band.body': 'Body', 'band.vox': 'Vocals',
      'band.bright': 'Brightness', 'band.treble': 'Upper Treble', 'band.sub2': 'Sub', 'band.bass': 'Bass',
      'band.upbass': 'Upper Bass', 'band.mid': 'Mids', 'band.presence': 'Presence', 'band.air2': 'Air',

      'preset.auto': 'Your Profile',
      'preset.balanced': 'Flat', 'preset.bass': 'Bass', 'preset.vocal': 'Vocals', 'preset.treble': 'Treble', 'preset.night': 'Night',
      'preset.balanced.label': 'Balanced (Flat)', 'preset.balanced.note': 'All frequencies at the 0 dB reference level.', 'preset.balanced.ios': 'Flat',
      'preset.bass.label': 'Bass Boost', 'preset.bass.note': 'Deep sub-bass and a strong rhythm emphasis.', 'preset.bass.ios': 'Bass Booster',
      'preset.vocal.label': 'Clear Vocals', 'preset.vocal.note': 'Brings voices and lyrics forward.', 'preset.vocal.ios': 'Vocal Booster',
      'preset.treble.label': 'Crystal Treble & Stage', 'preset.treble.note': 'High detail, sparkle and a wide stage.', 'preset.treble.ios': 'Treble Booster',
      'preset.night.label': 'Night Mode (Soft)', 'preset.night.note': 'A soft balance that is easy on the ears at low volume.', 'preset.night.ios': 'Late Night',
      'ios.edmHiphop': 'Electronic or Hip-Hop', 'ios.bass': 'Bass Booster', 'ios.vocal': 'Vocal Booster',
      'ios.rock': 'Rock', 'ios.night': 'Late Night', 'ios.acoustic': 'Acoustic', 'ios.pop': 'Pop or Flat',

      'act.save': 'Save Profile',
      'act.link': 'Copy Link',
      'act.card': 'Share Card',
      'act.linkCopied': 'Share link copied!',
      'act.cardMaking': 'Preparing card...',
      'act.cardDone': 'Card ready!',
      'act.shareText': 'I found my EQ setting for {dev} with VibEQ!',

      'prof.title': 'My Profiles',
      'prof.sub': 'Stored in this browser, no account needed.',
      'prof.namePh': 'Profile name (e.g. My car, My headphones)',
      'prof.save': 'Save',
      'prof.empty': 'No saved profiles yet. Save a setting you like and it will be waiting next time.',
      'prof.load': 'Load',
      'prof.delete': 'Delete',
      'prof.saved': 'Profile saved.',
      'prof.loaded': 'Profile loaded.',
      'prof.deleted': 'Profile deleted.',
      'prof.songs': '{n} songs',
      'prof.defaultName': '{dev}',
      'prof.confirmDelete': 'Delete this profile?',
      'prof.limit': 'You can store up to 20 profiles. Delete one first.',
      'prof.restored': 'Your last settings were restored.',
      'link.loaded': 'Shared profile loaded.',

      'test.title': 'Hear it',
      'test.desc': 'Toggle the EQ and hear the difference.',
      'test.searchPh': 'Search a song to test (e.g. Tarkan, Weeknd)...',
      'test.search': 'Search',
      'test.none': 'No audio selected yet',
      'test.hint': 'Search a song below and pick it to start',
      'test.searching': 'Searching...',
      'test.noResult': 'No results.',
      'test.connErr': 'Connection error. Check your internet and try again.',
      'test.preview': '(30s Preview)',
      'test.loading': 'Loading...',
      'test.playing': 'Playing — EQ active',
      'test.paused': 'Paused',
      'test.ended': 'Finished',
      'test.failed': 'Could not play',
      'test.vol': 'VOL', 'test.mute': 'MUTE', 'test.muteTitle': 'Mute / Unmute',

      'ab.title': 'A/B Compare',
      'ab.hint': 'Save two settings and switch instantly while music plays. (Keyboard: A and B keys)',
      'ab.saveA': 'Save current to A',
      'ab.saveB': 'Save current to B',
      'ab.empty': 'empty',
      'ab.savedTo': 'Setting saved to slot {s}.',
      'ab.needBoth': 'Save a setting to both A and B first.',
      'ab.active': 'Now: {s}',

      'imp.title': 'Import Songs',
      'imp.close': 'Close',
      'imp.tab.paste': 'Paste a list',
      'imp.tab.lb': 'ListenBrainz',
      'imp.tab.lfm': 'Last.fm',
      'imp.tab.sp': 'Spotify',
      'imp.pasteHelp': 'One song per line: "Artist - Song". Copy-paste from Spotify, Apple Music or your notes. The first 5 lines are used.',
      'imp.pastePh': 'The Weeknd - Blinding Lights\nDaft Punk - Instant Crush\nTarkan - Kuzu Kuzu',
      'imp.userPh': 'Your username',
      'imp.lbHelp': 'Pulls your most-listened songs from your ListenBrainz profile. No key needed.',
      'imp.lfmHelp': 'Pulls your most-listened songs from your Last.fm profile (last 12 months).',
      'imp.spHelp': 'Sign in with Spotify and your top 5 songs are added automatically. This site never sees your password.',
      'imp.spBtn': 'Sign in with Spotify',
      'imp.run': 'Import',
      'imp.working': 'Searching songs...',
      'imp.done': '{n} songs added.',
      'imp.none': 'No songs found.',
      'imp.error': 'Import failed: {e}',
      'imp.userNotFound': 'User not found or the list is empty.',
      'imp.spError': 'Spotify sign-in could not be completed.',

      'foot.privacy': 'Privacy: your choices and profiles are stored only in this browser. No accounts, cookies or tracking.',
      'foot.accuracy': 'Device profiles are approximations; measurement-based ones are marked. Results vary from person to person, so fine-tune by ear.',
      'foot.notAffiliated': 'Brand and model names are used only to identify devices; VibEQ is not affiliated with these brands.',
      'foot.source': 'Open source on GitHub',
      'foot.autoeq': 'Devices marked Measured use smoothed corrections derived from the AutoEq project (MIT), based on oratory1990, crinacle, HypetheSonics and Rtings measurements.',

      'measured.badge': 'Measured',
      'measured.tip': 'Based on measurements',

      'card.label': 'Live share card',
      'card.noSongs': 'Your songs show up here as you add them.',
      'card.download': 'Download card',
      'card.tagline': 'Your device + 5 songs = your sound',

      'age.title': 'VibEQ is for ages 16 and up.',
      'age.body': 'Confirm that you are 16 or older to continue. Your answer is stored only in this browser.',
      'age.yes': "I'm 16 or older",
      'age.no': "I'm under 16",
      'age.blocked': 'You need to be at least 16 to use VibEQ. Thanks for understanding.',
      'age.back': 'Go back',
      'foot.age': 'VibEQ is intended for users aged 16 and over.',
      'match.invite': 'Match with a friend',
      'match.dlgTitle': 'Vibe match link',
      'match.dlgBody': 'Send the link to a friend. As they pick their device and songs, your match score is calculated live. The link only carries your nickname, device name and songs.',
      'match.nickLabel': 'Nickname (optional)',
      'match.nickPh': 'Your nickname (up to 20 characters)',
      'match.copy': 'Copy invite link',
      'match.copied': 'Invite link copied!',
      'match.needSongs': 'Add at least 1 song before matching.',
      'match.friend': 'A friend',
      'match.you': 'You',
      'match.p1': 'Person 1',
      'match.p2': 'Person 2',
      'match.kickerInvite': '{n} wants to compare vibes with you',
      'match.kickerResult': 'Vibe match',
      'match.waiting': 'Add your songs to get a score',
      'match.hintLive': 'The score updates live as you change your device and songs below. Your own settings stay on this device.',
      'match.tier.soul': 'Soulmates',
      'match.tier.freq': 'Same frequency',
      'match.tier.ok': 'In tune',
      'match.tier.opp': 'Opposites attract',
      'match.curve': 'Sound curve',
      'match.shared': 'Shared artists',
      'match.noShared': 'No shared artists yet, lots to discover.',
      'match.noSongs': 'No songs yet.',
      'match.breakdown': 'DNA {d} · Curve {c} · Shared {s}',
      'match.yourNick': 'Your nickname (optional)',
      'match.shareResult': 'Copy result link',
      'match.resultCopied': 'Result link copied!',
      'match.card': 'Download result card',
      'match.edit': 'Edit my songs',
      'match.close': 'Close',
      'match.bad': 'Could not read the match link.',
      'match.shareText': '{a} × {b}: {p} vibe match! Try yours on VibEQ.',
      'story.open': 'Story cards',
      'story.close': 'Close',
      'story.prev': 'Previous card',
      'story.next': 'Next card',
      'story.count': '{i} / {n}',
      'story.download': 'Download this card',
      'story.shareAll': 'Share all',
      'story.making': 'Preparing cards...',
      'story.allDone': '{n} cards downloaded.',
      'story.shareText': 'Found my sound with VibEQ.',
      'story.introPre': 'With {dev}',
      'story.introTitle': 'Your sound.',
      'story.introPill': '{s} songs · {g} genres · 1 curve',
      'story.introPillEmpty': 'EQ made for your device',
      'story.dnaKicker': 'Your Music DNA',
      'story.dnaMixed': 'leads your mixed taste',
      'story.dnaSingle': 'and nothing else',
      'story.topKicker': 'Your {n} songs',
      'story.topTitle': 'On repeat.',
      'story.curveKicker': 'This is your sound',
      'story.curveLine': '{a}, {b}.',
      'story.bass.full': 'Full bass', 'story.bass.light': 'Light bass', 'story.bass.even': 'Even bass',
      'story.mid.bright': 'bright mids', 'story.mid.soft': 'soft mids', 'story.mid.natural': 'natural mids',
      'story.curvePill': '{p} · {n} bands',
      'story.personaKicker': 'Your sound persona',
      'story.genreCount': '{n} genres',
      'story.outroTitle': 'Find yours.',
      'story.outroDesc': 'Pick your device, add 5 songs. No account, free.',
      'persona.party.name': 'Party Monster',
      'persona.party.desc': 'Drops, lights, repeat. Your EQ is basically a festival.',
      'persona.bass.name': 'Bass Hunter',
      'persona.bass.desc': 'You want the beat in your chest. Sub bass up, no apologies.',
      'persona.main.name': 'Main Character',
      'persona.main.desc': 'Every song is your soundtrack. Vocals front and center.',
      'persona.headbanger.name': 'Headbanger',
      'persona.headbanger.desc': 'Guitars loud, cymbals crisp. The neighbours already know.',
      'persona.soft.name': 'Soft Hours',
      'persona.soft.desc': 'Warm, close, unplugged. Your playlist is a cozy café.',
      'persona.cinema.name': 'Cinema Brain',
      'persona.cinema.desc': 'Every track is a movie score. Wide stage, every detail.',
      'persona.hopper.name': 'Genre Hopper',
      'persona.hopper.desc': "Zero skips across every genre. Your taste can't be boxed.",
      'persona.night.name': '3AM Mode',
      'persona.night.desc': 'Low volume, soft edges, still vibing.',
      'persona.nofilter.name': 'No Filter',
      'persona.nofilter.desc': 'Raw and honest. Music exactly as it was made.',
    }
  };

  const STORAGE_KEY = 'vibeeq.lang';
  const DEFAULT_LANG = 'en';
  let lang = DEFAULT_LANG;

  function detectLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && I18N[saved]) return saved;
    } catch (e) {}
    return DEFAULT_LANG;
  }

  function t(key, vars) {
    let s = (I18N[lang] && I18N[lang][key]);
    if (s === undefined) s = I18N[DEFAULT_LANG][key];
    if (s === undefined) return key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
    return s;
  }

  // Bir veri nesnesinden (cihaz, tür...) dile uygun alanı seç: pick(dev, 'char') -> char / charEn
  function pick(obj, field) {
    if (lang === 'en' && obj[field + 'En']) return obj[field + 'En'];
    return obj[field];
  }

  function applyI18n(root) {
    const scope = root || document;
    scope.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    scope.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    scope.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
    scope.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    document.documentElement.lang = lang;
    document.title = t('meta.title');
    const md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', t('meta.desc'));
  }

  function getLang() { return lang; }

  function setLang(next) {
    if (!I18N[next]) return;
    lang = next;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
    applyI18n();
    if (typeof window.onLangChange === 'function') window.onLangChange(lang);
  }

  lang = detectLang();
  window.t = t;
  window.pick = pick;
  window.getLang = getLang;
  window.setLang = setLang;
  window.applyI18n = applyI18n;
})();
