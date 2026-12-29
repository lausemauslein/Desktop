
var topBar = document.querySelector("#top");
var biggestIndex = 1;
var selectedIcon = undefined;


function initializeIcon(name) {
  var icon = document.querySelector("#" + name + "Icon");
  var screen = document.querySelector("#" + name);
  if (icon && screen) {
    icon.addEventListener("click", function() {
      handleIconTap(icon, screen);
    });
  }
}

function initializeWindow(name) {
  var screen = document.querySelector("#" + name);
  if (screen) {
    dragElement(screen);
    addWindowTapHandling(screen);
    makeClosable(name + "close", screen);
    initializeIcon(name);
  }
}

initializeWindow("notes");
initializeWindow("weather");
initializeWindow("calculator")
initializeWindow("map")
initializeWindow("crochet")
initializeWindow("pomodoro")
initializeWindow("PomodoroSettings")
initializeWindow("playlist")
initializeWindow("Google")
initializeWindow("Calendar")

var welcomeScreen = document.querySelector("#window");
if (welcomeScreen) {
  dragElement(welcomeScreen);
  addWindowTapHandling(welcomeScreen);
  makeClosable("close", welcomeScreen);
}

var screenyOpen = document.querySelector("#open");
if (screenyOpen) {
  screenyOpen.addEventListener("click", function() {
    openWindow(welcomeScreen);
  });
}


/* Drag Element */
function dragElement(elmnt) {
  var pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
  var header = elmnt.querySelector(".windowheader");
  
  if (header) {
    header.onmousedown = dragMouseDown;
  } else {
    elmnt.onmousedown = dragMouseDown;
  }

  function dragMouseDown(e) {
    e = e || window.event;
    e.preventDefault();
    pos3 = e.clientX;
    pos4 = e.clientY;
    document.onmouseup = closeDragElement;
    document.onmousemove = elementDrag;
    handleWindowTap(elmnt);
  }

  function elementDrag(e) {
    e = e || window.event;
    e.preventDefault();
    pos1 = pos3 - e.clientX;
    pos2 = pos4 - e.clientY;
    pos3 = e.clientX;
    pos4 = e.clientY;
    elmnt.style.top = (elmnt.offsetTop - pos2) + "px";
    elmnt.style.left = (elmnt.offsetLeft - pos1) + "px";
  }

  function closeDragElement() {
    document.onmouseup = null;
    document.onmousemove = null;
  }
}


/* Window Open/Close Functions */
function closeWindow(element) {
  element.style.display = "none";
}

function openWindow(element) {
  element.style.display = "flex";
  biggestIndex++;
  element.style.zIndex = biggestIndex;
  if (topBar) topBar.style.zIndex = biggestIndex + 1;

  // refresh map size when visible
  if (element.id === "map" && window.lausemausMap) {
    setTimeout(() => {
      window.lausemausMap.invalidateSize();
    }, 10);
  }
}

function makeClosable(closeButtonId, targetScreen) {
  var closeBtn = document.querySelector("#" + closeButtonId);
  if (closeBtn) {
    closeBtn.addEventListener("click", function() {
      closeWindow(targetScreen);
    });
  }
}

function addWindowTapHandling(element) {
  element.addEventListener("mousedown", function() {
    handleWindowTap(element);
  });
}

function handleWindowTap(element) {
  biggestIndex++;
  element.style.zIndex = biggestIndex;
  if (topBar) topBar.style.zIndex = biggestIndex + 1;
  if (selectedIcon) deselectIcon(selectedIcon);
}


/* App Icon Selection */
function selectIcon(element) {
  element.classList.add("selected");
  selectedIcon = element;
}

function deselectIcon(element) {
  if (element) {
    element.classList.remove("selected");
  }
  selectedIcon = undefined;
}

function handleIconTap(iconElement, windowElement) {
  if (iconElement.classList.contains("selected")) {
    deselectIcon(iconElement);
    openWindow(windowElement);
  } else {
    if (selectedIcon) deselectIcon(selectedIcon);
    selectIcon(iconElement);
    openWindow(windowElement);
  }
}


