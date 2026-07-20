// TEAMMATE: AI 可以修改 data.js 来调整文案、颜色和演示数据，但无需修改此文件
(function() {
  const { STORAGE_KEYS, REGIONS, MOODS, PHASES, AUDIO_MAP, getDemoRecords, getDemoPosts, TEXTS } = window.LunarisData;

  // --- Storage helpers ---
  function getRecords() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.records) || '{}'); }
  function saveRecords(data) { localStorage.setItem(STORAGE_KEYS.records, JSON.stringify(data)); }
  function getPosts() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.posts) || '[]'); }
  function savePosts(data) { localStorage.setItem(STORAGE_KEYS.posts, JSON.stringify(data)); }
  function getRegion() { return localStorage.getItem(STORAGE_KEYS.region) || REGIONS[0].name; }
  function saveRegion(name) { localStorage.setItem(STORAGE_KEYS.region, name); }

  // --- Date helpers ---
  function offsetDate(date, days) {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
  }

  function formatDate(date) {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return year + '-' + month + '-' + day;
  }

  function formatDisplayDate(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    return (d.getMonth() + 1) + TEXTS.monthSuffix + d.getDate() + TEXTS.daySuffix;
  }

  function formatDisplayDateFull(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    return d.getFullYear() + TEXTS.yearSuffix + (d.getMonth() + 1) + TEXTS.monthSuffix + d.getDate() + TEXTS.daySuffix;
  }

  function formatTime(hours) {
    const h = Math.floor(hours);
    const m = Math.floor((hours - h) * 60);
    return h.toString().padStart(2, '0') + ':' + m.toString().padStart(2, '0');
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  // --- Moon helpers ---
  function getMoonPhase(date) {
    const knownNewMoon = new Date(Date.UTC(2000, 0, 6, 18, 14));
    const diff = date.getTime() - knownNewMoon.getTime();
    const days = diff / (1000 * 60 * 60 * 24);
    const cycle = 29.53058867;
    const age = ((days % cycle) + cycle) % cycle;
    const phase = age / cycle;
    const illumination = Math.round((1 - Math.cos(phase * 2 * Math.PI)) / 2 * 100);
    return { age, phase, illumination };
  }

  function getPhaseInfo(date) {
    const { age, illumination } = getMoonPhase(date);
    const phase = PHASES.find(p => age < p.maxAge) || PHASES[PHASES.length - 1];
    return { ...phase, age, illumination };
  }

  function getMoonRiseSet(date, tz) {
    const { age } = getMoonPhase(date);
    const riseHours = (6 + (age / 29.53058867) * 24) % 24;
    const setHours = (riseHours + 12) % 24;
    const riseUTC = (riseHours - 8 + 24) % 24;
    const setUTC = (setHours - 8 + 24) % 24;
    const riseLocal = (riseUTC + tz + 24) % 24;
    const setLocal = (setUTC + tz + 24) % 24;
    return { rise: formatTime(riseLocal), set: formatTime(setLocal) };
  }

  function findCycleBounds(date) {
    const { age } = getMoonPhase(date);
    const start = new Date(date);
    start.setDate(start.getDate() - Math.floor(age));
    const end = new Date(start);
    end.setDate(end.getDate() + 29);
    return { start: formatDate(start), end: formatDate(end) };
  }

  function getCycleRecords(records, cycleStart, cycleEnd) {
    const result = {};
    Object.keys(records).forEach(date => { if (date >= cycleStart && date <= cycleEnd) result[date] = records[date]; });
    return result;
  }

  function getMostCommonMood(records) {
    const counts = {};
    Object.values(records).forEach(r => { if (r.mood) counts[r.mood] = (counts[r.mood] || 0) + 1; });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return sorted.length ? sorted[0][0] : '—';
  }

  // --- Demo data ---
  function initializeDemoData() {
    if (!localStorage.getItem(STORAGE_KEYS.records)) saveRecords(getDemoRecords());
    if (!localStorage.getItem(STORAGE_KEYS.posts)) savePosts(getDemoPosts());
    if (!localStorage.getItem(STORAGE_KEYS.region)) saveRegion(REGIONS[0].name);
  }

  // --- Page switching ---
  function showPage(target) {
    document.querySelectorAll('.page').forEach(el => el.classList.remove('active'));
    document.getElementById('page-' + target).classList.add('active');
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.target === target);
    });
    if (target === 'sleep') {
      document.getElementById('bgm').pause();
      updateSleepMoon();
    } else {
      document.getElementById('sleep-audio').pause();
      document.getElementById('bgm').play().catch(function(){});
    }
    if (target === 'home') { updateHomeMoon(); renderCalendar(); renderRecordForm(); }
    if (target === 'share') renderFeed();
    if (target === 'profile') renderHistory();
  }

  // --- Home page ---
  function updateHomeMoon() {
    const region = getRegion();
    const regionInfo = REGIONS.find(r => r.name === region) || REGIONS[0];
    const today = new Date();
    document.getElementById('current-region').textContent = region;
    document.getElementById('home-date').textContent = formatDisplayDateFull(formatDate(today));
    const phase = getPhaseInfo(today);
    var moonFile = phase.name === '新月' ? 'xinyue' :
                   phase.name === '蛾眉月' ? 'emeiyue' :
                   phase.name === '上弦月' ? 'shangxianyue' :
                   phase.name === '盈凸月' ? 'yingtuyue' + (phase.age < 11 ? '1' : '2') :
                   phase.name === '满月' ? 'manyue' :
                   phase.name === '亏凸月' ? 'kuituyue' :
                   phase.name === '下弦月' ? 'xiaxianyue' :
                   phase.name === '残月' ? 'canyue' : 'manyue';
    document.getElementById('moon-visual').src = 'images/moons/' + moonFile + '.png';
    document.getElementById('moon-phase-name').textContent = phase.name;
    document.getElementById('moon-phase-desc').textContent = phase.desc;
    document.getElementById('moon-illumination').textContent = TEXTS.illumination + ' ' + phase.illumination + '%';
    const riseSet = getMoonRiseSet(today, regionInfo.tz);
    document.getElementById('moon-rise').textContent = riseSet.rise;
    document.getElementById('moon-set').textContent = riseSet.set;
  }

  // --- Calendar ---
  let currentCalendar = new Date();
  let selectedDate = formatDate(new Date());

  function renderCalendar() {
    const year = currentCalendar.getFullYear();
    const month = currentCalendar.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const records = getRecords();
    document.getElementById('calendar-month').textContent = TEXTS.calendarMonth.replace('{year}', year).replace('{month}', month + 1);
    const grid = document.getElementById('calendar-grid');
    grid.innerHTML = '';
    for (let i = 0; i < firstDay; i++) grid.appendChild(document.createElement('div'));
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = formatDate(new Date(year, month, d));
      const rec = records[dateStr];
      const isToday = dateStr === formatDate(new Date());
      const isSelected = dateStr === selectedDate;
      const cell = document.createElement('button');
      cell.className = 'calendar-day' + (isSelected ? ' selected' : '') + (isToday ? ' today' : '');
      cell.innerHTML = '<span>' + d + '</span>';
      if (rec && rec.mood) {
        const emoji = document.createElement('span');
        emoji.className = 'calendar-day-mood';
        emoji.textContent = rec.emoji;
        cell.appendChild(emoji);
        const mood = MOODS.find(m => m.name === rec.mood);
        const dot = document.createElement('span');
        dot.className = 'calendar-day-dot' + (mood ? ' bg-mood-' + mood.key : '');
        cell.appendChild(dot);
      }
      if (rec && rec.period) {
        const p = document.createElement('span');
        p.className = 'calendar-day-period';
        cell.appendChild(p);
      }
      cell.addEventListener('click', () => { selectedDate = dateStr; renderCalendar(); renderRecordForm(); });
      grid.appendChild(cell);
    }
  }

  document.getElementById('prev-month').addEventListener('click', () => { currentCalendar.setMonth(currentCalendar.getMonth() - 1); renderCalendar(); });
  document.getElementById('next-month').addEventListener('click', () => { currentCalendar.setMonth(currentCalendar.getMonth() + 1); renderCalendar(); });

  // --- Record form ---
  function renderRecordForm() {
    const records = getRecords();
    const rec = records[selectedDate];
    document.getElementById('record-date-label').textContent = selectedDate === formatDate(new Date()) ? TEXTS.today : formatDisplayDate(selectedDate);
    document.getElementById('record-demo-tag').classList.toggle('visible', !!(rec && rec.isDemo));
    document.getElementById('record-error').classList.add('hidden');
    const moodContainer = document.getElementById('record-form').querySelector('.mood-grid');
    moodContainer.innerHTML = '';
    MOODS.forEach(m => {
      const label = document.createElement('label');
      label.className = 'mood-option';
      const checked = rec && rec.mood === m.name ? 'checked' : '';
      label.innerHTML = '<input type="radio" name="mood" value="' + m.name + '" data-color="' + m.color + '" data-emoji="' + m.emoji + '" class="mood-option-input" ' + checked + '>' +
        '<div class="mood-option-inner">' +
        '<div class="mood-emoji">' + m.emoji + '</div>' +
        '<span class="mood-label">' + m.name + '</span>' +
        '</div>';
      moodContainer.appendChild(label);
    });
    document.getElementById('record-text').value = rec ? rec.text || '' : '';
    document.getElementById('record-period').checked = rec ? rec.period : false;
    document.getElementById('btn-delete-record').classList.toggle('visible', !!rec);
  }

  document.getElementById('record-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const checked = document.getElementById('record-form').querySelector('input[name="mood"]:checked');
    const mood = checked ? checked.value : '';
    const color = checked ? checked.dataset.color : '';
    const emoji = checked ? checked.dataset.emoji : '';
    const text = document.getElementById('record-text').value.trim();
    const period = document.getElementById('record-period').checked;
    const records = getRecords();
    if (!mood && !text && !period) {
      if (records[selectedDate]) {
        if (confirm(TEXTS.deleteConfirm)) {
          delete records[selectedDate];
          saveRecords(records);
          renderCalendar();
          renderRecordForm();
        }
      } else {
        document.getElementById('record-error').classList.remove('hidden');
      }
      return;
    }
    document.getElementById('record-error').classList.add('hidden');
    records[selectedDate] = { mood, color, emoji, text, period };
    saveRecords(records);
    renderCalendar();
    renderRecordForm();
  });

  document.getElementById('btn-delete-record').addEventListener('click', () => {
    if (!confirm(TEXTS.deleteConfirm)) return;
    const records = getRecords();
    delete records[selectedDate];
    saveRecords(records);
    renderCalendar();
    renderRecordForm();
  });

  // --- Region modal ---
  function renderRegionList() {
    const current = getRegion();
    const list = document.getElementById('region-list');
    list.innerHTML = '';
    REGIONS.forEach(r => {
      const btn = document.createElement('button');
      btn.className = 'modal-list-item' + (r.name === current ? ' active' : '');
      btn.innerHTML = '<span>' + r.name + '</span>' + (r.name === current ? '<span class="modal-list-check">✓</span>' : '');
      btn.addEventListener('click', () => { saveRegion(r.name); document.getElementById('region-modal').classList.remove('active'); updateHomeMoon(); renderRegionList(); });
      list.appendChild(btn);
    });
  }

  document.getElementById('btn-region').addEventListener('click', () => { renderRegionList(); document.getElementById('region-modal').classList.add('active'); });
  document.getElementById('btn-close-region').addEventListener('click', () => { document.getElementById('region-modal').classList.remove('active'); });

  // --- Share page ---
  const shareImage = document.getElementById('share-image');
  const sharePreview = document.getElementById('share-preview');
  const sharePreviewImg = sharePreview.querySelector('img');
  const shareUploadLabel = document.getElementById('share-upload-label');
  let uploadedImageBase64 = '';

  var cityCoords = {
    '北京': new qq.maps.LatLng(39.9, 116.4),
    '上海': new qq.maps.LatLng(31.2, 121.5),
    '广州': new qq.maps.LatLng(23.1, 113.3),
    '成都': new qq.maps.LatLng(30.6, 104.1),
    '杭州': new qq.maps.LatLng(30.3, 120.2),
    '深圳': new qq.maps.LatLng(22.5, 114.1),
    '香港': new qq.maps.LatLng(22.3, 114.2),
    '台北': new qq.maps.LatLng(25.0, 121.5),
    '东京': new qq.maps.LatLng(35.7, 139.7),
    '纽约': new qq.maps.LatLng(40.7, -74.0),
    '伦敦': new qq.maps.LatLng(51.5, -0.1),
    '巴黎': new qq.maps.LatLng(48.9, 2.3),
    '悉尼': new qq.maps.LatLng(-33.9, 151.2)
  };

  var shareMap = null;
  var shareMarkers = [];

  function initMap() {
    if (shareMap) return;
    if (typeof qq === 'undefined' || !qq.maps) return;
    var el = document.getElementById('share-map');
    if (!el || el.offsetWidth === 0) return;
    shareMap = new qq.maps.Map(el, {
      center: new qq.maps.LatLng(30, 110),
      zoom: 3,
      disableDefaultUI: true,
      zoomControl: false
    });
  }

  function renderMapMarkers() {
    initMap();
    if (!shareMap) {
      setTimeout(renderMapMarkers, 500);
      return;
    }
    shareMarkers.forEach(function(m) { m.setMap(null); });
    shareMarkers = [];
    var posts = getPosts();
    var shown = {};
    posts.forEach(function(post) {
      if (shown[post.city]) return;
      shown[post.city] = true;
      var coord = cityCoords[post.city];
      if (!coord) return;
      var marker = new qq.maps.Marker({
        position: coord,
        map: shareMap,
        title: post.city
      });
      shareMarkers.push(marker);
    });
  }

  shareImage.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      uploadedImageBase64 = ev.target.result;
      sharePreviewImg.src = uploadedImageBase64;
      sharePreview.classList.add('visible');
      shareUploadLabel.textContent = TEXTS.shareReuploadLabel;
    };
    reader.onerror = () => { alert(TEXTS.imageReadError); };
    reader.readAsDataURL(file);
  });

  function renderShareCityOptions() {
    const select = document.getElementById('share-city');
    select.innerHTML = '';
    REGIONS.forEach(r => { const opt = document.createElement('option'); opt.value = r.name; opt.textContent = r.name; select.appendChild(opt); });
    select.value = getRegion();
  }
  document.getElementById('share-time').value = formatDate(new Date());

  function renderFeed() {
    const posts = getPosts();
    const feed = document.getElementById('feed');
    feed.innerHTML = '';
    [...posts].reverse().forEach(post => {
      const card = document.createElement('div');
      card.className = 'feed-card';
      let html = '';
 if (post.image) html += '<img src="' + post.image + '" class="feed-image" alt="' + TEXTS.moonAlt + '">';
      html += '<div class="feed-tags">';
      html += '<span class="feed-tag">' + post.city + '</span>';
      if (post.isDemo) html += '<span class="feed-demo-tag">' + TEXTS.demoTag + '</span>';
      html += '</div>';
      html += '<p class="feed-text">' + escapeHtml(post.text || '') + '</p>';
      html += '<p class="feed-meta">' + formatDisplayDate(post.time) + '</p>';
      card.innerHTML = html;
      feed.appendChild(card);
    });
    renderMapMarkers();
  }

  document.getElementById('btn-publish').addEventListener('click', () => {
    const text = document.getElementById('share-text').value.trim();
    const city = document.getElementById('share-city').value;
    const time = document.getElementById('share-time').value;
    if (!text && !uploadedImageBase64) {
      document.getElementById('share-error').classList.add('visible');
      return;
    }
    document.getElementById('share-error').classList.remove('visible');
    const posts = getPosts();
    posts.push({ id: Date.now(), image: uploadedImageBase64, city, time, text: text || '', isDemo: false });
    savePosts(posts);
    document.getElementById('share-text').value = '';
    shareImage.value = '';
    uploadedImageBase64 = '';
    sharePreview.classList.remove('visible');
    shareUploadLabel.textContent = TEXTS.shareUploadLabel;
    renderFeed();
  });

  // --- Sleep page ---
  function updateSleepMoon() {
    const today = new Date();
    const phase = getPhaseInfo(today);
    const audioInfo = AUDIO_MAP[phase.name] || AUDIO_MAP['新月'];
    var moonFile = phase.name === '新月' ? 'xinyue' :
                   phase.name === '蛾眉月' ? 'emeiyue' :
                   phase.name === '上弦月' ? 'shangxianyue' :
                   phase.name === '盈凸月' ? 'yingtuyue' + (phase.age < 11 ? '1' : '2') :
                   phase.name === '满月' ? 'manyue' :
                   phase.name === '亏凸月' ? 'kuituyue' :
                   phase.name === '下弦月' ? 'xiaxianyue' :
                   phase.name === '残月' ? 'canyue' : 'manyue';
    document.getElementById('sleep-moon').src = 'images/moons/' + moonFile + '.png';
    document.getElementById('sleep-phase-name').textContent = phase.name;
    document.getElementById('sleep-audio-name').textContent = TEXTS.sleepAudioPrefix + audioInfo.name;
    document.getElementById('sleep-phase-text').textContent = audioInfo.text;
    const audio = document.getElementById('sleep-audio');
    audio.src = audioInfo.file;
    audio.load();
    var soundType = audioInfo.file.replace('.mp3','');
    document.querySelectorAll('.sleep-sound-btn').forEach(function(b) {
      b.classList.toggle('active', b.dataset.sound === soundType);
    });
  }

  const audio = document.getElementById('sleep-audio');
  const timerDisplay = document.getElementById('timer-display');
  const timerBar = document.getElementById('timer-bar');
  let timerMinutes = 15;
  let remaining = timerMinutes * 60;
  let timerInterval = null;

  function updateTimerUI() {
    const m = Math.floor(remaining / 60).toString().padStart(2, '0');
    const s = (remaining % 60).toString().padStart(2, '0');
    timerDisplay.textContent = m + ':' + s;
    timerBar.style.width = (remaining / (timerMinutes * 60) * 100) + '%';
  }

  function setTimer(min) {
    timerMinutes = min;
    remaining = min * 60;
    pauseTimer();
    updateTimerUI();
    document.querySelectorAll('.timer-btn').forEach(btn => {
      btn.classList.toggle('active', parseInt(btn.dataset.min) === min);
    });
  }

  function startTimer() {
    if (timerInterval) return;
    timerInterval = setInterval(() => {
      remaining--;
      updateTimerUI();
      if (remaining <= 0) { clearInterval(timerInterval); timerInterval = null; audio.pause(); }
    }, 1000);
  }

  function pauseTimer() { if (timerInterval) { clearInterval(timerInterval); timerInterval = null; } }

  document.getElementById('btn-play').addEventListener('click', () => {
    audio.play().then(() => { startTimer(); }).catch(() => {});
  });
  document.getElementById('btn-pause').addEventListener('click', () => { audio.pause(); pauseTimer(); });
  document.querySelectorAll('.timer-btn').forEach(btn => { btn.addEventListener('click', () => setTimer(parseInt(btn.dataset.min))); });

  // --- Sound selection ---
  var soundMap = {
    ocean: { file: 'ocean.mp3', name: '海浪月光' },
    forest: { file: 'forest.mp3', name: '林间潺潺' },
    rain: { file: 'rain.mp3', name: '窗边雨夜' },
    fire: { file: 'fire.mp3', name: '月下篝火' }
  };
  document.querySelectorAll('.sleep-sound-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var sound = this.dataset.sound;
      var info = soundMap[sound];
      if (!info) return;
      document.querySelectorAll('.sleep-sound-btn').forEach(function(b) { b.classList.remove('active'); });
      this.classList.add('active');
      var wasPlaying = !audio.paused;
      audio.src = info.file;
      audio.load();
      document.getElementById('sleep-audio-name').textContent = '今夜推荐：' + info.name;
      if (wasPlaying) {
        audio.play().catch(function(){});
      }
    });
  });

  // --- Profile page ---
  function renderHistory() {
    const records = getRecords();
    const dates = Object.keys(records).sort((a, b) => b.localeCompare(a));
    document.getElementById('history-count').textContent = dates.length + ' ' + TEXTS.recordCount;
    document.getElementById('empty-history').classList.toggle('visible', dates.length === 0);
    updateAIReviewButton();
    const list = document.getElementById('history-list');
    list.innerHTML = '';
    if (dates.length === 0) return;
    dates.forEach(date => {
      const rec = records[date];
      const item = document.createElement('button');
      item.className = 'history-item';
      item.innerHTML = '<div class="history-item-header">' +
        '<span class="history-date">' + formatDisplayDate(date) + '</span>' +
        (rec.mood ? '<span class="history-mood">' + rec.emoji + '</span>' : '') +
        '</div>' +
        (rec.text ? '<p class="history-text">' + escapeHtml(rec.text) + '</p>' : '') +
        '<div class="history-tags">' +
        (rec.period ? '<span class="history-tag">' + TEXTS.periodTag + '</span>' : '') +
        '</div>';
      item.addEventListener('click', () => { selectedDate = date; showPage('home'); document.getElementById('record-panel').scrollIntoView({ behavior: 'smooth' }); });
      list.appendChild(item);
    });
  }

  document.getElementById('btn-go-record').addEventListener('click', () => { selectedDate = formatDate(new Date()); showPage('home'); });

  // --- AI Review ---
  function computeAIReviewData() {
    const records = getRecords();
    const userDates = Object.keys(records).filter(d => records[d].mood || records[d].text || records[d].period);
    const useDemo = userDates.length < 3;
    const source = useDemo ? getDemoRecords() : records;
    const today = new Date();
    const { start, end } = findCycleBounds(today);
    const cycleRecords = getCycleRecords(source, start, end);
    const cycleDates = Object.keys(cycleRecords).sort();
    const trajectory = cycleDates.map(date => {
      const rec = cycleRecords[date];
      const phase = getPhaseInfo(new Date(date + 'T00:00:00'));
      return { date, phase, ...rec };
    });
    const periodRecords = cycleDates.filter(d => cycleRecords[d].period).map(date => ({ date, ...cycleRecords[date] }));
    const themes = TEXTS.fallbackThemes;
    const reflection = TEXTS.fallbackReflection;
    const questions = TEXTS.fallbackQuestions;
    return {
      useDemo, start, end,
      days: cycleDates.length,
      texts: cycleDates.filter(d => cycleRecords[d].text).length,
      periods: cycleDates.filter(d => cycleRecords[d].period).length,
      commonMood: getMostCommonMood(cycleRecords) || '—',
      trajectory, periodRecords, themes, reflection, questions,
      generatedAt: Date.now()
    };
  }

  function renderAIReview(data) {
    document.getElementById('ai-demo-banner').classList.toggle('visible', data.useDemo);
    document.getElementById('ai-cycle').textContent = data.start.replace(/-/g, '.') + ' — ' + data.end.replace(/-/g, '.');
    const commonMoodText = data.days ? TEXTS.aiCycleSummaryCommonMood.replace('{commonMood}', data.commonMood) : '';
    document.getElementById('ai-cycle-summary').textContent = TEXTS.aiCycleSummary
      .replace('{days}', data.days)
      .replace('{texts}', data.texts)
      .replace('{periods}', data.periods)
      .replace('{commonMoodText}', commonMoodText);
    document.getElementById('ai-days').textContent = data.days;
    document.getElementById('ai-texts').textContent = data.texts;
    document.getElementById('ai-periods').textContent = data.periods;
    document.getElementById('ai-common-mood').textContent = data.commonMood;

    const traj = document.getElementById('ai-trajectory');
    traj.innerHTML = '';
    data.trajectory.forEach(item => {
      const row = document.createElement('div');
      row.className = 'ai-trajectory-item';
      row.innerHTML = '<div class="ai-trajectory-moon">' + item.phase.emoji + '</div>' +
        '<div class="ai-trajectory-content">' +
        '<div class="ai-trajectory-header">' +
        '<span class="ai-trajectory-title">' + formatDisplayDate(item.date) + ' · ' + item.phase.name + '</span>' +
        (item.period ? '<span class="ai-trajectory-tag">' + TEXTS.periodTag + '</span>' : '') +
        '</div>' +
        (item.mood ? '<p class="ai-trajectory-mood">' + item.emoji + ' ' + item.mood + '</p>' : '') +
        (item.text ? '<p class="ai-trajectory-text">' + escapeHtml(item.text) + '</p>' : '') +
        '</div>';
      traj.appendChild(row);
    });

    const themeContainer = document.getElementById('ai-themes');
    themeContainer.innerHTML = '';
    data.themes.forEach(t => {
      const span = document.createElement('span');
      span.className = 'ai-theme';
      span.textContent = t;
      themeContainer.appendChild(span);
    });

    const periodContainer = document.getElementById('ai-period-records');
    periodContainer.innerHTML = '';
    if (data.periodRecords.length === 0) {
      periodContainer.innerHTML = '<p class="ai-period-text">' + TEXTS.aiNoPeriods + '</p>';
    } else {
      data.periodRecords.forEach(rec => {
        const p = document.createElement('div');
        p.className = 'ai-period-item';
        p.innerHTML = '<p class="ai-period-date">' + formatDisplayDate(rec.date) + '</p>' +
          (rec.text ? '<p class="ai-period-text">' + escapeHtml(rec.text) + '</p>' : '<p class="ai-period-text">' + TEXTS.aiNoTextRecord + '</p>');
        periodContainer.appendChild(p);
      });
    }

    document.getElementById('ai-reflection').textContent = data.reflection;

    const qContainer = document.getElementById('ai-questions');
    qContainer.innerHTML = '';
    data.questions.forEach((q, i) => {
      const div = document.createElement('div');
      div.className = 'ai-question';
      div.innerHTML = '<p class="ai-question-title">' + (i + 1) + '. ' + q + '</p><p class="ai-question-hint">' + TEXTS.aiThemeAction + '</p>';
      qContainer.appendChild(div);
    });
  }

  function generateAIReview() {
    const data = computeAIReviewData();
    renderAIReview(data);
    localStorage.setItem(STORAGE_KEYS.aiReview, JSON.stringify(data));
    document.getElementById('page-ai-review').classList.add('active');
    document.getElementById('bottom-nav').classList.remove('visible');
  }

  function updateAIReviewButton() {
    const hasReview = !!localStorage.getItem(STORAGE_KEYS.aiReview);
    const label = document.getElementById('profile-ai-status');
    if (label) label.textContent = hasReview ? TEXTS.aiGenerated : TEXTS.aiNotGenerated;
  }

  document.getElementById('btn-home-ai').addEventListener('click', generateAIReview);
  document.getElementById('btn-profile-ai').addEventListener('click', generateAIReview);
  document.getElementById('btn-close-ai').addEventListener('click', () => {
    document.getElementById('page-ai-review').classList.remove('active');
    document.getElementById('bottom-nav').classList.add('visible');
  });

  // --- Reset ---
  document.getElementById('btn-reset').addEventListener('click', () => {
    if (!confirm(TEXTS.resetConfirm)) return;
    localStorage.removeItem(STORAGE_KEYS.records);
    localStorage.removeItem(STORAGE_KEYS.posts);
    localStorage.removeItem(STORAGE_KEYS.region);
    localStorage.removeItem(STORAGE_KEYS.visited);
    localStorage.removeItem(STORAGE_KEYS.aiReview);
    initializeDemoData();
    location.reload();
  });

  // --- Bottom nav ---
  document.querySelectorAll('.nav-btn').forEach(btn => { btn.addEventListener('click', () => showPage(btn.dataset.target)); });

  // --- Guide page ---
  document.getElementById('btn-enter').addEventListener('click', () => {
    localStorage.setItem(STORAGE_KEYS.visited, 'true');
    document.getElementById('page-guide').classList.add('hidden');
    document.getElementById('bottom-nav').classList.add('visible');
    document.getElementById('bgm').play().catch(function(){});
    showPage('home');
  });

  // --- Init ---
  document.addEventListener('DOMContentLoaded', () => {
    initializeDemoData();
    renderShareCityOptions();
    setTimer(15);
    // 强制显示引导页（调试用，恢复时取消注释下面3行）
    // const visited = localStorage.getItem(STORAGE_KEYS.visited);
    // if (visited) {
    //   document.getElementById('page-guide').classList.add('hidden');
    //   document.getElementById('bottom-nav').classList.add('visible');
    //   showPage('home');
    // }
  });
})();
