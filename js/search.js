"use strict";

import { normalizeText, priorityWeightMap } from "./utils.js";

const matchesSearch = (task, query) => {
  if (!query) {
    return true;
  }

  const haystack = [
    task.title,
    task.description,
    task.category,
    task.context,
    task.type
  ].map(normalizeText).join(" ");

  return haystack.includes(query);
};

const matchesStatus = (task, status) => {
  if (status === "all") {
    return true;
  }

  if (status === "completed") {
    return task.completed;
  }

  return !task.completed;
};

const matchesPriority = (task, priority) => priority === "all" ? true : task.priority === priority;

const matchesCategory = (task, categoryFilter) => {
  if (!categoryFilter) {
    return true;
  }

  return normalizeText(task.category).includes(categoryFilter);
};

const sortTasks = (tasks, sortBy) => {
  const sorted = [...tasks];

  if (sortBy === "oldest") {
    sorted.sort((first, second) => new Date(first.createdAt) - new Date(second.createdAt));
  }

  if (sortBy === "priority") {
    sorted.sort((first, second) => priorityWeightMap[second.priority] - priorityWeightMap[first.priority]);
  }

  if (sortBy === "dueDate") {
    sorted.sort((first, second) => {
      if (!first.dueDate && !second.dueDate) {
        return 0;
      }

      if (!first.dueDate) {
        return 1;
      }

      if (!second.dueDate) {
        return -1;
      }

      return new Date(first.dueDate) - new Date(second.dueDate);
    });
  }

  if (sortBy === "newest") {
    sorted.sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt));
  }

  return sorted;
};

export const filterTasks = (tasks, filters) => {
  const searchQuery = normalizeText(filters.searchTerm);
  const categoryFilter = normalizeText(filters.categoryFilter);

  const filtered = tasks.filter((task) => (
    matchesSearch(task, searchQuery)
    && matchesStatus(task, filters.status)
    && matchesPriority(task, filters.priority)
    && matchesCategory(task, categoryFilter)
  ));

  return sortTasks(filtered, filters.sortBy);
};