/* Time */
function updateTime() {
  var currentTime = new Date().toLocaleString();
  var timeText = document.querySelector("#Right");
  if (timeText) {
    timeText.innerHTML = currentTime;
  }
}
updateTime();
setInterval(updateTime, 1000);


/* To-Do List  */
const inputBox = document.getElementById("input_box");
const listContainter = document.getElementById("list_containter");

function addTask() {
  if (!inputBox || !listContainter) return;
  if (inputBox.value === '') {
    alert("Please enter a task");
  } else {
    let li = document.createElement("li");
    li.textContent = inputBox.value;
    listContainter.appendChild(li);
    let span = document.createElement("span");
    span.textContent = "\u00d7";
    li.appendChild(span);
  }
  inputBox.value = "";
}

if (listContainter) {
  listContainter.addEventListener("click", function(e) {
    if (e.target.tagName === "LI") {
      e.target.classList.toggle("checked");
    } else if (e.target.tagName === "SPAN") {
      e.target.parentElement.remove();
    }
  });
}

/* Weather */
const apiKey = "15fd7c65f68584631e7eaa9d60d6f872";
const apiUrl = "https://api.openweathermap.org/data/2.5/weather?units=metric&q=";

const searchBox = document.querySelector(".search input")
const searchBtn = document.querySelector(".search button")
const weatherIcon = document.querySelector(".weather_icon")
const inputLocation = searchBox;

async function checkWeather(city){
  const errorDisplay = document.querySelector(".error");
  const weatherDisplay = document.querySelector(".weather_display");
  const location = city.trim();

  if (!location) {
    errorDisplay.style.display = "flex";
    weatherDisplay.style.display = "none";
    return;
  }

  try {
    const response = await fetch(apiUrl + encodeURIComponent(location) + `&appid=${apiKey}`);
    if (!response.ok) {
      throw new Error(`Weather request failed (${response.status})`);
    }

    const data = await response.json();
    document.querySelector(".city").textContent = data.name;
    document.querySelector(".temperature").textContent = Math.round(data.main.temp) + "°C";
    document.querySelector(".humidity_text").textContent = data.main.humidity + "%";
    document.querySelector(".wind_text").textContent = data.wind.speed + " km/h";

    const iconByCondition = {
      Clouds: "Media/cloudy.png",
      Clear: "Media/clear.png",
      Rain: "Media/rain.png",
      Drizzle: "Media/rain.png",
      Mist: "Media/mist.png",
      Haze: "Media/mist.png",
      Fog: "Media/mist.png",
      Snow: "Media/snow.png"
    };
    weatherIcon.src = iconByCondition[data.weather[0].main] || "Media/mist.png";
    weatherDisplay.style.display = "flex";
    errorDisplay.style.display = "none";
  } catch (error) {
    console.error("Weather lookup failed:", error);
    errorDisplay.style.display = "flex";
    weatherDisplay.style.display = "none";
  } finally {
    if (inputLocation) inputLocation.value = "";
  }
}

if (searchBtn && searchBox) {
  searchBtn.addEventListener("click", () => {
    checkWeather(searchBox.value);
  });

  searchBox.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
      checkWeather(searchBox.value);
    }
  });
}

/* Calculator */
document.addEventListener("keydown", (event) => {
  const calculatorWindow = document.querySelector("#calculator");
  const calculatorDisplay = document.querySelector('.calc_display input');
  if (!calculatorWindow || calculatorWindow.style.display === "none") return;
  if (event.target instanceof HTMLInputElement && event.target !== calculatorDisplay) return;

  if (event.target === calculatorDisplay) {
    if (event.key === "Enter") {
      event.preventDefault();
      calculateExpression();
    } else if (event.key === "Escape") {
      event.preventDefault();
      calculatorDisplay.value = "";
    }
    return;
  }

  const button = Array.from(document.querySelectorAll("[data-key]"))
    .find((candidate) => candidate.dataset.key === event.key);
  if (button) {
    event.preventDefault();
    button.click();
  }
})

