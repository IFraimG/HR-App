import { ApiClient } from './api.js';
import { scenarios } from './scenarios.js';

let currentScenario = null;
let scenarioRunning = false;
let scenarioStats = { total: 0, completed: 0, success: 0, failed: 0 };
let apiClient = null;

export function initializeUI() {
    // Инициализация API клиента
    const baseUrl = document.getElementById('apiBaseUrl').value || 'http://localhost:8000';
    apiClient = new ApiClient(baseUrl);
    
    loadConfig();
    renderScenarios();
    
    // Обновляем API клиент при изменении URL
    document.getElementById('apiBaseUrl').addEventListener('change', (e) => {
        apiClient = new ApiClient(e.target.value);
        const token = document.getElementById('authToken').value;
        if (token) {
            apiClient.setToken(token);
        }
    });
    
    // Обновляем токен при изменении
    document.getElementById('authToken').addEventListener('change', (e) => {
        if (apiClient) {
            apiClient.setToken(e.target.value);
        }
    });
}

function loadConfig() {
    const savedUrl = localStorage.getItem('apiBaseUrl');
    const savedToken = localStorage.getItem('authToken');
    if (savedUrl) document.getElementById('apiBaseUrl').value = savedUrl;
    if (savedToken) {
        document.getElementById('authToken').value = savedToken;
        if (apiClient) {
            apiClient.setToken(savedToken);
        }
    }
}

function saveConfig() {
    const baseUrl = document.getElementById('apiBaseUrl').value;
    const token = document.getElementById('authToken').value;
    
    localStorage.setItem('apiBaseUrl', baseUrl);
    localStorage.setItem('authToken', token);
    
    if (apiClient) {
        apiClient = new ApiClient(baseUrl);
        if (token) {
            apiClient.setToken(token);
        }
    }
    
    alert('Конфигурация сохранена!');
}

function renderScenarios() {
    const list = document.getElementById('scenariosList');
    list.innerHTML = '';
    
    scenarios.forEach(scenario => {
        const item = document.createElement('div');
        item.className = 'scenario-item';
        item.id = `scenario-${scenario.id}`;
        item.onclick = () => selectScenario(scenario.id);
        
        const title = document.createElement('div');
        title.className = 'scenario-title';
        title.textContent = scenario.title;
        
        const description = document.createElement('div');
        description.className = 'scenario-description';
        description.textContent = scenario.description;
        
        item.appendChild(title);
        item.appendChild(description);
        list.appendChild(item);
    });
}

function selectScenario(scenarioId) {
    scenarios.forEach(s => {
        const el = document.getElementById(`scenario-${s.id}`);
        if (el) el.classList.remove('active');
    });
    
    const el = document.getElementById(`scenario-${scenarioId}`);
    if (el) el.classList.add('active');
    
    currentScenario = scenarios.find(s => s.id === scenarioId);
    document.getElementById('runScenarioBtn').disabled = false;
}

export async function runSelectedScenario() {
    if (!currentScenario || scenarioRunning) return;
    
    scenarioRunning = true;
    document.getElementById('runScenarioBtn').disabled = true;
    document.getElementById('stopBtn').disabled = false;
    document.getElementById('scenarioStats').style.display = 'flex';
    document.getElementById('scenarioLog').innerHTML = '';
    
    scenarioStats = { total: 1, completed: 0, success: 0, failed: 0 };
    updateScenarioStats();
    
    addLog(`🚀 Запуск сценария: ${currentScenario.title}`, 'info');
    addLog('', 'info');
    
    try {
        // Создаем экземпляр сценария
        const ScenarioClass = currentScenario.scenarioClass;
        const scenario = new ScenarioClass(apiClient, (message, type = 'info') => {
            addLog(message, type);
        });
        
        // Запускаем сценарий
        await scenario.run();
        
        scenarioStats.success = 1;
        scenarioStats.completed = 1;
        
        // Отображаем результаты ранжирования, если они есть
        if (scenario.getResults && scenario.getResults().rankingResults) {
            displayRankingResults(scenario.getResults());
        }
        
    } catch (error) {
        scenarioStats.failed = 1;
        addLog(`❌ Ошибка выполнения сценария: ${error.message}`, 'error');
        if (error.stack) {
            addLog(`   Stack: ${error.stack}`, 'error');
        }
    } finally {
        scenarioStats.completed = 1;
        updateScenarioStats();
        
        addLog('', 'info');
        addLog('📊 Сценарий завершен!', 'info');
        addLog(`✅ Успешно: ${scenarioStats.success}`, 'success');
        addLog(`❌ Ошибок: ${scenarioStats.failed}`, scenarioStats.failed > 0 ? 'error' : 'success');
        
        scenarioRunning = false;
        document.getElementById('runScenarioBtn').disabled = false;
        document.getElementById('stopBtn').disabled = true;
    }
}

