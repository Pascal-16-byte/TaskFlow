"use strict";

import { TASK_INTERNAL_ID } from "./task.js";
import { escapeHtml, createTimestamp, formatDate, capitalize, priorityLabelMap } from "./utils.js";

const createTaskCardMarkup = (task) => {
  const completedClassName = task.completed ? " task-card--completed" : "";
  const safeTitle = escapeHtml(task.title);
  const safeId = escapeHtml(task.id);
  const safeDescription = escapeHtml(task.description || "No description provided yet.");
  const safeCategory = escapeHtml(task.category || "Uncategorized");
  const safeContext = escapeHtml(task.getContextLabel());
  const symbolDescription = escapeHtml(String(task[TASK_INTERNAL_ID]).replace("Symbol(", "").replace(")", ""));

  return [
    `<article class="task-card${completedClassName}" data-task-id="${safeId}">`,
    '  <div class="task-card__top">',
    '    <div class="task-card__title-group">',
    `      <h3>${safeTitle}</h3>`,
    `      <p class="task-card__subtitle">${safeId} • ${escapeHtml(capitalize(task.type))}Task • ${symbolDescription}</p>`,
    "    </div>",
    `    <span class="pill pill--priority-${task.priority}">${priorityLabelMap[task.priority]}</span>`,
    "  </div>",
    `  <p class="task-card__description">${safeDescription}</p>`,
    '  <div class="task-card__meta">',
    `    <span class="pill pill--neutral">Category: ${safeCategory}</span>`,
    `    <span class="pill pill--neutral">Due: ${formatDate(task.dueDate)}</span>`,
    `    <span class="pill pill--neutral">Status: ${task.completed ? "Completed" : "Open"}</span>`,
    `    <span class="pill pill--type">Context: ${safeContext}</span>`,
    "  </div>",
    '  <div class="task-card__actions">',
    `    <button class="btn btn--ghost btn--small" type="button" data-action="toggle">${task.completed ? "Mark Open" : "Complete"}</button>`,
    '    <button class="btn btn--ghost btn--small" type="button" data-action="edit">Edit</button>',
    '    <button class="btn btn--ghost btn--small" type="button" data-action="duplicate">Duplicate</button>',
    '    <button class="btn btn--ghost btn--small" type="button" data-action="delete">Delete</button>',
    "  </div>",
    "</article>"
  ].join("");
};

class UI {
  constructor() {
    this.dom = {};
  }

  cacheDom() {
    this.dom.body = document.body;
    this.dom.form = document.getElementById("taskForm");
    this.dom.taskId = document.getElementById("taskId");
    this.dom.taskTitle = document.getElementById("taskTitle");
    this.dom.taskDescription = document.getElementById("taskDescription");
    this.dom.taskPriority = document.getElementById("taskPriority");
    this.dom.taskCategory = document.getElementById("taskCategory");
    this.dom.taskDueDate = document.getElementById("taskDueDate");
    this.dom.taskType = document.getElementById("taskType");
    this.dom.taskContext = document.getElementById("taskContext");
    this.dom.taskList = document.getElementById("taskList");
    this.dom.emptyState = document.getElementById("emptyState");
    this.dom.totalTasksCount = document.getElementById("totalTasksCount");
    this.dom.completedTasksCount = document.getElementById("completedTasksCount");
    this.dom.highPriorityCount = document.getElementById("highPriorityCount");
    this.dom.completionRate = document.getElementById("completionRate");
    this.dom.taskCountBadge = document.getElementById("taskCountBadge");
    this.dom.visibleTaskCountBadge = document.getElementById("visibleTaskCountBadge");
    this.dom.formModeBadge = document.getElementById("formModeBadge");
    this.dom.submitTaskButton = document.getElementById("submitTaskButton");
    this.dom.cancelEditButton = document.getElementById("cancelEditButton");
    this.dom.loadSampleButton = document.getElementById("loadSampleButton");
    this.dom.clearAllButton = document.getElementById("clearAllButton");
    this.dom.loadingIndicator = document.getElementById("loadingIndicator");
    this.dom.executionLog = document.getElementById("executionLog");
    this.dom.runEventLoopDemoButton = document.getElementById("runEventLoopDemoButton");
    this.dom.toastRegion = document.getElementById("toastRegion");
    this.dom.searchInput = document.getElementById("searchInput");
    this.dom.statusFilter = document.getElementById("statusFilter");
    this.dom.priorityFilter = document.getElementById("priorityFilter");
    this.dom.categoryFilter = document.getElementById("categoryFilter");
    this.dom.sortBy = document.getElementById("sortBy");
    this.dom.resetFiltersButton = document.getElementById("resetFiltersButton");
    this.dom.exportJsonButton = document.getElementById("exportJsonButton");
    this.dom.importJsonButton = document.getElementById("importJsonButton");
    this.dom.importJsonInput = document.getElementById("importJsonInput");
    this.dom.themeToggle = document.getElementById("themeToggle");
    this.dom.themeToggleLabel = document.getElementById("themeToggleLabel");
    this.dom.statsGrid = document.getElementById("statsGrid");
    this.dom.storageStatusBadge = document.getElementById("storageStatusBadge");
  }