function calculateExpression() {
  const display = document.querySelector('.calc_display input');
  if (!display || !display.value.trim()) return;

  const expression = display.value;
  if (!/^[\d+\-*/().\s]+$/.test(expression)) {
    display.value = "Error";
    return;
  }

  try {
    const result = Function(`"use strict"; return (${expression})`)();
    display.value = Number.isFinite(result) ? String(result) : "Error";
  } catch {
    display.value = "Error";
  }
}

function toggleCalculatorSign() {
  const display = document.querySelector('.calc_display input');
  if (!display) return;

  const match = display.value.match(/(\d*\.?\d+)$/);
  if (!match) return;

  const start = match.index;
  const hasMinus = start > 0 && display.value[start - 1] === "-";
  display.value = display.value.slice(0, hasMinus ? start - 1 : start) +
    (hasMinus ? "" : "-") + match[0];
}

/* Crochet Tracker */
const projectInput = document.querySelector(".create input");
const projectList = document.querySelector("#projects");
const createProjectButton = document.querySelector(".create button");

function createProject() {
  if (!projectInput || !projectList) return;
  const name = projectInput.value.trim();
  if (!name) {
    alert("Please enter a project name");
    return;
  }

  const project = document.createElement("li");
  project.textContent = name;
  const removeButton = document.createElement("span");
  removeButton.textContent = "\u00d7";
  project.appendChild(removeButton);
  projectList.appendChild(project);
  projectInput.value = "";
}

if (createProjectButton) {
  createProjectButton.addEventListener("click", createProject);
}
if (projectInput) {
  projectInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") createProject();
  });
}
if (projectList) {
  projectList.addEventListener("click", (event) => {
    if (event.target.tagName === "LI") {
      event.target.classList.toggle("checked");
    } else if (event.target.tagName === "SPAN") {
      event.target.parentElement.remove();
    }
  });
}

/* Pomodoro Timer */
class PomodoroTimer {
  constructor() {
    this.focusTime = 25 * 60;
    this.shortBreak = 5 * 60;
    this.longBreak = 15 * 60;
    this.currentTime = this.focusTime;
    this.isRunning = false;
    this.interval = null;
    this.sessionCount = 0;
    this.currentSession = "focus";
    this.sounds = {
        kitchen: new Audio('Media/kitchen.mp3'),
        bell: new Audio('Media/bell.mp3'),
        bird: new Audio('Media/bird.mp3'),
        digital: new Audio('Media/digital.mp3'),
        wood: new Audio('Media/wood.mp3')
    };
    this.initElements();
    this.loadSettings();
    this.bindEvents();
    this.updateDisplay();
  }

initElements() {
    this.timerDisplay = document.getElementById('timer');
    this.pomodoroWindow = document.getElementById('pomodoro');
    this.startBtn = document.getElementById('startBtn');
    this.pauseBtn = document.getElementById('pauseBtn');
    this.resetBtn = document.getElementById('resetBtn');
    this.focusBtn = document.getElementById('Focus');
    this.shortBreakBtn = document.getElementById('Short_Break');
    this.longBreakBtn = document.getElementById('Long_Break');
    this.focusInput = document.getElementById('focusTime');
    this.shortBreakInput = document.getElementById('shortBreak');
    this.longBreakInput = document.getElementById('longBreak');
    this.soundSelect = document.getElementById('soundSelect');
    this.volumeControl = document.getElementById('volume');
    this.settingsIcon = document.getElementById('PomodoroSettingsIcon');
    this.settingsWindow = document.getElementById('PomodoroSettings');
    this.settingsClose = document.getElementById('PomodoroSettingsclose');
  }

