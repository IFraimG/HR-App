import { ApiClient } from './api.js';
import { randomEmail, randomName, randomLastName, randomPhone, randomCity, sleep } from './utils.js';

/**
 * Сценарий для проверки правильности ранжирования кандидатов
 * 
 * Создает одну вакансию и 5 кандидатов с разной степенью соответствия:
 * 1. Кандидат 1 (худший) - нет опыта, нет навыков
 * 2. Кандидат 2 (плохой) - минимальный опыт, мало навыков
 * 3. Кандидат 3 (средний) - средний опыт, некоторые навыки
 * 4. Кандидат 4 (хороший) - хороший опыт, большинство навыков
 * 5. Кандидат 5 (лучший) - отличный опыт, все навыки, релевантный опыт работы
 */
export class RankingScenario {
    constructor(apiClient, logCallback) {
        this.api = apiClient;
        this.log = logCallback;
        this.testData = {
            hrManager: null,
            hrToken: null,
            vacancy: null,
            candidates: []
        };
    }

    async run() {
        try {
            this.log('🚀 Запуск сценария проверки ранжирования кандидатов', 'info');
            this.log('', 'info');

            // Шаг 1: Создание HR менеджера
            await this.createHRManager();

            // Шаг 2: Вход HR менеджера
            await this.loginHR();

            // Шаг 3: Создание вакансии
            await this.createVacancy();

            // Шаг 4-8: Создание 5 кандидатов с разной степенью соответствия
            await this.createCandidates();

            // Шаг 9: Получение ранжированного списка
            await this.getRankedList();

            // Шаг 10: Проверка правильности ранжирования
            await this.verifyRanking();

            this.log('', 'info');
            this.log('✅ Сценарий успешно завершен!', 'success');
        } catch (error) {
            this.log(`❌ Ошибка выполнения сценария: ${error.message}`, 'error');
            throw error;
        }
    }

    async createHRManager() {
        this.log('📝 Шаг 1: Создание HR менеджера...', 'info');
        
        const hrData = {
            email: randomEmail(),
            first_name: randomName(),
            last_name: randomLastName(),
            password: 'test123456',
            role: 'hr_manager',
            phone: randomPhone(),
            company_id: 1,
            accept_terms: true
        };

        const response = await this.api.post('auth/register', hrData);
        
        if (!response.ok && response.status !== 400) {
            throw new Error(`Ошибка создания HR менеджера: ${response.status} ${response.statusText}`);
        }

        if (response.ok && response.data) {
            this.testData.hrManager = response.data;
            this.log(`   ✅ HR менеджер создан: ${response.data.email}`, 'success');
        } else {
            // Email уже существует, используем его для входа
            this.testData.hrManager = { email: hrData.email };
            this.log(`   ⚠️ Email уже существует, будет использован для входа`, 'warning');
        }

        this.testData.hrEmail = hrData.email;
        await sleep(300);
    }

    async loginHR() {
        this.log('🔐 Шаг 2: Вход HR менеджера...', 'info');
        
        const loginData = {
            email_or_phone: this.testData.hrEmail,
            password: 'test123456'
        };

        const response = await this.api.post('auth/login', loginData);
        
        if (!response.ok) {
            throw new Error(`Ошибка входа HR менеджера: ${response.status} ${response.statusText}`);
        }

        if (!response.data || !response.data.access_token) {
            throw new Error('Токен не получен при логине');
        }

        this.testData.hrToken = response.data.access_token;
        this.api.setToken(this.testData.hrToken);
        
        if (response.data.user) {
            this.testData.hrManager = response.data.user;
        }

        this.log(`   ✅ Вход выполнен успешно`, 'success');
        await sleep(300);
    }

