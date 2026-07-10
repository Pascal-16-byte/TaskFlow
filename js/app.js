"use strict";

import taskManager from "./taskManager.js";
import ui from "./ui.js";
import { fetchSampleTasks, simulateSaveTasks } from "./api.js";
import { loadTasks, saveTasks, exportTasks, importTasks, loadTheme, saveTheme } from "./storage.js";
import { getStatisticsCards } from "./statistics.js";
import { filterTasks } from "./search.js";
import { debounce, downloadTextFile, throttle } from "./utils.js";

const app = {
  filters: {
    searchTerm: "",
    status: "all",
    priority: "all",
    categoryFilter: "",
    sortBy: "newest"
  },

  async init() {
    ui.cacheDom();
    ui.setTheme(loadTheme());
    this.bindEvents();
    this.restoreFromStorage();
    this.render();
    this.logCallApplyBindInsight();
    this.logIterationInsight();
    ui.appendLog("TaskFlow booted through ES modules. The browser resolved imports before executing app.js.", "Session 9");
    ui.appendLog("Class instances now back every task, and the singleton TaskManager coordinates updates.", "Session 6");
  },

  bindEvents() {
    ui.dom.form.addEventListener("submit", this.handleFormSubmit.bind(this));
    ui.dom.cancelEditButton.addEventListener("click", this.handleCancelEdit.bind(this));
    ui.dom.taskList.addEventListener("click", this.handleTaskListClick.bind(this));
    ui.dom.loadSampleButton.addEventListener("click", this.handleLoadSampleTasks.bind(this));
    ui.dom.runEventLoopDemoButton.addEventListener("click", this.runEventLoopDemo.bind(this));
    ui.dom.resetFiltersButton.addEventListener("click", this.handleResetFilters.bind(this));
    ui.dom.exportJsonButton.addEventListener("click", this.handleExportJson.bind(this));
    ui.dom.importJsonButton.addEventListener("click", () => ui.dom.importJsonInput.click());
    ui.dom.importJsonInput.addEventListener("change", this.handleImportJson.bind(this));
    ui.dom.themeToggle.addEventListener("click", this.handleThemeToggle.bind(this));
    ui.dom.clearAllButton.addEventListener("click", this.handleClearAll.bind(this));
    ui.dom.searchInput.addEventListener("input", debounce(this.handleSearchInput.bind(this), 260));
    ui.dom.statusFilter.addEventListener("change", this.handleFilterChange.bind(this));
    ui.dom.priorityFilter.addEventListener("change", this.handleFilterChange.bind(this));
    ui.dom.categoryFilter.addEventListener("input", debounce(this.handleFilterChange.bind(this), 220));
    ui.dom.sortBy.addEventListener("change", this.handleFilterChange.bind(this));
    window.addEventListener("scroll", throttle(this.handleWindowScroll.bind(this), 180));
  },

  render() {
    const allTasks = taskManager.getTasks();
    const visibleTasks = filterTasks(allTasks, this.filters);
    const counts = taskManager.getTaskCounts();
    const statisticsCards = getStatisticsCards(allTasks);

    ui.renderTasks(visibleTasks);
    ui.updateSummary(counts, visibleTasks.length);
    ui.renderStatistics(statisticsCards);
  },

  validateFormData(taskData) {
    if (!taskData.title) {
      throw new Error("Task title is required.");
    }

    if (!["low", "medium", "high"].includes(taskData.priority)) {
      throw new Error("Choose a valid priority.");
    }

    if (!["personal", "office"].includes(taskData.type)) {
      throw new Error("Choose a valid task type.");
    }

    if (taskData.dueDate) {
      const dateValue = new Date(taskData.dueDate);

      if (Number.isNaN(dateValue.getTime())) {
        throw new Error("Due date is invalid.");
      }
    }
  },

  restoreFromStorage() {
    try {
      const storedTasks = loadTasks();

      if (storedTasks.length) {
        taskManager.setTasks(storedTasks);
        ui.setStorageStatus("Storage restored");
        ui.appendLog("Local storage restored persisted tasks during initialization.", "Session 8");
      } else {
        ui.setStorageStatus("Storage ready");
      }
    } catch (error) {
      ui.setStorageStatus("Storage warning");
      ui.showToast(error.message, "warning");
    }
  },

  async persistTasks() {
    ui.toggleLoading(true);

    try {
      await simulateSaveTasks(taskManager.getTasks());
      saveTasks(taskManager.getTasks());
      ui.setStorageStatus("Saved locally");
      ui.appendLog("Async save completed, then localStorage wrote the serialized task array.", "Session 8");
    } catch (error) {
      ui.setStorageStatus("Save failed");
      ui.showToast(error.message, "error");
    } finally {
      ui.toggleLoading(false);
    }
  },

  async handleFormSubmit(event) {
    event.preventDefault();

    try {
      const formData = ui.readFormData();
      this.validateFormData(formData);

      if (formData.id) {
        taskManager.updateTask(formData.id, formData);
        ui.showToast("Task updated successfully.", "success");
      } else {
        taskManager.addTask(formData);
        ui.showToast("Task created successfully.", "success");
      }

      this.render();
      ui.resetForm();
      await this.persistTasks();
    } catch (error) {
      ui.showToast(error.message, "error");
    }
  },

  handleCancelEdit() {
    ui.resetForm();
    ui.showToast("Edit mode cancelled.", "warning");
  },

  async handleTaskListClick(event) {
    const actionButton = event.target.closest("[data-action]");

    if (!actionButton) {
      return;
    }

    const taskCard = actionButton.closest("[data-task-id]");

    if (!taskCard) {
      return;
    }

    const taskId = taskCard.dataset.taskId;
    const action = actionButton.dataset.action;

    try {
      if (action === "toggle") {
        taskManager.toggleTaskCompletion(taskId);
        ui.showToast("Task status updated.", "success");
      }

      if (action === "edit") {
        const task = taskManager.findTaskById(taskId);

        if (task) {
          ui.fillForm(task);
          ui.showToast("Task loaded into edit mode.", "info");
          return;
        }
      }

      if (action === "duplicate") {
        taskManager.duplicateTask(taskId);
        ui.showToast("Task duplicated with a new ID.", "success");
        ui.appendLog("Duplication used spread syntax, Object.assign(), structuredClone(), symbols, and a custom iterator-backed manager.", "Session 7");
      }

      if (action === "delete") {
        taskManager.deleteTask(taskId);
        ui.showToast("Task deleted.", "error");
      }

      this.render();
      await this.persistTasks();
    } catch (error) {
      ui.showToast(error.message, "error");
    }
  },

  async handleLoadSampleTasks() {
    ui.toggleLoading(true);
    ui.appendLog("Fetch started. The call stack scheduled network work and returned control to the browser.", "Session 5");

    try {
      const tasks = await fetchSampleTasks();
      taskManager.setTasks(tasks);
      this.render();
      ui.showToast("Sample tasks loaded.", "success");
      await this.persistTasks();
      ui.appendLog("Fetched JSON resolved into a Promise, then hydrated class instances through the task factory.", "Session 6");
    } catch (error) {
      ui.showToast(error.message, "error");
    } finally {
      ui.toggleLoading(false);
    }
  },

  handleSearchInput() {
    this.filters = ui.readFilters();
    this.render();
    ui.appendLog("Debounced search waited briefly before filtering tasks, reducing unnecessary renders.", "Session 9");
  },

  handleFilterChange() {
    this.filters = ui.readFilters();
    this.render();
  },

  handleResetFilters() {
    ui.resetFilters();
    this.filters = ui.readFilters();
    this.render();
    ui.showToast("Filters reset.", "info");
  },

  handleExportJson() {
    try {
      const payload = exportTasks(taskManager.getTasks());
      downloadTextFile("taskflow-export.json", payload);
      ui.showToast("Tasks exported as JSON.", "success");
    } catch (error) {
      ui.showToast(error.message, "error");
    }
  },

  async handleImportJson(event) {
    const [file] = event.target.files || [];

    ui.toggleLoading(true);

    try {
      const importedTaskInstances = await importTasks(file);
      taskManager.setTasks(importedTaskInstances);
      this.render();
      await this.persistTasks();
      ui.showToast("JSON imported successfully.", "success");
      ui.appendLog("Imported JSON was validated inside try/catch/finally before replacing app state.", "Session 8");
    } catch (error) {
      ui.showToast(error.message, "error");
    } finally {
      ui.toggleLoading(false);
      event.target.value = "";
    }
  },

  handleThemeToggle() {
    const isDark = !document.body.classList.contains("dark-mode");
    const nextTheme = isDark ? "dark" : "light";
    ui.setTheme(nextTheme);
    saveTheme(nextTheme);
    ui.showToast(`Switched to ${nextTheme} mode.`, "info");
  },

  async handleClearAll() {
    taskManager.clearAllTasks();
    this.render();
    ui.resetForm();
    await this.persistTasks();
    ui.showToast("All tasks cleared.", "warning");
  },

  handleWindowScroll() {
    document.body.classList.toggle("scrolled", window.scrollY > 24);
  },

  logIterationInsight() {
    const ids = [];

    for (const task of taskManager) {
      ids.push(task.id);
    }

    if (ids.length) {
      ui.appendLog(`Custom iterator walked tasks in insertion order: ${ids.join(", ")}.`, "Iterator");
    }
  },

  logCallApplyBindInsight() {
    const contextLogger = function contextLogger(prefix, suffix) {
      return `${prefix}${this.label}${suffix}`;
    };

    ui.appendLog(contextLogger.call({ label: " using call()" }, "Context switched", "."), "call()");
    ui.appendLog(contextLogger.apply({ label: " using apply()" }, ["Context switched", "."]), "apply()");
    ui.appendLog(contextLogger.bind({ label: " using bind()" }, "Context switched")("."), "bind()");
  },

  runEventLoopDemo() {
    ui.appendLog("Synchronous code starts first on the call stack.", "Call Stack");

    setTimeout(() => {
      ui.appendLog("setTimeout callback entered the callback queue and ran after microtasks finished.", "Macrotask");
    }, 0);

    Promise.resolve().then(() => {
      ui.appendLog("Promise callback ran from the microtask queue before the timeout callback.", "Microtask");
    });

    ui.appendLog("Synchronous scheduling finished.", "Call Stack");
  }
};

document.addEventListener("DOMContentLoaded", () => {
  app.init();
});
