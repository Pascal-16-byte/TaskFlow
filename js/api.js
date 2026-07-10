"use strict";

import { wait } from "./utils.js";

export const simulateSaveTasks = async (tasks) => {
  await wait(280);
  return structuredClone(tasks.map((task) => task.toJSON()));
};

export const fetchSampleTasks = async () => {
  await wait(360);

  const response = await fetch(new URL("../data/sampleTasks.json", import.meta.url));

  if (!response.ok) {
    throw new Error("Unable to fetch sample tasks.");
  }

  const tasks = await response.json();

  if (!Array.isArray(tasks)) {
    throw new Error("Sample task payload is invalid.");
  }

  return tasks;
};