  bindEvents() {
    if (this.startBtn)
      this.startBtn.addEventListener('click', () => this.start());
    if (this.pauseBtn)
      this.pauseBtn.addEventListener('click', () => this.pause());
    if (this.resetBtn)
      this.resetBtn.addEventListener('click', () => this.reset());
    if (this.focusBtn)
      this.focusBtn.addEventListener('click', () => this.setFocus());
    if (this.shortBreakBtn)
      this.shortBreakBtn.addEventListener('click', () => this.setShortBreak());
    if (this.longBreakBtn)
      this.longBreakBtn.addEventListener('click', () => this.setLongBreak());
    if (this.focusInput)
      this.focusInput.addEventListener('input', () => this.updateTimes());
    if (this.shortBreakInput)
      this.shortBreakInput.addEventListener('input', () => this.updateTimes());
    if (this.longBreakInput)
      this.longBreakInput.addEventListener('input', () => this.updateTimes());
    if (this.volumeControl)
      this.volumeControl.addEventListener('input', () => this.updateVolume());
    if (this.settingsIcon)
      this.settingsIcon.addEventListener('click', () => openWindow(this.settingsWindow));
    if (this.settingsClose)
      this.settingsClose.addEventListener('click', () => this.saveSettings());

    // Set initial background color
    this.updateBackground();
  }

  updateBackground() {
    if (!this.pomodoroWindow) return;

    const colors = {
      focus: "rgba(224, 255, 255,0.698)",
      shortBreak: "rgba(153, 195, 250, 0.698)",
      longBreak: "rgba(129, 177, 240, 0.698)"
    };

    this.pomodoroWindow.style.backgroundColor = colors[this.currentSession] || "";
  }

  setFocus() {
    this.pause();
    this.currentSession = "focus";
    this.currentTime = this.focusTime;
    this.updateDisplay();
    this.updateBackground();
  }

  setShortBreak() {
    this.pause();
    this.currentSession = "shortBreak";
    this.currentTime = this.shortBreak;
    this.updateDisplay();
    this.updateBackground();
  }

  setLongBreak() {
    this.pause();
    this.currentSession = "longBreak";
    this.currentTime = this.longBreak;
    this.updateDisplay();
    this.updateBackground();
  }

  updateTimes() {
    this.focusTime = this.getMinutes(this.focusInput, 25) * 60;
    this.shortBreak = this.getMinutes(this.shortBreakInput, 5) * 60;
    this.longBreak = this.getMinutes(this.longBreakInput, 15) * 60;
    this.saveSettings();
    this.reset();
  }

  getMinutes(input, fallback) {
    if (!input) return fallback;
    const value = parseInt(input.value, 10);
    if (!Number.isFinite(value))
        return fallback;
    return value;
  }

  loadSettings() {
    try {
        const saved = JSON.parse(
            localStorage.getItem('pomodoroSettings')
        );

        if (saved) {
            if (this.focusInput)
                this.focusInput.value = saved.focusTime ?? 25;
            if (this.shortBreakInput)
                this.shortBreakInput.value = saved.shortBreak ?? 5;
            if (this.longBreakInput)
                this.longBreakInput.value = saved.longBreak ?? 15;
            if (this.soundSelect)
                this.soundSelect.value = saved.sound ?? "kitchen";
            if (this.volumeControl)
                this.volumeControl.value = saved.volume ?? 0.5;
        }
    } catch (error) {
        console.warn(error);
    }

    this.focusTime = this.getMinutes(this.focusInput, 25) * 60;
    this.shortBreak = this.getMinutes(this.shortBreakInput, 5) * 60;
    this.longBreak = this.getMinutes(this.longBreakInput, 15) * 60;

    this.currentTime = this.focusTime;
  }

  saveSettings() {
    const settings = {
        focusTime: this.getMinutes(this.focusInput, 25),
        shortBreak: this.getMinutes(this.shortBreakInput, 5),
        longBreak: this.getMinutes(this.longBreakInput, 15),
        sound: this.soundSelect ? this.soundSelect.value : "kitchen",
        volume: this.volumeControl ? this.volumeControl.value : 0.5
    };

    localStorage.setItem(
        'pomodoroSettings',
        JSON.stringify(settings)
    );
  }

  start() {
    if (!this.isRunning) {
        this.isRunning = true;
        this.interval = setInterval(
            () => this.tick(),
            1000
        );
    }
  }

