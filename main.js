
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
    li.innerHTML = inputBox.value;
    listContainter.appendChild(li);
    let span = document.createElement("span");
    span.innerHTML = "\u00d7";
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
  const response = await fetch(apiUrl + city + `&appid=${apiKey}`);

  if(response.status == 404){
    document.querySelector(".error").style.display = "flex";
    document.querySelector(".weather_display").style.display = "none";
  }else{
    var data = await response.json();

    document.querySelector(".city").innerHTML = data.name;
    document.querySelector(".temperature").innerHTML = Math.round(data.main.temp) + "°C";
    document.querySelector(".humidity_text").innerHTML = data.main.humidity + "%";
    document.querySelector(".wind_text").innerHTML = data.wind.speed + " km/h";

    if(data.weather[0].main == "Clouds"){
      weatherIcon.src = "cloudy.png";
    } else if(data.weather[0].main == "Clear"){
      weatherIcon.src = "clear.png";
    } else if(data.weather[0].main == "Rain"){
      weatherIcon.src = "rain.png";
    } else if(data.weather[0].main == "Drizzle"){
      weatherIcon.src = "rain.png";
    } else if(data.weather[0].main == "Mist"){
      weatherIcon.src = "misty.png";
    } else if(data.weather[0].main == "Snow"){
      weatherIcon.src = "snow.png"
    } else{
      weatherIcon = data.weather[0].main
    }

    document.querySelector(".weather_display").style.display = "flex";
    document.querySelector(".error").style.display = "none";
  }

  if (inputLocation) inputLocation.value = "";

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
    let pressedKey = event.key;

    const Buttonies = document.querySelector(`[data-key="${pressedKey}"]`)

    if (Buttonies) {
        event.preventDefault();
        Buttonies.click();
    }
})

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
        kitchen: new Audio('kitchen.mp3'),
        bell: new Audio('bell.mp3'),
        bird: new Audio('bird.mp3'),
        digital: new Audio('digital.mp3'),
        wood: new Audio('wood.mp3')
    };
    this.initElements();
    this.loadSettings();
    this.bindEvents();
    this.updateDisplay();
  }

  initElements() {
    this.timerDisplay = document.getElementById('timer');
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
        this.settingsIcon.addEventListener(
            'click',
            () => openWindow(this.settingsWindow)
        );
    if (this.settingsClose)
        this.settingsClose.addEventListener(
            'click',
            () => this.saveSettings()
        );
  }

  setFocus() {
    this.pause();
    this.currentSession = "focus";
    this.currentTime = this.focusTime;
    this.updateDisplay();
  }

  setShortBreak() {
    this.pause();
    this.currentSession = "shortBreak";
    this.currentTime = this.shortBreak;
    this.updateDisplay();
  }

  setLongBreak() {
    this.pause();
    this.currentSession = "longBreak";
    this.currentTime = this.longBreak;
    this.updateDisplay();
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
let progress = document.getElementById("progress");
let song = document.getElementById("song");
let ctrlIcon = document.getElementById("ctrlicon");

song.onloadedmetadata = function(){
  progress.max = song.ondurationchange;
  progress.value = song.currentTime;
}

function playPause(){
  if(crtrlIcon.src = "pause.png"){
    song.pause();
    ctrlIcon.src = "play.png";
  }else{
    song.play();
    ctrlIcon.src = "pause.png";
  }
}

if(song.play()){
  setInterval(()=>{
    progress.value = song.currentTime;
  },500);
}

progress.onchange = function(){
  song.play();
  song.currentTime = progress.value;
  ctrlIcon.src = "pause.png"
}
