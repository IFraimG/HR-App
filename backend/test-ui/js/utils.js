export function randomString(length = 10) {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    return Array.from({length}, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export function randomEmail() {
    return `test_${randomString(8)}@example.com`;
}

export function randomPhone() {
    return `+7${Math.floor(1000000000 + Math.random() * 9000000000)}`;
}

export function randomName() {
    const names = ['Иван', 'Петр', 'Мария', 'Анна', 'Дмитрий', 'Елена', 'Сергей', 'Ольга', 'Александр', 'Наталья'];
    return names[Math.floor(Math.random() * names.length)];
}

export function randomLastName() {
    const lastNames = ['Иванов', 'Петров', 'Сидоров', 'Козлов', 'Смирнов', 'Попов', 'Лебедев', 'Новиков', 'Морозов', 'Волков'];
    return lastNames[Math.floor(Math.random() * lastNames.length)];
}

export function randomCity() {
    const cities = ['Москва', 'Санкт-Петербург', 'Новосибирск', 'Екатеринбург', 'Казань', 'Нижний Новгород', 'Челябинск', 'Самара', 'Омск', 'Ростов-на-Дону'];
    return cities[Math.floor(Math.random() * cities.length)];
}

export function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

export function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