export function stopScenario() {
    scenarioRunning = false;
    addLog('⏹️ Сценарий остановлен пользователем', 'warning');
    document.getElementById('stopBtn').disabled = true;
}

function updateScenarioStats() {
    document.getElementById('statTotal').textContent = scenarioStats.total;
    document.getElementById('statCompleted').textContent = scenarioStats.completed;
    document.getElementById('statSuccess').textContent = scenarioStats.success;
    document.getElementById('statFailed').textContent = scenarioStats.failed;
}

function addLog(message, type = 'info') {
    const log = document.getElementById('scenarioLog');
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    
    const timestamp = document.createElement('span');
    timestamp.className = 'log-timestamp';
    timestamp.textContent = new Date().toLocaleTimeString('ru-RU');
    
    const text = document.createElement('span');
    text.textContent = message;
    
    entry.appendChild(timestamp);
    entry.appendChild(text);
    log.appendChild(entry);
    log.scrollTop = log.scrollHeight;
}

function displayRankingResults(results) {
    const log = document.getElementById('scenarioLog');
    
    const resultDiv = document.createElement('div');
    resultDiv.className = 'ranking-result';
    
    const title = document.createElement('h3');
    title.textContent = '📊 Результаты ранжирования';
    resultDiv.appendChild(title);
    
    if (results.rankingResults && results.rankingResults.length > 0) {
        results.rankingResults.forEach(result => {
            const candidateDiv = document.createElement('div');
            candidateDiv.className = `candidate-item ${result.isCorrect === false ? 'incorrect' : (result.isCorrect ? 'correct' : '')}`;
            
            const infoDiv = document.createElement('div');
            infoDiv.className = 'candidate-info';
            
            const nameDiv = document.createElement('div');
            nameDiv.className = 'candidate-name';
            nameDiv.textContent = `${result.position}. ${result.candidate}`;
            
            const detailsDiv = document.createElement('div');
            detailsDiv.className = 'candidate-details';
            if (result.expectedRank) {
                detailsDiv.textContent = `Ожидался ранг ~${result.expectedRank}`;
            } else {
                detailsDiv.textContent = 'Ожидаемый ранг неизвестен';
            }
            
            infoDiv.appendChild(nameDiv);
            infoDiv.appendChild(detailsDiv);
            
            const scoreDiv = document.createElement('div');
            scoreDiv.className = 'candidate-score';
            // Используем mlScore, который уже содержит правильное значение (score или match_score, если ml_score отсутствует)
            scoreDiv.textContent = typeof result.mlScore === 'number' ? result.mlScore.toFixed(2) : 'N/A';
            
            candidateDiv.appendChild(infoDiv);
            candidateDiv.appendChild(scoreDiv);
            resultDiv.appendChild(candidateDiv);
        });
    }
    
    log.appendChild(resultDiv);
    log.scrollTop = log.scrollHeight;
}

// Экспортируем для использования в main.js
window.runSelectedScenario = runSelectedScenario;
window.stopScenario = stopScenario;
window.saveConfig = saveConfig;

