// Инициализация карты
const map = L.map('map', {
    zoomControl: false,
    minZoom: 2,
    maxZoom: 7,
    maxBoundsViscosity: 1.0,
    bounceAtZoomLimits: false
}).setView([20, 0], 2);

// Ограничиваем границы мира
const southWest = L.latLng(-85, -180);
const northEast = L.latLng(85, 180);
map.setMaxBounds(L.latLngBounds(southWest, northEast));

// Кнопки зума
L.control.zoom({ position: 'topleft' }).addTo(map);

// Переменные состояния
let currentGeoJsonLayer = null;
let currentEraData = {};

// Файлы с историческими данными по эпохам
const eraDataFiles = {
    'ivan': 'data_ivan.json',
    'renaissance': 'data_renaissance.json',
    'enlightenment': 'data_enlightenment.json',
    'napoleonic': 'data_napoleonic.json',
    'industrial': 'data_industrial.json'
};

// Словарь перевода названий стран
const countryTranslations = {
    "Tsardom of Muscovy": "Московское царство",
    "Tsardom of Moscowy": "Московское царство",
    "Russian Empire": "Российская империя",
    "Polish-Lithuanian Commonwealth": "Речь Посполитая",
    "Poland-Lithuania": "Польша-Литва",
    "Ottoman Empire": "Османская империя",
    "Holy Roman Empire": "Священная Римская империя",
    "Kingdom of France": "Королевство Франция",
    "France": "Франция",
    "Kingdom of England": "Королевство Англия",
    "England and Ireland": "Англия и Ирландия",
    "England": "Англия",
    "Scotland": "Шотландия",
    "Spain": "Испания",
    "Portugal": "Португалия",
    "Sweden": "Швеция",
    "Denmark-Norway": "Дания-Норвегия",
    "Habsburg Netherlands": "Габсбургские Нидерланды",
    "Dutch Republic": "Голландская республика",
    "Netherlands": "Нидерланды",
    "Swiss Confederation": "Швейцарская конфедерация",
    "Britany": "Бретань",
    "Brittany": "Бретань",
    "Savoy": "Савойя",
    "Milan": "Милан",
    "Venice": "Венеция",
    "Genoa": "Генуя",
    "Florence": "Флоренция",
    "Papal States": "Папская область",
    "Naples": "Неаполь",
    "Sicily": "Сицилия",
    "Sardinia": "Сардиния",
    "Prussia": "Пруссия",
    "German Empire": "Германская империя",
    "Austrian Empire": "Австрийская империя",
    "Austria-Hungary": "Австро-Венгрия",
    "Kingdom of Italy": "Королевство Италия",
    "United Kingdom": "Соединённое королевство",
    "British Empire": "Британская империя",
    "United States": "Соединённые Штаты Америки",
    "United States of America": "Соединённые Штаты Америки",
    "Crimean Khanate": "Крымское ханство",
    "Nogai Horde": "Ногайская Орда",
    "Quazaq Khanate": "Казахское ханство",
    "Kazakh Khanate": "Казахское ханство",
    "Khiva Khanate": "Хивинское ханство",
    "Bukhara Khanate": "Бухарское ханство",
    "Safavid Empire": "Сефевидская империя",
    "Mughal Empire": "Империя Моголов",
    "Rajputana": "Раджпутана",
    "Tibet": "Тибет",
    "Ming Chinese Empire": "Империя Мин",
    "Qing Empire (China)": "Империя Цин",
    "Qing Chinese Empire": "Империя Цин",
    "Qing Empire": "Империя Цин",
    "Japan (Warring States)": "Япония (Сэнгоку)",
    "Empire of Japan": "Японская империя",
    "Japan": "Япония",
    "Korea (Joseon)": "Корея (Чосон)",
    "Ayutthaya": "Аютия",
    "Ayutthaya Kingdom": "Королевство Аютия",
    "Ethiopian Empire": "Эфиопская империя",
    "Songhai Empire": "Империя Сонгай",
    "Songhai": "Сонгай",
    "Mali Empire": "Империя Мали",
    "Kingdom of Kongo": "Королевство Конго",
    "Benin Empire": "Бенин",
    "Inca Empire": "Империя Инков",
    "Portuguese Brazil": "Португальская Бразилия",
    "Viceroyalty of New Spain": "Вице-королевство Новая Испания",
    "Viceroyalty of Peru": "Вице-королевство Перу",
    "Viceroyalty of New Granada": "Вице-королевство Новая Гранада",
    "Viceroyalty of Brazil": "Вице-королевство Бразилия",
    "Viceroyalty of the Río de la Plata": "Вице-королевство Рио-де-ла-Плата",
    "Kingdom of Greece": "Королевство Греция",
    "Serbia": "Сербия",
    "Romania": "Румыния",
    "Principality of Bulgaria": "Княжество Болгария",
    "Principality of Montenegro": "Княжество Черногория",
    "Belgium": "Бельгия",
    "Switzerland": "Швейцария",
    "Mexico": "Мексика",
    "Brazil": "Бразилия",
    "Argentina": "Аргентина",
    "Chile": "Чили",
    "Peru": "Перу",
    "Bolivia": "Боливия",
    "Paraguay": "Парагвай",
    "Uruguay": "Уругвай",
    "Gran Colombia / Colombia": "Колумбия",
    "Haiti": "Гаити",
    "Zulu Kingdom": "Королевство Зулу",
    "Qajar Persia": "Персия (Каджары)",
    "Qajar Empire (Persia)": "Персия (Каджары)",
    "Persia": "Персия",
    "Durrani Empire": "Империя Дуррани",
    "Sikh Empire": "Сикхская империя",
    "Burma (Konbaung)": "Бирма (Конбаун)",
    "Vietnam (Tay Son)": "Вьетнам (Тэйшон)",
    "Sultanate of Morocco": "Султанат Марокко",
    "Sultanate of Oman": "Султанат Оман",
    "Maya city-states": "Города-государства майя",
    "Massachusetts": "Массачусетс",
    "Virginia": "Виргиния",
    "Pennsylvania": "Пенсильвания",
    "New France": "Новая Франция",
    "Quebec": "Квебек",
    "Maratha Empire": "Империя Маратхов",
    "Maratha Confederacy": "Маратхская конфедерация",
    "Dutch East Indies": "Голландская Ост-Индия",
    "Rupert's Land": "Земля Руперта",
    "Louisiana": "Луизиана",
    "Savanna hunter-gatherers": "Охотники-собиратели саванны",
    "Pampas cultures": "Пампасные культуры",
    "Dutch Brazil": "Голландская Бразилия",
    "Canada": "Канада",
    "Dominion of Canada": "Доминион Канада",
    "Unknown": "Неизвестная территория",
    "Неизвестная страна": "Неизвестная территория"
};

