// Классы автомобилей и пользователя
class Car {
    constructor(model, registration_number, price_per_minute, image) {
        this.model = model;
        this.registration_number = registration_number;
        this.price_per_minute = price_per_minute;
        this.status = "available";
        this.image = image;
    }

    refill() {}
    canDrive(distance_km) { return false; }
}

class StandardCar extends Car {
    constructor(model, registration_number, price_per_minute, fuel_capacity, fuel_consumption, current_fuel, image) {
        super(model, registration_number, price_per_minute, image);
        this.fuel_capacity = fuel_capacity;
        this.fuel_consumption = fuel_consumption;
        this.current_fuel = current_fuel;
    }

    refill() {
        this.current_fuel = this.fuel_capacity;
        return `🛢️ ${this.model} заправлен до ${this.fuel_capacity}л`;
    }

    canDrive(distance_km) {
        const required_fuel = (distance_km * this.fuel_consumption) / 100;
        return this.current_fuel >= required_fuel;
    }

    use(distance_km) {
        const required_fuel = (distance_km * this.fuel_consumption) / 100;
        this.current_fuel = Math.max(0, this.current_fuel - required_fuel);
    }

    getFuelPercentage() {
        return (this.current_fuel / this.fuel_capacity) * 100;
    }
}

class ElectricCar extends Car {
    constructor(model, registration_number, price_per_minute, battery_capacity, energy_consumption, current_charge, image) {
        super(model, registration_number, price_per_minute, image);
        this.battery_capacity = battery_capacity;
        this.energy_consumption = energy_consumption;
        this.current_charge = current_charge;
    }

    refill() {
        this.current_charge = this.battery_capacity;
        return `⚡ ${this.model} заряжен до ${this.battery_capacity}%`;
    }

    canDrive(distance_km) {
        const required_charge = (distance_km * this.energy_consumption) / 100;
        return this.current_charge >= required_charge;
    }

    use(distance_km) {
        const required_charge = (distance_km * this.energy_consumption) / 100;
        this.current_charge = Math.max(0, this.current_charge - required_charge);
    }

    getChargePercentage() {
        return (this.current_charge / this.battery_capacity) * 100;
    }
}

class User {
    constructor(user_id, name, balance = 0) {
        this.user_id = user_id;
        this.name = name;
        this.balance = balance;
        this.active_rental = null;
        this.rental_history = [];
    }

    topUpBalance(amount) {
        this.balance += amount;
        return `💰 Баланс пополнен на ${amount}₽\n💳 Текущий баланс: ${this.balance}₽`;
    }

    getRentalHistory() {
        return this.rental_history;
    }

    rentCar(car, duration_minutes, distance_km) {
        if (this.balance < 0) {
            throw new Error("Баланс отрицательный. Пожалуйста, пополните баланс.");
        }
        if (this.active_rental !== null) {
            throw new Error("У вас уже есть активная аренда.");
        }
        if (car.status !== "available") {
            throw new Error("Автомобиль недоступен для аренды.");
        }
        if (!car.canDrive(distance_km)) {
            throw new Error("Недостаточно топлива/заряда для поездки.");
        }

        const rental_cost = duration_minutes * car.price_per_minute;
        if (this.balance < rental_cost) {
            throw new Error("Недостаточно средств для аренды.");
        }

        this.active_rental = { car, duration: duration_minutes, distance: distance_km };
        this.balance -= rental_cost;
        car.status = "rented";
        return `✅ Успешная аренда!\n💵 Стоимость: ${rental_cost}₽\n🚗 Автомобиль: ${car.model}`;
    }

    endRental() {
        if (this.active_rental === null) {
            throw new Error("Нет активной аренды.");
        }

        const { car, distance } = this.active_rental;

        if (car instanceof StandardCar) {
            car.use(distance);
        } else if (car instanceof ElectricCar) {
            car.use(distance);
        }

        car.status = "available";
        this.rental_history.push(this.active_rental);
        this.active_rental = null;
        return "✅ Аренда завершена успешно!";
    }
}