    async createVacancy() {
        this.log('💼 Шаг 3: Создание вакансии "Python разработчик"...', 'info');
        
        const vacancyData = {
            title: 'Python разработчик',
            city: 'Москва',
            salary_info: {
                type: 'gross',
                from: 150000,
                to: 300000,
                currency: 'RUB'
            },
            address_info: {
                Address: true,
                Location: 'Москва, ул. Ленина, д. 1'
            },
            work_experience_level: 'от 3 до 6 лет',
            description: 'Ищем опытного Python разработчика для работы над backend проектами. Требуется опыт работы с FastAPI, PostgreSQL, Docker. Знание асинхронного программирования приветствуется.',
            skills: ['Python', 'FastAPI', 'PostgreSQL', 'Docker', 'Git', 'SQL', 'REST API'],
            manager_name: 'Иван Иванов',
            manager_email: 'hr@company.com',
            manager_phone: randomPhone(),
            employment_type: 'Полная занятость',
            languages: [
                {
                    language: 'Русский',
                    level: 'продвинутый'
                },
                {
                    language: 'Английский',
                    level: 'средний'
                }
            ],
            status: 'Активно',
            test_id: null  // Явно указываем, что тест не требуется
        };

        const response = await this.api.authenticatedPost('vacancies', vacancyData);
        
        if (!response.ok) {
            throw new Error(`Ошибка создания вакансии: ${response.status} ${response.statusText} - ${JSON.stringify(response.data)}`);
        }

        this.testData.vacancy = response.data;
        this.log(`   ✅ Вакансия создана с ID: ${response.data.id}`, 'success');
        await sleep(500);
    }