// Кэш переводов
const translationCache = {};

// Асинхронный перевод через Google Translate
async function autoTranslate(text) {
    if (!text) return "";
    if (translationCache[text]) return translationCache[text];

    try {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ru&dt=t&q=${encodeURIComponent(text)}`;
        const res = await fetch(url);
        const data = await res.json();
        const translated = data[0][0][0];
        translationCache[text] = translated;
        return translated;
    } catch (e) {
        return text;
    }
}

// Перевод названия страны
async function translateCountry(name) {
    if (!name) return "";
    if (countryTranslations[name]) {
        return `${name} / ${countryTranslations[name]}`;
    }
    const found = Object.keys(countryTranslations).find(
        k => k.toLowerCase() === name.toLowerCase().trim()
    );
    if (found) {
        return `${name} / ${countryTranslations[found]}`;
    }

    const translated = await autoTranslate(name);
    return translated !== name ? `${name} / ${translated}` : name;
}

// Проверка "неизвестная территория"
function isUnknown(name) {
    if (!name) return true;
    const lower = name.toLowerCase().trim();
    return lower === "unknown" || lower === "неизвестная страна" || lower.includes("unknown");
}

// Генерация цвета
function getColor(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const h = Math.abs(hash) % 360;
    return `hsl(${h}, 65%, 70%)`;
}

// Нормализация названия
function normalizeName(str) {
    return str.replace(/['"`]/g, '').toLowerCase().trim();
}

// Проверка: есть ли страна в базе
function hasCountryData(countryName) {
    const search = normalizeName(countryName);
    return Object.keys(currentEraData).some(key => {
        const dbKey = normalizeName(key);
        return dbKey === search || dbKey.slice(0, 5) === search.slice(0, 5);
    });
}

// Показать/скрыть оверлей загрузки
function showLoading(text = "Загрузка карты...") {
    const loader = document.getElementById('loading-overlay');
    if (loader) {
        loader.querySelector('.loading-text').innerText = text;
        loader.style.display = "flex";
    }
}

function hideLoading() {
    const loader = document.getElementById('loading-overlay');
    if (loader) {
        loader.style.display = "none";
    }
}

