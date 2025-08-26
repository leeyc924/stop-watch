const timerState = {
  fastestTime: 0,
  isPause: false,
  isRunning: false,
  lapTimer: 0,
  lapTimes: [],
  runnerTimer: null,
  slowestTime: 0,
  timer: 0,
};

function formatTime(time) {
  const seconds = (time / 1000).toFixed(0).padStart(2, '0');
  const milliseconds = (time % 1000).toFixed(0).padStart(3, '0');
  return `${seconds}:${milliseconds}`;
}

function checkSlowestAndFastest() {
  let slowest = Number.MAX_SAFE_INTEGER;
  let fastest = Number.MAX_SAFE_INTEGER;
  for (let i = 0; i < timerState.lapTimes.length; i++) {
    const lapTime = timerState.lapTimes[i];
    timerState.slowestTime = Math.min(slowest, lapTime);
    slowest = Math.min(slowest, lapTime);

    if (i > 0) {
      const fast = Math.abs(timerState.lapTimes[i - 1] - lapTime);
      if (fastest > fast) {
        timerState.fastestTime = lapTime;
        fastest = fast;
      }
    }
  }
}

function runTimer(timestamp) {
  if (!timerState.runnerTimer) {
    timerState.runnerTimer = timestamp;
  }

  if (timerState.isPause) {
    return;
  }
  timerState.timer = timestamp - timerState.runnerTimer + 1;
  renderTime(timerState.timer);
  requestAnimationFrame(runTimer);
}

function start() {
  if (timerState.isPause || timerState.isRunning) {
    return;
  }
  timerState.isRunning = true;
  timerState.isPause = false;
  requestAnimationFrame(runTimer);
}

function stop() {
  timerState.isPause = true;
  timerState.isRunning = false;
}

function restart() {
  if (!timerState.isPause || timerState.isRunning) {
    return;
  }
  timerState.isPause = false;
  timerState.isRunning = true;
  requestAnimationFrame(runTimer);
}

function lap() {
  if (timerState.isPause || !timerState.isRunning) {
    return;
  }
  timerState.lapTimes.push(timerState.timer - timerState.lapTimer);
  timerState.lapTimer = timerState.timer;
  checkSlowestAndFastest();
  renderLapTime(
    timerState.lapTimes,
    timerState.slowestTime,
    timerState.fastestTime,
  );
}

function clear() {
  if (timerState.isRunning) {
    return;
  }
  timerState.isPause = false;
  timerState.isRunning = false;
  timerState.timer = 0;
  timerState.lapTimer = 0;
  timerState.lapTimes = [];
  renderTime(0);
  renderLapTime(
    timerState.lapTimes,
    timerState.slowestTime,
    timerState.fastestTime,
  );
}

function renderTime(timer) {
  const string = formatTime(timer);
  const time = document.getElementById('time');
  time.textContent = string;
}

function renderLapTime(lapTimes, slowestTime, fastestTime) {
  const ul = document.getElementById('lap-list');
  ul.innerHTML = '';
  for (let i = 0; i < lapTimes.length; i++) {
    const lapTime = lapTimes[i];
    const time = formatTime(lapTime);
    const li = document.createElement('li');
    li.className = 'stop-watch__lap-item';
    if (lapTime === slowestTime) {
      li.classList.add('stop-watch__lap-item--is-slow');
    }
    if (lapTime === fastestTime) {
      li.classList.add('stop-watch__lap-item--is-fast');
    }
    li.innerHTML = `lap ${i}: <b>${time}<b/>`;
    ul.appendChild(li);
  }
}

function initScript() {
  document.addEventListener('DOMContentLoaded', () => {
    const startButton = document.getElementById('start-button');
    const restartButton = document.getElementById('restart-button');
    const stopButton = document.getElementById('stop-button');
    const lapButton = document.getElementById('lap-button');
    const clearButton = document.getElementById('clear-button');

    startButton.addEventListener('click', start);
    restartButton.addEventListener('click', restart);
    stopButton.addEventListener('click', stop);
    lapButton.addEventListener('click', lap);
    clearButton.addEventListener('click', clear);
  });
}

initScript();
