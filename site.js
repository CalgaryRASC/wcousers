const menu = document.querySelector('details');
document.addEventListener('click', event => {
    if (!menu.contains(event.target)) menu.open = false;
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        menu.querySelector('summary').focus();
    }
});

const carousel = document.querySelector('.carousel');
if (carousel) {
    const indicators = carousel.querySelectorAll('.indicators button');
    const pause = carousel.querySelector('#pause');
    const credits = ['Mark Simpson', 'David Brown', 'Mark Simpson', 'David Brown', 'Mark Simpson'];
    let slide = 0;
    let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let timer;

    function schedule() {
        clearTimeout(timer);
        pause.textContent = paused ? 'Play' : 'Pause';
        if (!paused && !document.hidden && !carousel.matches(':hover')) {
            timer = setTimeout(() => show(slide + 1), 5000);
        }
    }

    function show(index) {
        indicators[slide].removeAttribute('aria-current');
        slide = (index + indicators.length) % indicators.length;
        indicators[slide].setAttribute('aria-current', 'true');
        carousel.querySelector('#photo').src = './carousel' + slide + '.jpg';
        carousel.querySelector('#credit').textContent = credits[slide];
        schedule();
    }

    indicators.forEach((button, index) => button.onclick = () => show(index));
    carousel.querySelector('#previous').onclick = () => show(slide - 1);
    carousel.querySelector('#next').onclick = () => show(slide + 1);
    pause.onclick = () => {
        paused = !paused;
        schedule();
    };
    carousel.onmouseenter = schedule;
    carousel.onmouseleave = schedule;
    document.addEventListener('visibilitychange', schedule);
    schedule();
}

const message = document.querySelector('#status');
const weatherURL = 'https://wco-weather-weather-ibmgzerpwcpa.s3.us-east-1.amazonaws.com/weather.json';
async function refresh() {
    const list = document.querySelector('#readings');
    try {
        const response = await fetch(weatherURL, {credentials: 'omit', cache: 'no-store'});
        if (!response.ok) throw Error();
        const data = await response.json();
        const date = new Date(data.timestamp);
        if (!Number.isFinite(date.getTime())) throw Error();
        const stale = Date.now() - date.getTime() > 12 * 60000;
        message.classList.toggle('warning', stale);
        message.textContent = (stale ? 'Outdated reading · ' : 'Observed ') +
            date.toLocaleString('en-CA', {timeZone:'America/Edmonton', timeZoneName:'short'});
        list.replaceChildren();
        for (const [label,value] of [
            ['Sky', data.sky], ['Temperature', data.temperature + ' °C'],
            ['Relative humidity', data.relhumidity + '%'], ['Dew point', data.dewpoint + ' °C'],
            ['Cloud temperature', data.cloudtemp + ' °C'], ['Cloud delta', data.clouddelta + ' °C']
        ]) {
            const term = document.createElement('dt');
            const detail = document.createElement('dd');
            term.textContent = label;
            detail.textContent = value;
            list.append(term, detail);
        }
    } catch {
        list.replaceChildren();
        message.className = 'warning';
        message.textContent = 'Weather unavailable. Retrying in one minute.';
    } finally {
        setTimeout(refresh, 60000);
    }
}
if (message) refresh();