// Загрузка эпохи
function loadEra(eraName) {
    // Показываем индикатор загрузки
    showLoading("Загрузка карты...");

    if (currentGeoJsonLayer) {
        map.removeLayer(currentGeoJsonLayer);
    }

    const dataFile = eraDataFiles[eraName];
    const geoFiles = {
        'ivan': 'dataivan.geojson/world_1530.geojson',
        'renaissance': 'datarenaissance.geojson/world_1650.geojson',
        'enlightenment': 'dataenlightenment.geojson/world_1783.geojson',
        'napoleonic': 'datanapoleonic.geojson/world_1800.geojson',
        'industrial': 'dataindustrial.geojson/world_1900.geojson'
    };

    fetch(dataFile)
        .then(res => res.ok ? res.json() : {})
        .then(data => {
            currentEraData = data;
        })
        .catch(() => { currentEraData = {}; })
        .finally(() => {
            fetch(geoFiles[eraName])
                .then(response => {
                    if (!response.ok) throw new Error('Ошибка загрузки карты');
                    return response.json();
                })
                .then(data => {
                    let featureIndex = 0;

                    currentGeoJsonLayer = L.geoJSON(data, {
                        style: function (feature) {
                            const countryName = feature.properties.SUBJECTO || feature.properties.NAME || feature.properties.name || "Unknown";

                            if (isUnknown(countryName) || !hasCountryData(countryName)) {
                                return {
                                    color: "#888888",
                                    weight: 1,
                                    fillColor: "#888888",
                                    fillOpacity: 0.5
                                };
                            }

                            return {
                                color: "#555555",
                                weight: 1,
                                fillColor: getColor(countryName),
                                fillOpacity: 0.7
                            };
                        },
                        onEachFeature: function (feature, layer) {
                            let countryName = feature.properties.NAME || feature.properties.name || feature.properties.SUBJECTO || "Unknown";

                            if (isUnknown(countryName) || !hasCountryData(countryName)) {
                                layer.options.interactive = false;
                                return;
                            }

                            featureIndex++;
                            layer.options.className = "country-piece-" + featureIndex;

                            translateCountry(countryName).then(displayName => {
                                const tooltip = L.tooltip({
                                    permanent: true,
                                    direction: "center",
                                    className: "country-label",
                                    opacity: 1
                                }).setContent(displayName);

                                const checkLabel = () => {
                                    const bounds = layer.getBounds();
                                    const width = bounds.getNorthEast().distanceTo(bounds.getNorthWest());
                                    const height = bounds.getNorthEast().distanceTo(bounds.getSouthEast());
                                    const currentZoom = map.getZoom();
                                    const minSize = currentZoom >= 4 ? 100000 : 1000000;

                                    if (width > minSize && height > minSize) {
                                        if (!layer.getTooltip()) layer.bindTooltip(tooltip).openTooltip();
                                    } else {
                                        if (layer.getTooltip()) layer.unbindTooltip();
                                    }
                                };

                                checkLabel();
                                map.on('zoomend', checkLabel);
                            });

                            layer.on('mouseover', function (e) {
                                const el = e.target.getElement();
                                if (el) {
                                    el.style.stroke = "#f1c40f";
                                    el.style.strokeWidth = "3";
                                    el.style.fillOpacity = "0.9";
                                }
                            });

                            layer.on('mouseout', function (e) {
                                const el = e.target.getElement();
                                if (el) {
                                    el.style.stroke = "#555555";
                                    el.style.strokeWidth = "1";
                                    el.style.fillOpacity = "0.7";
                                }
                            });

                            layer.on('click', function (e) {
                                L.DomEvent.stopPropagation(e);
                                showCountryInfo(countryName, feature.properties);
                            });
                        }
                    }).addTo(map);

                    if (currentGeoJsonLayer.getBounds().isValid()) {
                        map.fitBounds(currentGeoJsonLayer.getBounds(), { padding: [20, 20] });
                    }

                    // Скрываем индикатор загрузки
                    hideLoading();
                })
                .catch(error => {
                    console.error('Ошибка:', error);
                    hideLoading();
                    alert('Не удалось загрузить карту. Проверь консоль (F12).');
                });
        });
}

