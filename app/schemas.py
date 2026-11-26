"""Pydantic-схемы для валидации структурированных данных команды T2 и API-запросов."""

from typing import List, Literal, Optional
from pydantic import BaseModel, Field


class PrincipleItem(BaseModel):
    title: str
    description: str


class ContactInfo(BaseModel):
    captain_name: str
    role_label: str
    email: str
    VK: Optional[str] = None
    telegram: Optional[str] = None
    repository_url: str
    repository_label: str


class TeamMember(BaseModel):
    id: str
    full_name: str
    short_name: str
    is_captain: bool = False
    role: str
    filter_category: Literal["backend", "frontend", "devops"]
    group: str
    avatar: str
    skills: List[str]
    contact_label: str
    bio: str
    contribution: str


class TeamData(BaseModel):
    team_name: str
    team_full_name: str
    motto: str
    hackathon: str
    university: str
    city: str
    year: int
    logo_path: str
    about: List[str]
    principles: List[PrincipleItem]
    contact: ContactInfo
    members: List[TeamMember]


class SkillItem(BaseModel):
    name: str
    level: int = Field(ge=0, le=100)
    usage: str


class SkillCategory(BaseModel):
    id: str
    title: str
    subtitle: str
    items: List[SkillItem]


class SkillsData(BaseModel):
    categories: List[SkillCategory]


class ProjectItem(BaseModel):
    id: str
    title: str
    status: Literal["completed", "idea"]
    status_label: str
    period: str
    summary: str
    stack: List[str]
    architecture: str
    highlights: List[str]


class ProjectsData(BaseModel):
    projects: List[ProjectItem]


class ContactMessage(BaseModel):
    sender_name: str = Field(min_length=2, max_length=100, description="Имя отправителя")
    sender_contact: str = Field(min_length=3, max_length=120, description="Email или Telegram для ответа")
    topic: str = Field(min_length=2, max_length=120, description="Тема обращения")
    message: str = Field(min_length=5, max_length=1500, description="Текст сообщения")


class ContactResponse(BaseModel):
    status: str
    message: str
    recipient: str
