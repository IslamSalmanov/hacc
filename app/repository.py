"""Слой доступа к данным: загрузка и валидация JSON-файлов из каталога data/."""

import json
from functools import lru_cache
from pathlib import Path
from app.schemas import TeamData, SkillsData, ProjectsData

DATA_DIR = Path(__file__).resolve().parent.parent / "data"


def _read_json(filename: str) -> dict:
    file_path = DATA_DIR / filename
    with file_path.open("r", encoding="utf-8") as file:
        return json.load(file)


@lru_cache(maxsize=1)
def get_team_data() -> TeamData:
    """Возвращает провалидированные данные о команде T2 и всех участниках."""
    return TeamData.model_validate(_read_json("team.json"))


@lru_cache(maxsize=1)
def get_skills_data() -> SkillsData:
    """Возвращает провалидированные навыки команды по категориям."""
    return SkillsData.model_validate(_read_json("skills.json"))


@lru_cache(maxsize=1)
def get_projects_data() -> ProjectsData:
    """Возвращает провалидированный список проектов и идей команды."""
    return ProjectsData.model_validate(_read_json("projects.json"))
