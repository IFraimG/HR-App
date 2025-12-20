"""
ML функция для ранжирования кандидатов через Yandex DataSphere API

Согласно ТЗ, модель принимает на вход:
1. Резюме (Resume)
2. Описание вакансии (Vacancy)
3. Пройденный по вакансии тест (Test results: баллы и ответы)
"""

import httpx
import logging
from api.models.resume import Resume
from api.models.vacancy import Vacancy
from api.core.settings import ML_API_URL, ML_NODE_ID, ML_FOLDER_ID, ML_TOKEN
from typing import List, Optional, Dict, Any
from datetime import datetime


def calculate_experience_months(work_experience: List[Dict[str, Any]]) -> int:
    """Вычисляет общий опыт работы в месяцах из массива опыта работы"""
    if not work_experience:
        return 0
    
    total_months = 0
    for exp in work_experience:
        # Поддерживаем оба формата: русские ключи и алиасы
        start_date = exp.get("Дата начала") or exp.get("start_date")
        end_date = exp.get("Дата окончания") or exp.get("end_date")
        still_working = exp.get("Еще работаю") if "Еще работаю" in exp else exp.get("is_current", False)
        
        if not start_date:
            continue
        
        try:
            # Парсим дату формата "YYYY-MM"
            start_year, start_month = map(int, start_date.split("-"))
            start_dt = datetime(start_year, start_month, 1)
            
            if still_working:
                # Если еще работает, считаем до текущей даты
                end_dt = datetime.now()
            elif end_date:
                end_year, end_month = map(int, end_date.split("-"))
                end_dt = datetime(end_year, end_month, 1)
            else:
                continue
            
            # Вычисляем разницу в месяцах
            months_diff = (end_dt.year - start_dt.year) * 12 + (end_dt.month - start_dt.month)
            total_months += max(0, months_diff)
        except (ValueError, AttributeError) as e:
            logging.warning(f"Error parsing experience date: {e}")
            continue
    
    return total_months


def _extract_experience_description(work_experience: List[Dict[str, Any]]) -> str:
    """Извлекает описание опыта работы из массива"""
    if not work_experience:
        return ""
    
    descriptions = []
    for exp in work_experience:
        # Поддерживаем оба формата: русские ключи и алиасы
        desc = exp.get("Описание обязанностей и достижений") or exp.get("description", "")
        if desc:
            descriptions.append(desc)
    
    return " ".join(descriptions)


def _format_skills(skills: Optional[List[str]]) -> str:
    """Форматирует массив навыков в строку"""
    if not skills:
        return ""
    return ", ".join(skills)


def calculate_matched_skills(
    resume_skills: Optional[List[str]],
    vacancy_skills: Optional[List[str]]
) -> List[str]:
    """
    Вычисляет список совпавших навыков между резюме и вакансией.
    Вычисляется БЕЗ ML модели.
    
    Args:
        resume_skills: Список навыков из резюме
        vacancy_skills: Список навыков из вакансии
    
    Returns:
        Список совпавших навыков (строки)
    """
    if not resume_skills or not vacancy_skills:
        return []
    
    # Нормализуем навыки для сравнения (приводим к нижнему регистру и убираем пробелы)
    resume_skills_normalized = {skill.lower().strip() for skill in resume_skills if skill}
    vacancy_skills_normalized = {skill.lower().strip() for skill in vacancy_skills if skill}
    
    # Находим пересечение
    matched = resume_skills_normalized & vacancy_skills_normalized
    
    # Возвращаем оригинальные названия навыков из вакансии (для сохранения оригинального формата)
    matched_skills = []
    for vacancy_skill in vacancy_skills:
        if vacancy_skill and vacancy_skill.lower().strip() in matched:
            matched_skills.append(vacancy_skill)
    
    return matched_skills