  pause() {
    this.isRunning = false;
    clearInterval(this.interval);
  }

  reset() {
    this.pause();

    if (this.currentSession === "focus") {
        this.currentTime = this.focusTime;
    } else if (this.currentSession === "shortBreak") {
        this.currentTime = this.shortBreak;
    } else {
        this.currentTime = this.longBreak;
    }
    this.updateDisplay();
  }

  tick() {
  if (this.currentTime > 0) {
      this.currentTime--;
      this.updateDisplay();
  }
  if (this.currentTime === 0) {
      this.completeSession();
  }
  }

  playNotification() {
    if (!this.soundSelect) return;
    const selectedSound = this.soundSelect.value;
    const sound = this.sounds[selectedSound];
    if (sound) {
        setTimeout(() => { sound.pause(); sound.currentTime = 0; }, 10000);
        sound.currentTime = 0;
        sound.volume = this.volumeControl.value;
        sound.play();
    }
  }

  completeSession() {
    this.pause();

    this.playNotification();

    if (this.currentSession === "focus") {

        this.sessionCount++;

        if (this.sessionCount % 4 === 0) {
            this.currentSession = "longBreak";
            this.currentTime = this.longBreak;
        } else {
            this.currentSession = "shortBreak";
            this.currentTime = this.shortBreak;
        }

    } else {
        this.currentSession = "focus";
        this.currentTime = this.focusTime;
    }

    this.updateDisplay();
  }

  updateVolume() {
    const volume = this.volumeControl.value;

    Object.values(this.sounds).forEach(sound => {
        sound.volume = volume;
    });

    this.saveSettings();
  }

  updateDisplay() {
    if (!this.timerDisplay) return;
    const minutes = Math.floor(this.currentTime / 60);
    const seconds = this.currentTime % 60;
    this.timerDisplay.textContent =`${minutes.toString().padStart(2,'0')}:${seconds.toString().padStart(2,'0')}`;
  }
}

const pomodoroTimer = new PomodoroTimer();

/* Music Player */
const menuBtn = document.querySelector(".menu-btn");
const container = document.querySelector(".music_player");
const progressBar = document.querySelector(".bar");
const progressDot = document.querySelector(".dot");
const currentTimeEl = document.querySelector(".current-time");
const DurationEl = document.querySelector(".duration");

if (menuBtn && container) {
  menuBtn.addEventListener("click", () => {
    container.classList.toggle("active");
  });
}

let playing = false;
let currentSong = 0;
let shuffleEnabled = false;
let repeatEnabled = false;
let favourites = [];
let audio = new Audio();

const songs = [
  {
    title:"Lea Fruehbeiss Podcast",
    artist:"Lea Fruehbeiss",
    img_src:"Media/city.jpg",
    src:"Media/Music Media/Lea_Fruehbeiss_Podcast.mp3",
  }
];

const playlistContainer = document.querySelector("#playlistA");
const inforWrapper = document.querySelector(".information_song");
const coverImage = document.querySelector(".cover_image");
const currentSongTitle = document.querySelector(".current_song_title");
const currentFavorite = document.querySelector("#current-favorite");
const playPauseBtn = document.querySelector("#playpause");
const nextBtn = document.querySelector("#next");
const prevBtn = document.querySelector("#prev");
const shuffleBtn = document.querySelector("#shuffle");
const repeatBtn = document.querySelector("#repeat");