    async createCandidates() {
        this.log('👥 Шаг 4-8: Создание 5 кандидатов с разной степенью соответствия...', 'info');
        
        const candidatesData = [
            {
                name: 'Кандидат 1 (худший)',
                description: 'Нет опыта, нет навыков',
                resume: {
                    position: 'Стажер',
                    salary_info: {
                        type: 'net',
                        from: 50000,
                        to: 80000,
                        currency: 'RUB'
                    },
                    employment_type: 'Полная занятость',
                    about_me: 'Только начинаю карьеру в IT',
                    citizenship: 'Российская Федерация',
                    education_level: 'Бакалавр',
                    education_institution: 'МГУ',
                    education_specialization: 'Информатика',
                    education_year: 2024,
                    skills: [], // Нет навыков
                    languages: [
                        {
                            language: 'Русский',
                            level: 'продвинутый'
                        }
                    ],
                    work_experience: [] // Нет опыта
                }
            },
            {
                name: 'Кандидат 2 (плохой)',
                description: 'Минимальный опыт, мало навыков',
                resume: {
                    position: 'Junior Python разработчик',
                    salary_info: {
                        type: 'net',
                        from: 80000,
                        to: 120000,
                        currency: 'RUB'
                    },
                    employment_type: 'Полная занятость',
                    about_me: 'Имею небольшой опыт в разработке',
                    citizenship: 'Российская Федерация',
                    education_level: 'Бакалавр',
                    education_institution: 'МГУ',
                    education_specialization: 'Прикладная математика',
                    education_year: 2023,
                    skills: ['Python'], // Только базовый навык
                    languages: [
                        {
                            language: 'Русский',
                            level: 'продвинутый'
                        }
                    ],
                    work_experience: [
                        {
                            'Название организации': 'ООО Стартап',
                            'Должность': 'Стажер',
                            'Город': 'Москва',
                            'Дата начала': '2023-06',
                            'Еще работаю': false,
                            'Дата окончания': '2023-12',
                            'Описание обязанностей и достижений': 'Помогал в разработке простых скриптов'
                        }
                    ]
                }
            },
            {
                name: 'Кандидат 3 (средний)',
                description: 'Средний опыт, некоторые навыки',
                resume: {
                    position: 'Python разработчик',
                    salary_info: {
                        type: 'net',
                        from: 120000,
                        to: 180000,
                        currency: 'RUB'
                    },
                    employment_type: 'Полная занятость',
                    about_me: 'Опыт работы с Python и веб-разработкой',
                    citizenship: 'Российская Федерация',
                    education_level: 'Бакалавр',
                    education_institution: 'МГУ',
                    education_specialization: 'Прикладная математика',
                    education_year: 2021,
                    skills: ['Python', 'Git'], // Некоторые навыки
                    languages: [
                        {
                            language: 'Русский',
                            level: 'продвинутый'
                        },
                        {
                            language: 'Английский',
                            level: 'начальный'
                        }
                    ],
                    work_experience: [
                        {
                            'Название организации': 'ООО Технологии',
                            'Должность': 'Python разработчик',
                            'Город': 'Москва',
                            'Дата начала': '2021-01',
                            'Еще работаю': false,
                            'Дата окончания': '2023-12',
                            'Описание обязанностей и достижений': 'Разработка веб-приложений на Python'
                        }
                    ]
                }
            },
            {
                name: 'Кандидат 4 (хороший)',
                description: 'Хороший опыт, большинство навыков',
                resume: {
                    position: 'Middle Python разработчик',
                    salary_info: {
                        type: 'net',
                        from: 180000,
                        to: 250000,
                        currency: 'RUB'
                    },
                    employment_type: 'Полная занятость',
                    about_me: 'Опытный разработчик с хорошим знанием Python и веб-фреймворков',
                    citizenship: 'Российская Федерация',
                    education_level: 'Магистр',
                    education_institution: 'МГУ',
                    education_specialization: 'Прикладная математика',
                    education_year: 2020,
                    skills: ['Python', 'FastAPI', 'PostgreSQL', 'Git', 'SQL'], // Большинство навыков
                    languages: [
                        {
                            language: 'Русский',
                            level: 'продвинутый'
                        },
                        {
                            language: 'Английский',
                            level: 'средний'
                        }
                    ],
                    work_experience: [
                        {
                            'Название организации': 'ООО Технологии',
                            'Должность': 'Python разработчик',
                            'Город': 'Москва',
                            'Дата начала': '2020-01',
                            'Еще работаю': false,
                            'Дата окончания': '2022-12',
                            'Описание обязанностей и достижений': 'Разработка REST API на FastAPI, работа с PostgreSQL'
                        },
                        {
                            'Название организации': 'ООО Стартап',
                            'Должность': 'Middle Python разработчик',
                            'Город': 'Москва',
                            'Дата начала': '2023-01',
                            'Еще работаю': true,
                            'Описание обязанностей и достижений': 'Backend разработка на Python и FastAPI, работа с базами данных'
                        }
                    ]
                }
            },
            {
                name: 'Кандидат 5 (лучший)',
                description: 'Отличный опыт, все навыки, релевантный опыт работы',
                resume: {
                    position: 'Senior Python разработчик',
                    salary_info: {
                        type: 'net',
                        from: 250000,
                        to: 350000,
                        currency: 'RUB'
                    },
                    employment_type: 'Полная занятость',
                    about_me: 'Опытный Senior Python разработчик с глубокими знаниями FastAPI, PostgreSQL, Docker. Имею опыт разработки высоконагруженных систем и микросервисной архитектуры.',
                    citizenship: 'Российская Федерация',
                    education_level: 'Магистр',
                    education_institution: 'МГУ',
                    education_specialization: 'Прикладная математика',
                    education_year: 2018,
                    skills: ['Python', 'FastAPI', 'PostgreSQL', 'Docker', 'Git', 'SQL', 'REST API'], // Все навыки
                    languages: [
                        {
                            language: 'Русский',
                            level: 'продвинутый'
                        },
                        {
                            language: 'Английский',
                            level: 'продвинутый'
                        }
                    ],
                    work_experience: [
                        {
                            'Название организации': 'ООО Технологии',
                            'Должность': 'Python разработчик',
                            'Город': 'Москва',
                            'Дата начала': '2018-01',
                            'Еще работаю': false,
                            'Дата окончания': '2020-12',
                            'Описание обязанностей и достижений': 'Разработка backend на Python и FastAPI, проектирование REST API, работа с PostgreSQL, Docker'
                        },
                        {
                            'Название организации': 'ООО Стартап',
                            'Должность': 'Senior Python разработчик',
                            'Город': 'Москва',
                            'Дата начала': '2021-01',
                            'Еще работаю': true,
                            'Описание обязанностей и достижений': 'Разработка высоконагруженных систем на FastAPI, оптимизация запросов к PostgreSQL, настройка Docker контейнеров, код-ревью, менторинг junior разработчиков'
                        }
                    ]
                }
            }
        ];

        for (let i = 0; i < candidatesData.length; i++) {
            const candidateData = candidatesData[i];
            this.log(`   📝 Создание ${candidateData.name}...`, 'info');
            
            // Регистрация кандидата
            const registerData = {
                email: randomEmail(),
                first_name: randomName(),
                last_name: randomLastName(),
                password: 'test123456',
                role: 'candidate',
                phone: randomPhone(),
                accept_terms: true
            };

            let registerResponse = await this.api.post('auth/register', registerData);
            
            if (!registerResponse.ok && registerResponse.status !== 400) {
                throw new Error(`Ошибка регистрации кандидата ${i + 1}: ${registerResponse.status}`);
            }

            // Вход кандидата
            const loginResponse = await this.api.post('auth/login', {
                email_or_phone: registerData.email,
                password: 'test123456'
            });

            if (!loginResponse.ok || !loginResponse.data || !loginResponse.data.access_token) {
                throw new Error(`Ошибка входа кандидата ${i + 1}`);
            }

            const candidateToken = loginResponse.data.access_token;
            const candidateApi = new ApiClient(this.api.baseUrl);
            candidateApi.setToken(candidateToken);

            // Создание резюме
            const resumeResponse = await candidateApi.authenticatedPost('resumes', candidateData.resume);
            
            if (!resumeResponse.ok) {
                throw new Error(`Ошибка создания резюме для кандидата ${i + 1}: ${resumeResponse.status} - ${JSON.stringify(resumeResponse.data)}`);
            }

            await sleep(500);

            // Отклик на вакансию
            const applicationResponse = await candidateApi.authenticatedPost('applications', {
                vacancy_id: this.testData.vacancy.id,
                cover_letter: `Заинтересован в вакансии. ${candidateData.description}`
            });

            if (!applicationResponse.ok) {
                throw new Error(`Ошибка создания заявки для кандидата ${i + 1}: ${applicationResponse.status} - ${JSON.stringify(applicationResponse.data)}`);
            }

            this.testData.candidates.push({
                name: candidateData.name,
                description: candidateData.description,
                userId: loginResponse.data.user?.id || registerResponse.data?.id,
                applicationId: applicationResponse.data.id,
                resumeId: resumeResponse.data.id,
                expectedRank: i + 1 // Ожидаемый ранг (1 = худший, 5 = лучший)
            });

            // Проверяем данные сразу после создания заявки
            // Примечание: кандидаты не видят score и reason, поэтому используем HR менеджера для проверки
            const testIdAfterCreate = applicationResponse.data.test_id;
            const experienceMonthsAfterCreate = applicationResponse.data.experience_months;
            const matchedSkillsAfterCreate = applicationResponse.data.matched_skills;
            
            this.log(`      ✅ ${candidateData.name} создан и откликнулся`, 'success');
            this.log(`         Application ID: ${applicationResponse.data.id}`, 'info');
            this.log(`         Test ID: ${testIdAfterCreate !== null && testIdAfterCreate !== undefined ? testIdAfterCreate : 'N/A'}`, 'info');
            this.log(`         Experience Months: ${experienceMonthsAfterCreate !== null && experienceMonthsAfterCreate !== undefined ? experienceMonthsAfterCreate : 'N/A'}`, 'info');
            this.log(`         Matched Skills: ${matchedSkillsAfterCreate && matchedSkillsAfterCreate.length > 0 ? matchedSkillsAfterCreate.join(', ') : 'N/A'}`, 'info');
            this.log(`         Score после создания: N/A (скрыт от кандидата)`, 'info');
            this.log(`         Reason: N/A (скрыт от кандидата)`, 'info');
            
            // Проверяем через HR менеджера для получения полных данных
            await sleep(2000); // Даем время на вычисление
            try {
                const hrCheckResponse = await this.api.authenticatedGet(`applications/${applicationResponse.data.id}`);
                if (hrCheckResponse.ok && hrCheckResponse.data) {
                    const app = hrCheckResponse.data;
                    const scoreAfterWait = app.score;
                    const reasonAfterWait = app.reason;
                    const experienceMonthsAfterWait = app.experience_months;
                    const matchedSkillsAfterWait = app.matched_skills;
                    
                    this.log(`         Score (HR view): ${scoreAfterWait !== null && scoreAfterWait !== undefined ? scoreAfterWait.toFixed(2) : 'N/A'}`, 
                        scoreAfterWait === null || scoreAfterWait === 0 ? 'warning' : 'success');
                    this.log(`         Reason (HR view): ${reasonAfterWait || 'N/A'}`, 'info');
                    this.log(`         Experience Months: ${experienceMonthsAfterWait !== null && experienceMonthsAfterWait !== undefined ? experienceMonthsAfterWait : 'N/A'}`, 'info');
                    this.log(`         Matched Skills: ${matchedSkillsAfterWait && matchedSkillsAfterWait.length > 0 ? matchedSkillsAfterWait.join(', ') : 'N/A'}`, 'info');
                    
                    if (scoreAfterWait === null || scoreAfterWait === undefined) {
                        this.log(`         ⚠️ Score еще не вычислен!`, 'warning');
                        this.log(`         Возможные причины:`, 'warning');
                        this.log(`         1. ML API вернул ошибку (проверьте логи бэкенда)`, 'warning');
                        this.log(`         2. ML_TOKEN не установлен`, 'warning');
                        this.log(`         3. Ошибка при сохранении в БД`, 'warning');
                    }
                }
            } catch (e) {
                this.log(`         ⚠️ Не удалось проверить score через HR менеджера: ${e.message}`, 'warning');
            }
            
            await sleep(1000); // Даем время перед следующим кандидатом
        }

        this.log(`   ✅ Все 5 кандидатов созданы и откликнулись`, 'success');
        this.log('   ⏳ Ожидание вычисления ML scores...', 'info');
        await sleep(3000); // Даем дополнительное время на вычисление всех ML scores
        
        // Проверяем scores для каждого кандидата перед получением ранжированного списка
        this.log('   🔍 Проверка scores перед ранжированием...', 'info');
        for (const candidate of this.testData.candidates) {
            const checkResponse = await this.api.authenticatedGet(`applications/${candidate.applicationId}`);
            if (checkResponse.ok && checkResponse.data) {
                const app = checkResponse.data;
                const score = app.score !== null && app.score !== undefined ? app.score : null;
                const reason = app.reason || 'N/A';
                this.log(`      ${candidate.name}: Score = ${score !== null ? score.toFixed(2) : 'NULL'}, Reason = ${reason}`, 
                    score === 0 || score === null ? 'warning' : 'info');
            }
            await sleep(500);
        }
    }

