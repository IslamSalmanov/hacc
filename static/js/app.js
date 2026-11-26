/**
 * Интерактивная логика сайта-визитки команды T2 («Волга.ТОП 2026»).
 * Обеспечивает:
 * - переключение светлой/темной темы;
 * - адаптивное мобильное меню;
 * - фильтрацию участников по специализации и проектов по статусу;
 * - модальные окна с детальным вкладом участников и архитектурой проектов;
 * - копирование контактов в буфер обмена;
 * - отправку формы обратной связи на REST API POST /api/contact.
 */

document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const burgerBtn = document.getElementById("burgerBtn");
  const mainNav = document.getElementById("mainNav");
  const toastEl = document.getElementById("toast");

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  // 1. Тема оформления (светлая / темная)
  const savedTheme = window.localStorage.getItem("t2_theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    root.setAttribute("data-theme", savedTheme);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") || "light";
      const next = current === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      window.localStorage.setItem("t2_theme", next);
      showToast(next === "dark" ? "Включена тёмная тема" : "Включена светлая тема");
    });
  }

  // 2. Мобильное меню
  if (burgerBtn && mainNav) {
    burgerBtn.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("is-open");
      burgerBtn.setAttribute("aria-expanded", String(isOpen));
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("is-open");
        burgerBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 3. Фильтрация участников команды по специализации
  const memberFilterButtons = document.querySelectorAll("[data-member-filter]");
  const memberCards = document.querySelectorAll("#membersGrid .member-card");

  memberFilterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-member-filter");
      memberFilterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      memberCards.forEach((card) => {
        const category = card.getAttribute("data-category");
        const visible = filter === "all" || category === filter;
        card.classList.toggle("is-hidden", !visible);
      });
    });
  });

  // 4. Фильтрация проектов по статусу
  const projectFilterButtons = document.querySelectorAll("[data-project-filter]");
  const projectCards = document.querySelectorAll("#projectsGrid .project-card");

  projectFilterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-project-filter");
      projectFilterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      projectCards.forEach((card) => {
        const status = card.getAttribute("data-status");
        const visible = filter === "all" || status === filter;
        card.classList.toggle("is-hidden", !visible);
      });
    });
  });

  // 5. Модальное окно деталей участника и проекта
  const modal = document.getElementById("detailModal");
  const modalKicker = document.getElementById("modalKicker");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const closeModalBtn = document.getElementById("closeModalBtn");

  function openModal(kicker, title, htmlContent) {
    if (!modal) return;
    modalKicker.textContent = kicker;
    modalTitle.textContent = title;
    modalBody.innerHTML = htmlContent;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  }

  if (closeModalBtn) {
    closeModalBtn.addEventListener("click", closeModal);
  }

  if (modal) {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeModal();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeModal();
    }
  });

  document.querySelectorAll(".open-member-modal").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.dataset.memberName || "";
      const role = btn.dataset.memberRole || "";
      const group = btn.dataset.memberGroup || "";
      const bio = btn.dataset.memberBio || "";
      const contribution = btn.dataset.memberContribution || "";
      const skills = btn.dataset.memberSkills || "";

      const html = `
        <p><strong>Роль:</strong> ${role}</p>
        <p><strong>Учебная группа:</strong> ${group}</p>
        <p><strong>Зона ответственности:</strong> ${bio}</p>
        <p><strong>Личный вклад в проект:</strong> ${contribution}</p>
        <p><strong>Ключевые технологии:</strong> ${skills}</p>
      `;
      openModal("Участник команды T2", name, html);
    });
  });

  document.querySelectorAll(".open-project-modal").forEach((btn) => {
    btn.addEventListener("click", () => {
      const title = btn.dataset.projectTitle || "";
      const status = btn.dataset.projectStatus || "";
      const summary = btn.dataset.projectSummary || "";
      const architecture = btn.dataset.projectArchitecture || "";
      const stack = btn.dataset.projectStack || "";
      const highlights = (btn.dataset.projectHighlights || "").split("||").filter(Boolean);

      const listItems = highlights.map((item) => `<li>${item}</li>`).join("");
      const html = `
        <p><strong>Статус:</strong> ${status}</p>
        <p>${summary}</p>
        <p><strong>Архитектура решения:</strong> ${architecture}</p>
        <p><strong>Технологический стек:</strong> ${stack}</p>
        <p><strong>Ключевые особенности:</strong></p>
        <ul>${listItems}</ul>
      `;
      openModal("Проект команды T2", title, html);
    });
  });

  // 6. Копирование контакта в буфер обмена
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy-text") || "";
      try {
        await navigator.clipboard.writeText(text);
        showToast(`Скопировано: ${text}`);
      } catch (_err) {
        showToast(`Контакт: ${text}`);
      }
    });
  });

  // 7. Отправка формы обратной связи через REST API
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");
  const submitBtn = document.getElementById("submitContactBtn");

  if (contactForm) {
    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      formStatus.textContent = "";
      formStatus.className = "form-status";

      const formData = new FormData(contactForm);
      const payload = {
        sender_name: String(formData.get("sender_name") || "").trim(),
        sender_contact: String(formData.get("sender_contact") || "").trim(),
        topic: String(formData.get("topic") || "").trim(),
        message: String(formData.get("message") || "").trim(),
      };

      if (payload.sender_name.length < 2 || payload.sender_contact.length < 3 || payload.message.length < 5) {
        formStatus.textContent = "Пожалуйста, заполните все поля корректно перед отправкой.";
        formStatus.classList.add("error");
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Отправка...";

      try {
        const response = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error("Ошибка валидации данных на сервере");
        }

        formStatus.textContent = data.message;
        formStatus.classList.add("success");
        contactForm.reset();
        showToast("Сообщение успешно отправлено");
      } catch (err) {
        formStatus.textContent = "Не удалось отправить сообщение. Проверьте заполнение полей и попробуйте снова.";
        formStatus.classList.add("error");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Отправить сообщение";
      }
    });
  }
});