async def calculate_ml_score(
    resume: Resume,
    vacancy: Vacancy,
    test_score: Optional[float] = None,
    test_answers: Optional[List[Dict[str, Any]]] = None
) -> Dict[str, Any]:
    """
    Вычисляет релевантность кандидата для вакансии через Yandex DataSphere API
    
    Args:
        resume: Резюме кандидата
        vacancy: Вакансия
        test_score: Балл за тест (опционально)
        test_answers: Ответы на тест (опционально)
    
    Returns:
        Словарь с оценками от ML модели:
        {
            "score": score от ML модели (единственная метрика для ранжирования),
            "reason": причина рейтинга от ML модели (строка)
        }
    """
    logging.info(
        f"calculate_ml_score called for vacancy {vacancy.id}, resume {resume.id}, "
        f"test_score={test_score}, ML_TOKEN={'set' if ML_TOKEN else 'NOT SET'}"
    )
    
    if not ML_TOKEN:
        logging.error(
            f"ML_TOKEN is not set. Cannot compute scores for vacancy {vacancy.id}, "
            f"resume {resume.id}. Please set ML_TOKEN environment variable."
        )
        return {
            "score": None,
            "reason": None
        }
    
    try:
        # Подготавливаем данные для API
        # Вычисляем опыт работы в месяцах
        experience_months = 0
        if resume.work_experience is not None and len(resume.work_experience) > 0:
            experience_months = calculate_experience_months(resume.work_experience)
        
        # Извлекаем описание опыта
        description_experience = ""
        if resume.work_experience is not None and len(resume.work_experience) > 0:
            description_experience = _extract_experience_description(resume.work_experience)
        
        # Форматируем навыки
        candidate_skills = _format_skills(resume.skills)
        vacancy_skills = _format_skills(vacancy.skills)
        
        # Формируем запрос к API в формате, который ожидает ML API
        request_data = {
            "vacancy": {
                "title": vacancy.title or "",
                "description": vacancy.description or "",
                "skills": vacancy_skills
            },
            "candidate": {
                "experience": experience_months,
                "description_experience": description_experience,
                "skills": candidate_skills,
                "about_me": resume.about_me or ""
            }
        }
        
        # Добавляем результаты теста, если есть (опционально, ML API может не поддерживать)
        if test_score is not None:
            request_data["candidate"]["test_score"] = test_score
        if test_answers is not None:
            request_data["candidate"]["test_answers"] = test_answers
        
        # Логируем запрос для отладки
        logging.info(
            f"Calling ML API for vacancy {vacancy.id}, resume {resume.id}. "
            f"Request data: {request_data}"
        )
        
        # Выполняем запрос к ML API
        headers = {
            "x-node-id": ML_NODE_ID,
            "Authorization": f"Bearer {ML_TOKEN}",
            "x-folder-id": ML_FOLDER_ID,
            "Content-Type": "application/json"
        }
        
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                ML_API_URL,
                json=request_data,
                headers=headers
            )
            response.raise_for_status()
            
            result = response.json()
            
            # Логируем полный ответ API для отладки
            logging.info(f"ML API response for vacancy {vacancy.id}, resume {resume.id}: {result}")
            
            # Извлекаем score от ML модели
            score = result.get("score", None)
            if score is not None:
                try:
                    score = float(score)
                except (ValueError, TypeError):
                    score = None
            
            # Извлекаем reason от ML модели
            reason = result.get("reason", None)
            if reason is not None:
                reason = str(reason)
            
            logging.info(
                f"ML score calculated: score={score} for vacancy {vacancy.id}, "
                f"resume {resume.id}. Reason: {reason or 'N/A'}"
            )
            
            return {
                "score": score,
                "reason": reason
            }
    
    except httpx.HTTPStatusError as e:
        logging.error(
            f"HTTP error calling ML API: {e.response.status_code} - {e.response.text}. "
            f"Cannot compute scores for vacancy {vacancy.id}, resume {resume.id}"
        )
        # При ошибке ML API возвращаем None
        return {
            "score": None,
            "reason": None
        }
    except httpx.RequestError as e:
        logging.error(f"Request error calling ML API: {e}. Cannot compute scores")
        # При ошибке ML API возвращаем None
        return {
            "score": None,
            "reason": None
        }
    except Exception as e:
        logging.error(f"Unexpected error calculating ML score: {e}", exc_info=True)
        # При ошибке возвращаем None
        return {
            "score": None,
            "reason": None
        }


def rank_candidates(applications: List) -> List:
    """
    Сортирует кандидатов по релевантности (score от ML модели)
    """
    return sorted(applications, key=lambda app: app.score or 0.0, reverse=True)