// Перевод имён правителей
async function translateRulers(text) {
    if (!text) return "Нет данных";

    const rulerTranslations = {
        "Alexander": "Александр", "Nicholas": "Николай", "Peter": "Пётр", "Paul": "Павел",
        "Catherine": "Екатерина", "Elizabeth": "Елизавета", "Ivan": "Иван", "Michael": "Михаил",
        "Alexei": "Алексей", "Fyodor": "Фёдор", "Boris": "Борис", "Vasily": "Василий",
        "Louis": "Людовик", "Charles": "Карл", "Francis": "Франциск", "Henry": "Генрих",
        "George": "Георг", "William": "Вильгельм", "Victoria": "Виктория", "Edward": "Эдуард",
        "Philip": "Филипп", "Ferdinand": "Фердинанд", "Joseph": "Иосиф", "Leopold": "Леопольд",
        "Maria": "Мария", "Frederick": "Фридрих", "Wilhelm": "Вильгельм", "Otto": "Отто",
        "Suleiman": "Сулейман", "Mehmed": "Мехмед", "Ahmed": "Ахмед", "Murad": "Мурад",
        "Selim": "Селим", "Mahmud": "Махмуд", "Abdul": "Абдул", "Napoleon": "Наполеон",
        "Maximilian": "Максимилиан", "Franz": "Франц", "Gustav": "Густав", "Christian": "Кристиан",
        "Frederik": "Фредерик", "Jan": "Ян", "Sigismund": "Сигизмунд", "Stefan": "Стефан",
        "Dmitry": "Дмитрий", "Andrei": "Андрей"
    };

    let result = text;
    Object.keys(rulerTranslations).forEach(eng => {
        const regex = new RegExp(eng, 'g');
        result = result.replace(regex, rulerTranslations[eng]);
    });

    if (/[A-Za-z]/.test(result)) {
        const translated = await autoTranslate(result);
        if (translated && translated !== result) {
            result = translated;
        }
    }

    return result;
}

// Показ информации о стране с индикатором загрузки
function showCountryInfo(name, properties) {
    const infoEl = document.getElementById('country-info');
    const titleEl = document.getElementById('country-title');

    titleEl.innerText = "Загрузка...";
    infoEl.innerHTML = `<p style="color: #7f8c8d; font-style: italic;">Загрузка исторической информации...</p>`;
    document.getElementById('info-modal').classList.remove('hidden');

    Promise.all([
        translateCountry(name),
        (async () => {
            const searchName = normalizeName(name);
            let foundKey = Object.keys(currentEraData).find(key => normalizeName(key) === searchName);
            if (!foundKey) {
                foundKey = Object.keys(currentEraData).find(key => {
                    const dbKey = normalizeName(key);
                    return dbKey.slice(0, 5) === searchName.slice(0, 5);
                });
            }
            const data = foundKey ? currentEraData[foundKey] : null;
            if (data) {
                const rulers = await translateRulers(data.rulers);
                return { data, rulers };
            }
            return { data: null, rulers: null };
        })()
    ]).then(([translatedName, { data, rulers }]) => {
        titleEl.innerText = translatedName;

        if (data) {
            let html = `<p><strong>Правители:</strong><br>${rulers}</p>`;

            if (data.events && data.events.length > 0) {
                html += `<p><strong>Ключевые события:</strong></p><ul>`;
                data.events.forEach(ev => {
                    html += `<li><strong>${ev.year}</strong> — ${ev.event} <span style="color: #7f8c8d;">${ev.result}</span></li>`;
                });
                html += `</ul>`;
            }

            html += `<p><strong>Войны:</strong></p>`;
            if (data.wars && data.wars.length > 0) {
                html += `<ul>`;
                data.wars.forEach(war => {
                    html += `
                    <li>
                        <strong>${war.name}</strong> (${war.years})<br>
                        <em>Участники:</em> ${war.coalition}<br>
                        <em>Итоги:</em><br>${war.result.replace(/\n/g, '<br>')}
                    </li>`;
                });
                html += `</ul>`;
            } else {
                html += `<p>Нет данных о войнах.</p>`;
            }

            html += `<p><strong>Расширение границ:</strong><br>${data.expansion}</p>`;
            infoEl.innerHTML = html;
        } else {
            infoEl.innerHTML = `<p>Информация отсутствует.</p>`;
        }
    });
}

// Кнопка-стрелка
document.addEventListener("DOMContentLoaded", () => {
    const toggleBtn = document.getElementById('toggle-controls');
    const controls = document.getElementById('controls');

    toggleBtn.addEventListener('click', () => {
        const isHidden = controls.classList.toggle('hidden-panel');
        toggleBtn.innerText = isHidden ? "▲" : "▼";
    });

    if (window.innerWidth <= 768) {
        controls.classList.add('hidden-panel');
        toggleBtn.innerText = "▲";
    }
});

// Кнопки эпох
document.querySelectorAll('.era-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.era-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        loadEra(e.target.dataset.era);

        if (window.innerWidth <= 768) {
            document.getElementById('controls').classList.add('hidden-panel');
            document.getElementById('toggle-controls').innerText = "▲";
        }
    });
});

// Закрытие окна
document.querySelector('.close-btn').addEventListener('click', () => {
    document.getElementById('info-modal').classList.add('hidden');
});
window.addEventListener('click', (e) => {
    if (e.target === document.getElementById('info-modal')) {
        document.getElementById('info-modal').classList.add('hidden');
    }
});

// Запуск
loadEra('ivan');