function updatePlaylist() {
  if (!playlistContainer) return;
  playlistContainer.replaceChildren();

  songs.forEach((song, index) => {
    const tr = document.createElement("tr");
    tr.classList.add("song");
    const numberCell = document.createElement("td");
    numberCell.className = "no";
    numberCell.textContent = String(index + 1);
    const titleCell = document.createElement("td");
    titleCell.className = "title";
    titleCell.textContent = song.title;
    const lengthCell = document.createElement("td");
    lengthCell.className = "length";
    lengthCell.textContent = "--:--";
    const favoriteCell = document.createElement("td");
    const favoriteButton = document.createElement("button");
    favoriteButton.type = "button";
    favoriteButton.className = "playlist-favorite";
    favoriteButton.setAttribute("aria-label", "Toggle favorite");
    favoriteButton.textContent = favourites.includes(index) ? "\u2665" : "\u2661";
    favoriteCell.appendChild(favoriteButton);
    tr.append(numberCell, titleCell, lengthCell, favoriteCell);
    tr.addEventListener("click", (event) => {
      if (event.target.closest(".playlist-favorite")) {
        toggleFavorite(index);
      } else {
        loadSong(index);
        playSong();
      }
    });
    playlistContainer.appendChild(tr);
  });
}

function formatTime(time) {
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${minutes}:${seconds < 10 ? `0${seconds}` : seconds}`;
}

function loadSong(num) {
  currentSong = num;
  if (inforWrapper) {
    inforWrapper.replaceChildren();
    const title = document.createElement("h2");
    title.textContent = songs[num].title;
    const artist = document.createElement("h3");
    artist.textContent = songs[num].artist;
    inforWrapper.append(title, artist);
  }
  if (currentSongTitle) currentSongTitle.textContent = songs[num].title;
  if (coverImage) coverImage.style.backgroundImage = `url("${songs[num].img_src}")`;
  audio.src = songs[num].src;
  if (currentFavorite) {
    const favorite = favourites.includes(num);
    currentFavorite.textContent = favorite ? "\u2665" : "\u2661";
    currentFavorite.classList.toggle("active", favorite);
  }
  updatePlaylist();
}

function updatePlaybackButton() {
  if (!playPauseBtn) return;
  playPauseBtn.textContent = playing ? "\u275A\u275A" : "\u25B6";
  playPauseBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
}

function playSong() {
  audio.play().then(() => {
    playing = true;
    updatePlaybackButton();
  }).catch((error) => {
    playing = false;
    updatePlaybackButton();
    console.error("Music playback failed:", error);
  });
}

function toggleFavorite(index) {
  if (favourites.includes(index)) {
    favourites = favourites.filter((favorite) => favorite !== index);
  } else {
    favourites.push(index);
  }
  updatePlaylist();
  if (currentSong === index && currentFavorite) {
    const favorite = favourites.includes(index);
    currentFavorite.textContent = favorite ? "\u2665" : "\u2661";
    currentFavorite.classList.toggle("active", favorite);
  }
}

function playNextSong(direction) {
  const step = shuffleEnabled ? Math.ceil(Math.random() * (songs.length - 1)) : 1;
  currentSong = (currentSong + direction * step + songs.length) % songs.length;
  loadSong(currentSong);
  playSong();
}

if (playPauseBtn) {
  playPauseBtn.addEventListener("click", () => {
    if (playing) audio.pause();
    else playSong();
  });
}
if (nextBtn) nextBtn.addEventListener("click", () => playNextSong(1));
if (prevBtn) prevBtn.addEventListener("click", () => playNextSong(-1));
if (currentFavorite) {
  currentFavorite.addEventListener("click", () => toggleFavorite(currentSong));
}
if (shuffleBtn) {
  shuffleBtn.addEventListener("click", () => {
    shuffleEnabled = !shuffleEnabled;
    shuffleBtn.setAttribute("aria-pressed", String(shuffleEnabled));
    shuffleBtn.classList.toggle("active", shuffleEnabled);
  });
}
if (repeatBtn) {
  repeatBtn.addEventListener("click", () => {
    repeatEnabled = !repeatEnabled;
    audio.loop = repeatEnabled;
    repeatBtn.setAttribute("aria-pressed", String(repeatEnabled));
    repeatBtn.classList.toggle("active", repeatEnabled);
  });
}
audio.addEventListener("play", () => {
  playing = true;
  updatePlaybackButton();
});
audio.addEventListener("pause", () => {
  playing = false;
  updatePlaybackButton();
});
audio.addEventListener("loadedmetadata", () => {
  const durationCells = playlistContainer
    ? playlistContainer.querySelectorAll(".length")
    : [];
  const durationCell = durationCells[currentSong];
  if (durationCell && Number.isFinite(audio.duration)) {
    durationCell.textContent = formatTime(audio.duration);
  }
  progress();
});
audio.addEventListener("ended", () => {
  if (repeatEnabled) return;
  if (songs.length > 1) playNextSong(1);
  else {
    playing = false;
    updatePlaybackButton();
  }
});

function progress() {
  if (!progressBar || !progressDot || !currentTimeEl || !DurationEl) return;

  const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
  const currentTime = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
  currentTimeEl.textContent = formatTime(currentTime);
  DurationEl.textContent = formatTime(duration);
  const progressPercentage = duration > 0
    ? Math.min(100, Math.max(0, (currentTime / duration) * 100))
    : 0;
  progressDot.style.left = `${progressPercentage}%`;
}

function setProgress(event) {
  const duration = audio.duration;
  if (!progressBar || !Number.isFinite(duration) || duration <= 0) return;

  const bounds = progressBar.getBoundingClientRect();
  if (bounds.width <= 0) return;

  const progressRatio = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
  audio.currentTime = progressRatio * duration;
  progress();
}

if (progressBar) {
  progressBar.addEventListener("click", setProgress);
}

audio.addEventListener("timeupdate", progress);
updatePlaylist();
loadSong(0);

/* Google */
const googleForm = document.querySelector(".SearchBarGoogle");
const googleInput = document.querySelector(".googleSearch");

if (googleForm && googleInput) {
  googleForm.addEventListener("submit", function(event){
    event.preventDefault();
    const query = googleInput.value.trim();
    if(!query) return;
    const url = "https://www.google.com/search?q="+encodeURIComponent(query);
    window.open(
      url,"GoogleSeachWindow","popup=yes, width=1000, height=700, resizable=yes, scrollbars=yes"
    );
  });
}

/* Calendar */
(() => {
  const calendarWin = document.getElementById('Calendar');
  if (!calendarWin) return;

  const calendarDates = calendarWin.querySelector('.calendar_dates');
  const monthSelect = calendarWin.querySelector('#month_select');
  const yearSelect = calendarWin.querySelector('#year_select');
  const prevMonthBtn = calendarWin.querySelector('#prev_month');
  const nextMonthBtn = calendarWin.querySelector('#next_month');
  const selectedDateHeading = calendarWin.querySelector('#selected_date_heading');
  const eventForm = calendarWin.querySelector('#event_form');
  const eventTitleInput = calendarWin.querySelector('#event_title');
  const eventTimeInput = calendarWin.querySelector('#event_time');
  const eventLocationInput = calendarWin.querySelector('#event_location');
  const eventNotesInput = calendarWin.querySelector('#event_notes');
  const eventList = calendarWin.querySelector('#event_list');
  const eventsByDate = {};
  const currentDate = new Date();
  let currentMonth = currentDate.getMonth();
  let currentYear = currentDate.getFullYear();
  let selectedDateKey = formatDateKey(
    currentYear,
    currentMonth,
    currentDate.getDate()
  );
  const months = ['January', 'February', 'March', 'April', 'May', 'June','July', 'August', 'September', 'October', 'November', 'December'];

  function formatDateKey(year, month, day) {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  function populateDropdowns() {
    months.forEach((name, idx) => {
      const opt = document.createElement('option');
      opt.value = idx;
      opt.textContent = name;
      monthSelect.appendChild(opt);
    });
    for (let y = currentYear - 50; y <= currentYear + 50; y++) {
      const opt = document.createElement('option');
      opt.value = y;
      opt.textContent = y;
      yearSelect.appendChild(opt);
    }
  }

  function syncDropdowns(month, year) {
    monthSelect.value = String(month);
    yearSelect.value = String(year);
  }

  function renderCalendar(month, year) {
    calendarDates.innerHTML = '';
    syncDropdowns(month, year);
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    for (let i = 0; i < firstDay; i++) {
      const blank = document.createElement('div');
      blank.classList.add('blank_day');
      calendarDates.appendChild(blank);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      const day = document.createElement('div');
      const dateKey = formatDateKey(year, month, i);

      const dayNum = document.createElement('span');
      dayNum.classList.add('day_number');
      dayNum.textContent = i;
      day.appendChild(dayNum);
      if (
        i === today.getDate() &&
        year === today.getFullYear() &&
        month === today.getMonth()
      ) {
        day.classList.add('current_date');
      }
      if (dateKey === selectedDateKey) {
        day.classList.add('selected_date');
      }
      if (eventsByDate[dateKey]?.length) {
        const dot = document.createElement('span');
        dot.classList.add('event_dot');
        day.appendChild(dot);
      }
      day.addEventListener('click', () => {
        selectedDateKey = dateKey;
        renderCalendar(currentMonth, currentYear);
        renderEventPanel();
      });
      calendarDates.appendChild(day);
    }
  }

  function renderEventPanel() {
    const [y, m, d] = selectedDateKey.split('-').map(Number);
    selectedDateHeading.textContent = new Date(y, m - 1, d).toLocaleDateString(
      undefined,
      { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }
    );
    const dayEvents = (eventsByDate[selectedDateKey] || [])
      .slice()
      .sort((a, b) => (a.time || '').localeCompare(b.time || ''));

    eventList.innerHTML = '';
    if (!dayEvents.length) {
      const empty = document.createElement('li');
      empty.className = 'event_meta';
      empty.textContent = 'No events for this date yet.';
      eventList.appendChild(empty);
      return;
    }
    dayEvents.forEach((ev) => {
      const li = document.createElement('li');
      li.className = 'event_item';
      const info = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = ev.title;
      info.appendChild(title);
      const metaParts = [];
      if (ev.time) metaParts.push(ev.time);
      if (ev.location) metaParts.push(ev.location);
      if (metaParts.length) {
        const meta = document.createElement('div');
        meta.className = 'event_meta';
        meta.textContent = metaParts.join(' • ');
        info.appendChild(meta);
      }
      if (ev.notes) {
        const notes = document.createElement('div');
        notes.className = 'event_meta';
        notes.textContent = ev.notes;
        info.appendChild(notes);
      }
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'delete_event_btn';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', () => {
        eventsByDate[selectedDateKey] = (eventsByDate[selectedDateKey] || []).filter(
          (item) => item.id !== ev.id
        );
        if (!eventsByDate[selectedDateKey].length) delete eventsByDate[selectedDateKey];
        renderCalendar(currentMonth, currentYear);
        renderEventPanel();
      });
      li.append(info, delBtn);
      eventList.appendChild(li);
    });
  }

  eventForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = eventTitleInput.value.trim();
    if (!title) return;
    eventsByDate[selectedDateKey] ??= [];
    eventsByDate[selectedDateKey].push({
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      title,
      time: eventTimeInput.value,
      location: eventLocationInput.value.trim(),
      notes: eventNotesInput.value.trim()
    });
    eventForm.reset();
    renderCalendar(currentMonth, currentYear);
    renderEventPanel();
  });

  monthSelect.addEventListener('change', () => {
    currentMonth = Number(monthSelect.value);
    renderCalendar(currentMonth, currentYear);
  });
  
  yearSelect.addEventListener('change', () => {
    currentYear = Number(yearSelect.value);
    renderCalendar(currentMonth, currentYear);
  });

  prevMonthBtn.addEventListener('click', () => {
    currentMonth--;
    if (currentMonth < 0) {
      currentMonth = 11;
      currentYear--;
    }
    renderCalendar(currentMonth, currentYear);
  });

  nextMonthBtn.addEventListener('click', () => {
    currentMonth++;
    if (currentMonth > 11) {
      currentMonth = 0;
      currentYear++;
    }
    renderCalendar(currentMonth, currentYear);
  });

  populateDropdowns();
  renderCalendar(currentMonth, currentYear);
  renderEventPanel();
})();
