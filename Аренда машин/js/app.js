// Глобальные переменные
let currentUser = null;
const cars = [
    new StandardCar("Mercedes-Benz S-Class", "А001МР77", 15, 80, 9, 65, "https://avatars.mds.yandex.net/get-autoru-vos/2146211/d599e8ada137015997a44078777b3874/1200x900"),
    new StandardCar("BMW 7 Series", "В007МР77", 14, 78, 8, 70, "https://avatars.mds.yandex.net/get-autoru-vos/1964188/bb15d87ce4dcd5e9e1c210fed56fcd5a/1200x900"),
    new ElectricCar("Tesla Model S", "Т007С77", 18, 100, 18, 85, "https://adsboard-static.spectrumdata.tech/images/8e/8e9e3bec-f49c-4c24-a210-907a4d82ba45.jpg"),
    new ElectricCar("Porsche Taycan", "П911Т77", 20, 95, 20, 90, "https://images.finder.porsche.com/9b872a25-ad10-4ca4-af11-a03ce7cf295a/960"),
    new StandardCar("Audi A8", "А008УД77", 13, 75, 8, 60, "https://carwise.ru/img/car/11828/thumb/206756a953b2e02.jpg"),
    new StandardCar("Lexus LS", "Л007С77", 12, 70, 7, 55, "https://avatars.mds.yandex.net/get-autoru-vos/2198623/294bbfa185030c7620ab55ce64186c56/1200x900")
];

// Функции интерфейса
function createUser() {
    const name = document.getElementById('userName').value;
    const balance = parseInt(document.getElementById('initialBalance').value);

    if (!name) {
        showError("Пожалуйста, введите имя пользователя");
        return;
    }

    currentUser = new User(1, name, balance);
    updateUI();
    document.getElementById('userPanel').style.display = 'block';
    showSuccess(`👤 Пользователь ${name} создан!\n💰 Начальный баланс: ${balance}₽`);
}

function rentCar() {
    if (!currentUser) {
        showError("Сначала создайте пользователя");
        return;
    }

    const carIndex = document.getElementById('carSelect').value;
    const duration = parseInt(document.getElementById('duration').value);
    const distance = parseInt(document.getElementById('distance').value);

    if (carIndex === "" || !duration || !distance) {
        showError("Пожалуйста, заполните все поля для аренды");
        return;
    }

    try {
        const car = cars[carIndex];
        const result = currentUser.rentCar(car, duration, distance);
        showSuccess(result);
        updateUI();
    } catch (error) {
        showError(error.message);
    }
}

function endRental() {
    if (!currentUser) {
        showError("Сначала создайте пользователя");
        return;
    }

    try {
        const result = currentUser.endRental();
        showSuccess(result);
        updateUI();
    } catch (error) {
        showError(error.message);
    }
}

function addBalance(amount) {
    if (!currentUser) {
        showError("Сначала создайте пользователя");
        return;
    }

    const result = currentUser.topUpBalance(amount);
    showSuccess(result);
    updateUI();
}

function updateUI() {
    updateCarsList();
    updateCarSelect();
    updateUserInfo();
}

function updateCarsList() {
    const carsList = document.getElementById('carsList');
    carsList.innerHTML = '';

    cars.forEach((car, index) => {
        const isElectric = car instanceof ElectricCar;
        const percentage = isElectric ? car.getChargePercentage() : car.getFuelPercentage();

        const carCard = document.createElement('div');
        carCard.className = 'car-card';
        carCard.innerHTML = `
            <div class="car-image" style="background-image: url('${car.image}')"></div>
            <div class="car-info">
                <div class="car-header">
                    <div class="car-model">${car.model}</div>
                    <div class="car-price">${car.price_per_minute}₽/мин</div>
                </div>
                <div class="car-details">
                    <div class="car-detail">${isElectric ? '⚡' : '⛽'} ${Math.round(percentage)}%</div>
                    <div class="car-detail">🔢 ${car.registration_number}</div>
                    <div class="car-detail">${isElectric ? '⚡ Электромобиль' : '⛽ Бензиновый'}</div>
                    <div class="car-detail">${car.status === 'available' ? '✅ Доступен' : '🚫 Арендован'}</div>
                </div>
                <button class="rent-button" onclick="selectCar(${index})" ${car.status !== 'available' ? 'disabled' : ''}>
                    ${car.status === 'available' ? 'Арендовать' : 'Недоступен'}
                </button>
            </div>
        `;
        carsList.appendChild(carCard);
    });
}

function selectCar(index) {
    document.getElementById('carSelect').value = index;
    document.getElementById('rent').scrollIntoView({ behavior: 'smooth' });
}

function updateCarSelect() {
    const carSelect = document.getElementById('carSelect');
    carSelect.innerHTML = '<option value="">Выберите автомобиль</option>';

    cars.forEach((car, index) => {
        if (car.status === "available") {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = `${car.model} - ${car.price_per_minute}₽/мин`;
            carSelect.appendChild(option);
        }
    });
}

function updateUserInfo() {
    const userInfo = document.getElementById('userInfo');
    const userStats = document.getElementById('userStats');

    if (currentUser) {
        userInfo.innerHTML = `
            <h4>👋 ${currentUser.name}</h4>
            <p>💰 Баланс: <strong>${currentUser.balance}₽</strong></p>
            <p>${currentUser.active_rental ? '🚗 В аренде: ' + currentUser.active_rental.car.model : '✅ Нет активной аренды'}</p>
        `;

        userStats.innerHTML = `
            <div class="stat-card">
                <div class="stat-value">${currentUser.rental_history.length}</div>
                <div>Всего аренд</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${currentUser.balance}₽</div>
                <div>Текущий баланс</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${currentUser.active_rental ? '1' : '0'}</div>
                <div>Активных аренд</div>
            </div>
        `;
    }
}

// Инициализация
document.addEventListener('DOMContentLoaded', function() {
    updateUI();
});