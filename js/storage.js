"use strict";

import { createTaskInstance } from "./task.js";
import { safeJsonParse } from "./utils.js";

const STORAGE_KEY = "taskflow.tasks";
const THEME_KEY = "taskflow.theme";

const validateTaskShape = (task) => {
  if (!task || typeof task !== "object") {
    throw new Error("Imported task must be an object.");
  }

  if (!String(task.title || "").trim()) {
    throw new Error("Every task must include a title.");
  }

  return true;
};

export const saveTasks = (tasks) => {
  try {
    const payload = JSON.stringify(tasks.map((task) => task.toJSON()));
    localStorage.setItem(STORAGE_KEY, payload);
    return true;
  } catch (error) {
    throw new Error(`Unable to save tasks: ${error.message}`);
  }
};

export const loadTasks = () => {
  try {
    const rawValue = localStorage.getItem(STORAGE_KEY);

    if (!rawValue) {
      return [];
    }

    const parsed = safeJsonParse(rawValue, []);

    if (!Array.isArray(parsed)) {
      throw new Error("Stored task data is not a valid array.");
    }

    parsed.forEach(validateTaskShape);

    return parsed.map((task) => createTaskInstance(task));
  } catch (error) {
    throw new Error(`Unable to load tasks: ${error.message}`);
  }
};

export const exportTasks = (tasks) => JSON.stringify(tasks.map((task) => task.toJSON()), null, 2);

export const importTasks = async (file) => {
  if (!file) {
    throw new Error("Please choose a JSON file to import.");
  }

  const text = await file.text();
  const parsed = safeJsonParse(text);

  if (!Array.isArray(parsed)) {
    throw new Error("Imported JSON must be an array of tasks.");
  }

  parsed.forEach(validateTaskShape);
  return parsed.map((task) => createTaskInstance(task));
};

export const saveTheme = (themeName) => {
  localStorage.setItem(THEME_KEY, themeName);
};

export const loadTheme = () => localStorage.getItem(THEME_KEY) || "light";