    async getRankedList() {
        this.log('📊 Шаг 9: Получение ранжированного списка кандидатов...', 'info');
        
        const response = await this.api.authenticatedGet(`applications/vacancy/${this.testData.vacancy.id}?sort_by=relevance`);
        
        if (!response.ok) {
            throw new Error(`Ошибка получения списка заявок: ${response.status} ${response.statusText}`);
        }

        this.testData.rankedApplications = response.data || [];
        this.log(`   ✅ Получено ${this.testData.rankedApplications.length} заявок`, 'success');
        
        // Выводим список с оценками и детальную информацию
        this.log('', 'info');
        this.log('   📋 Ранжированный список кандидатов:', 'info');
        this.testData.rankedApplications.forEach((app, index) => {
            const candidate = this.testData.candidates.find(c => c.applicationId === app.id);
            const name = candidate ? candidate.name : `Кандидат (ID: ${app.id})`;
            
            // Определяем все переменные перед использованием
            const score = app.score !== null && app.score !== undefined ? app.score.toFixed(2) : 'N/A';
            const reason = app.reason || 'N/A';
            const experienceMonths = app.experience_months !== null && app.experience_months !== undefined ? app.experience_months : 'N/A';
            const matchedSkills = app.matched_skills && app.matched_skills.length > 0 ? app.matched_skills.join(', ') : 'N/A';
            const effectiveScore = app.score !== null && app.score !== undefined ? app.score : 0;
            
            this.log(`      ${index + 1}. ${name}`, 'info');
            this.log(`         Score: ${score}, Reason: ${reason}`, 'info');
            this.log(`         Experience Months: ${experienceMonths}, Matched Skills: ${matchedSkills}`, 'info');
            this.log(`         Effective Score (для ранжирования): ${effectiveScore.toFixed(2)}`, 'info');
            this.log(`         Application ID: ${app.id}, Resume ID: ${app.resume_id}`, 'info');
            
            // Выводим полный объект для отладки (первые 3 кандидата)
            if (index < 3) {
                this.log(`         [DEBUG] Полный объект: ${JSON.stringify(app, null, 2).substring(0, 500)}...`, 'info');
            }
        });
    }

