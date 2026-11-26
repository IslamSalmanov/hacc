"""Главный модуль FastAPI-приложения команды T2 для хакатона «Волга.ТОП 2026»."""

import logging
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, Query, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from app.repository import get_projects_data, get_skills_data, get_team_data
from app.schemas import (
    ContactMessage,
    ContactResponse,
    ProjectsData,
    SkillsData,
    TeamData,
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("team_t2_app")

BASE_DIR = Path(__file__).resolve().parent.parent

app = FastAPI(
    title="Команда T2 — Сайт-визитка («Волга.ТОП 2026»)",
    description="Веб-приложение команды T2 с REST API и адаптивным интерфейсом.",
    version="1.0.0",
)

app.mount("/static", StaticFiles(directory=str(BASE_DIR / "static")), name="static")
templates = Jinja2Templates(directory=str(BASE_DIR / "templates"))


@app.get("/", response_class=HTMLResponse, include_in_schema=False)
async def index(request: Request) -> HTMLResponse:
    """Главная страница сайта-визитки команды T2."""
    team = get_team_data()
    skills = get_skills_data()
    projects = get_projects_data()
    return templates.TemplateResponse(
        request=request,
        name="index.html",
        context={
            "team": team,
            "skills": skills,
            "projects": projects,
        },
    )


@app.get("/api/health", tags=["System"])
async def healthcheck() -> dict:
    """Проверка работоспособности сервиса (используется в Docker healthcheck)."""
    return {"status": "ok", "team": "T2", "event": "Волга.ТОП 2026"}


@app.get("/api/team", response_model=TeamData, tags=["Team"])
async def api_get_team(
    category: Optional[str] = Query(default=None, description="Фильтр по специализации: backend, frontend, devops"),
    skill: Optional[str] = Query(default=None, description="Поиск участника по навыку"),
) -> TeamData:
    """Возвращает данные о команде и участниках с поддержкой фильтрации."""
    team = get_team_data()
    filtered_members = team.members

    if category and category != "all":
        filtered_members = [m for m in filtered_members if m.filter_category == category]

    if skill:
        query_skill = skill.strip().lower()
        filtered_members = [
            m for m in filtered_members if any(query_skill in s.lower() for s in m.skills)
        ]

    return team.model_copy(update={"members": filtered_members})


@app.get("/api/skills", response_model=SkillsData, tags=["Skills"])
async def api_get_skills() -> SkillsData:
    """Возвращает структурированный список навыков команды по направлениям."""
    return get_skills_data()


@app.get("/api/projects", response_model=ProjectsData, tags=["Projects"])
async def api_get_projects(
    status: Optional[str] = Query(default=None, description="Статус проекта: completed или idea"),
) -> ProjectsData:
    """Возвращает список реализованных проектов и идей команды."""
    projects = get_projects_data()
    if status and status != "all":
        filtered = [p for p in projects.projects if p.status == status]
        return ProjectsData(projects=filtered)
    return projects


@app.post("/api/contact", response_model=ContactResponse, tags=["Contact"])
async def api_send_contact(payload: ContactMessage) -> ContactResponse:
    """Обрабатывает обращение через форму обратной связи без сохранения ПДн на диск."""
    team = get_team_data()
    logger.info("Получено обращение для команды T2 по теме: %s", payload.topic)
    return ContactResponse(
        status="accepted",
        message=f"Спасибо, {payload.sender_name}! Ваше сообщение по теме «{payload.topic}» принято и передано капитану команды.",
        recipient=team.contact.captain_name,
    )
