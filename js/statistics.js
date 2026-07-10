"use strict";

import { getTodayKey } from "./utils.js";

export const buildStatistics = (tasks) => {
  const todayKey = getTodayKey();

  return tasks.reduce((summary, task) => {
    summary.total += 1;

    if (task.completed) {
      summary.completed += 1;
    } else {
      summary.open += 1;
    }

    if (task.priority === "high") {
      summary.highPriority += 1;
    }

    if ((task.type || "personal") === "office") {
      summary.office += 1;
    } else {
      summary.personal += 1;
    }

    if (task.dueDate && task.dueDate <= todayKey && !task.completed) {
      summary.overdue += 1;
    }

    return summary;
  }, {
    total: 0,
    completed: 0,
    open: 0,
    highPriority: 0,
    office: 0,
    personal: 0,
    overdue: 0
  });
};

export const getStatisticsCards = (tasks) => {
  const summary = buildStatistics(tasks);
  const completionRate = summary.total ? Math.round((summary.completed / summary.total) * 100) : 0;

  return [
    { label: "Open Tasks", value: String(summary.open) },
    { label: "Completed Tasks", value: String(summary.completed) },
    { label: "Overdue Tasks", value: String(summary.overdue) },
    { label: "High Priority", value: String(summary.highPriority) },
    { label: "Personal Tasks", value: String(summary.personal) },
    { label: "Office Tasks", value: String(summary.office) },
    { label: "Completion Rate", value: `${completionRate}%` },
    { label: "Task Balance", value: summary.total ? `${summary.open}/${summary.total}` : "0/0" }
  ];
};