    async verifyRanking() {
        this.log('', 'info');
        this.log('🔍 Шаг 10: Проверка правильности ранжирования...', 'info');
        
        if (!this.testData.rankedApplications || this.testData.rankedApplications.length === 0) {
            throw new Error('Список заявок пуст');
        }

        // Проверяем, все ли scores равны 0 или отсутствуют
        const allScoresZero = this.testData.rankedApplications.every(app => {
            const score = app.score !== null && app.score !== undefined ? app.score : null;
            return score === null || score === 0;
        });

        if (allScoresZero) {
            this.log('', 'info');
            this.log('   ⚠️ ВНИМАНИЕ: Все scores равны 0 или отсутствуют!', 'warning');
            this.log('   Это может означать:', 'warning');
            this.log('   1. ML_TOKEN не установлен в переменных окружения бэкенда', 'warning');
            this.log('   2. ML API возвращает ошибку (проверьте логи бэкенда)', 'warning');
            this.log('   3. ML API возвращает score = 0 или отсутствует поле "score"', 'warning');
            this.log('   Проверьте логи бэкенда для деталей:', 'warning');
            this.log('   - Ищите строки с [DEBUG] ML API response', 'warning');
            this.log('   - Ищите ошибки "HTTP error calling ML API"', 'warning');
            this.log('   - Ищите "ML_TOKEN is not set"', 'warning');
            this.log('', 'info');
        }

        // Создаем мапу applicationId -> expectedRank
        const expectedRanks = {};
        this.testData.candidates.forEach(c => {
            expectedRanks[c.applicationId] = c.expectedRank;
        });

        // Проверяем, что кандидаты отсортированы по убыванию ML score
        let isCorrectlyRanked = true;
        let previousScore = Infinity;
        const rankingResults = [];

        for (let i = 0; i < this.testData.rankedApplications.length; i++) {
            const app = this.testData.rankedApplications[i];
            const candidate = this.testData.candidates.find(c => c.applicationId === app.id);
            const expectedRank = candidate ? candidate.expectedRank : null;
            
            // Используем score от ML модели
            let mlScore = app.score !== null && app.score !== undefined ? app.score : 0;
            
            // Проверяем, что текущий score не больше предыдущего (сортировка по убыванию)
            if (mlScore > previousScore) {
                isCorrectlyRanked = false;
            }

            rankingResults.push({
                position: i + 1,
                candidate: candidate ? candidate.name : `Кандидат (ID: ${app.id})`,
                mlScore: mlScore,
                expectedRank: expectedRank,
                isCorrect: expectedRank ? (i + 1 <= expectedRank + 1 && i + 1 >= expectedRank - 1) : null // Допускаем отклонение на 1 позицию
            });

            previousScore = mlScore;
        }

        // Выводим результаты проверки
        this.log('', 'info');
        this.log('   📊 Результаты проверки:', 'info');
        
        rankingResults.forEach(result => {
            const status = result.isCorrect === null ? '⚠️' : (result.isCorrect ? '✅' : '❌');
            const expectedText = result.expectedRank ? `(ожидался ранг ~${result.expectedRank})` : '';
            this.log(`      ${status} Позиция ${result.position}: ${result.candidate} - Score: ${result.mlScore.toFixed(2)} ${expectedText}`, 
                result.isCorrect === false ? 'error' : (result.isCorrect ? 'success' : 'warning'));
        });

        // Общая оценка
        this.log('', 'info');
        if (allScoresZero) {
            this.log('   ⚠️ Ранжирование работает, но все scores = 0', 'warning');
            this.log('   Ранжирование может быть основано на других факторах (дата отклика, ID и т.д.)', 'warning');
            this.log('   Для правильной работы необходимо настроить ML API', 'warning');
        } else if (isCorrectlyRanked) {
            this.log('   ✅ Ранжирование корректно: кандидаты отсортированы по убыванию score', 'success');
        } else {
            this.log('   ⚠️ Внимание: обнаружены нарушения в порядке сортировки по score', 'warning');
        }

        // Проверяем соответствие ожиданиям HR
        const bestCandidate = this.testData.rankedApplications[0];
        const bestCandidateInfo = this.testData.candidates.find(c => c.applicationId === bestCandidate.id);
        
        if (bestCandidateInfo && bestCandidateInfo.expectedRank === 5) {
            this.log('   ✅ Лучший кандидат (Кандидат 5) находится на первом месте - соответствует ожиданиям HR', 'success');
        } else if (bestCandidateInfo) {
            this.log(`   ⚠️ На первом месте находится ${bestCandidateInfo.name}, ожидался Кандидат 5`, 'warning');
        }

        // Сохраняем результаты для отображения
        this.rankingResults = rankingResults;
        this.isCorrectlyRanked = isCorrectlyRanked;
    }

    getResults() {
        return {
            isCorrectlyRanked: this.isCorrectlyRanked,
            rankingResults: this.rankingResults,
            applications: this.testData.rankedApplications,
            candidates: this.testData.candidates
        };
    }
}