  renderTasks(tasks) {
    if (!tasks.length) {
      this.dom.taskList.innerHTML = this.dom.emptyState.outerHTML;
      return;
    }

    this.dom.taskList.innerHTML = tasks.map(createTaskCardMarkup).join("");
  }

  renderStatistics(cards) {
    this.dom.statsGrid.innerHTML = cards.map((card) => [
      '<article class="stat-card">',
      `  <span class="stat-card__label">${escapeHtml(card.label)}</span>`,
      `  <p class="stat-card__value">${escapeHtml(card.value)}</p>`,
      "</article>"
    ].join("")).join("");
  }

  updateSummary(summary, visibleCount) {
    this.dom.totalTasksCount.textContent = String(summary.total);
    this.dom.completedTasksCount.textContent = String(summary.completed);
    this.dom.highPriorityCount.textContent = String(summary.highPriority);
    this.dom.completionRate.textContent = `${summary.completionRate}%`;
    this.dom.taskCountBadge.textContent = summary.total === 1 ? "1 task" : `${summary.total} tasks`;
    this.dom.visibleTaskCountBadge.textContent = visibleCount === 1 ? "1 visible" : `${visibleCount} visible`;
  }

  readFormData() {
    return {
      id: this.dom.taskId.value.trim(),
      title: this.dom.taskTitle.value.trim(),
      description: this.dom.taskDescription.value.trim(),
      priority: this.dom.taskPriority.value,
      category: this.dom.taskCategory.value.trim(),
      dueDate: this.dom.taskDueDate.value,
      type: this.dom.taskType.value,
      context: this.dom.taskContext.value.trim()
    };
  }

  readFilters() {
    return {
      searchTerm: this.dom.searchInput.value,
      status: this.dom.statusFilter.value,
      priority: this.dom.priorityFilter.value,
      categoryFilter: this.dom.categoryFilter.value,
      sortBy: this.dom.sortBy.value
    };
  }

  fillForm(task) {
    this.dom.taskId.value = task.id;
    this.dom.taskTitle.value = task.title;
    this.dom.taskDescription.value = task.description;
    this.dom.taskPriority.value = task.priority;
    this.dom.taskCategory.value = task.category;
    this.dom.taskDueDate.value = task.dueDate;
    this.dom.taskType.value = task.type;
    this.dom.taskContext.value = task.context;
    this.dom.submitTaskButton.textContent = "Update Task";
    this.dom.formModeBadge.textContent = "Edit mode";
    this.dom.cancelEditButton.hidden = false;
  }

  resetForm() {
    this.dom.form.reset();
    this.dom.taskId.value = "";
    this.dom.taskPriority.value = "medium";
    this.dom.taskType.value = "personal";
    this.dom.submitTaskButton.textContent = "Add Task";
    this.dom.formModeBadge.textContent = "Create mode";
    this.dom.cancelEditButton.hidden = true;
  }

  resetFilters() {
    this.dom.searchInput.value = "";
    this.dom.statusFilter.value = "all";
    this.dom.priorityFilter.value = "all";
    this.dom.categoryFilter.value = "";
    this.dom.sortBy.value = "newest";
  }

  toggleLoading(isVisible) {
    this.dom.loadingIndicator.hidden = !isVisible;
  }

  setTheme(themeName) {
    this.dom.body.classList.toggle("dark-mode", themeName === "dark");
    this.dom.themeToggle.setAttribute("aria-pressed", String(themeName === "dark"));
    this.dom.themeToggleLabel.textContent = themeName === "dark" ? "Light mode" : "Dark mode";
  }

  setStorageStatus(message) {
    this.dom.storageStatusBadge.textContent = message;
  }

  appendLog(message, label = "Runtime") {
    const emptyMessage = this.dom.executionLog.querySelector(".execution-log__empty");

    if (emptyMessage) {
      emptyMessage.remove();
    }

    const entry = document.createElement("article");
    entry.className = "log-entry";
    entry.innerHTML = [
      `<span class="log-entry__label">${escapeHtml(label)}</span>`,
      `<p class="log-entry__message">${escapeHtml(message)} <code>@ ${createTimestamp()}</code></p>`
    ].join("");

    this.dom.executionLog.prepend(entry);
  }

  showToast(message, type = "success") {
    const toast = document.createElement("article");
    toast.className = `toast toast--${type}`;
    toast.innerHTML = `<strong>${escapeHtml(capitalize(type))}:</strong> ${escapeHtml(message)}`;
    this.dom.toastRegion.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 2800);
  }
}

const ui = new UI();

export default ui;
