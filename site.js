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
        const options = {timeZone: 'America/Edmonton'};
        const day = date.toLocaleDateString('en-US', {
            ...options, month: 'short', day: 'numeric', year: 'numeric'
        }).replace(/^([A-Za-z]{3}) /, '$1. ');
        const time = date.toLocaleTimeString('en-US', {
            ...options, hour: 'numeric', minute: '2-digit', hour12: true
        }).replace('AM', 'a.m.').replace('PM', 'p.m.');
        message.textContent = (stale ? 'Outdated reading · ' : '') + `Last Updated: ${day}, ${time}`;
        list.replaceChildren();
        for (const [icon, label, value, unit] of [
            ['thermometer-half', 'Temperature', data.temperature, '°C'],
            ['moisture', 'Relative Humidity', data.relhumidity, '%'],
            ['cloud-fog2', 'Dew Point', data.dewpoint, '°C'],
            ['cloud', 'Cloud Temperature', data.cloudtemp, '°C'],
            ['cloud-moon', 'Cloud Delta', data.clouddelta, '°C']
        ]) {
            const term = document.createElement('dt');
            const symbol = document.createElement('i');
            symbol.className = 'bi bi-' + icon;
            symbol.setAttribute('aria-hidden', 'true');
            term.append(symbol, label + ':');
            const detail = document.createElement('dd');
            detail.textContent = value + ' ' + unit;
            if (icon === 'cloud-moon' && data.sky) {
                const sky = document.createElement('span');
                sky.textContent = 'Sky is currently ' + data.sky;
                detail.append(sky);
            }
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
