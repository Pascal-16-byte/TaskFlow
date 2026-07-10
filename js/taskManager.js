"use strict";

import { createTaskInstance } from "./task.js";

const createIdGenerator = (prefix) => {
  let currentId = 0;

  return {
    next() {
      currentId += 1;
      return `${prefix}-${String(currentId).padStart(4, "0")}`;
    },
    syncFromTasks(tasks) {
      const maxId = tasks.reduce((highest, task) => {
        const numericValue = Number(String(task.id).split("-")[1] || 0);
        return numericValue > highest ? numericValue : highest;
      }, currentId);

      currentId = maxId;
    },
    getCount() {
      return currentId;
    }
  };
};

class TaskManager {
  constructor() {
    this.tasks = [];
    this.idGenerator = createIdGenerator("TF");
  }

  createTaskRecord(taskData) {
    const task = createTaskInstance({
      ...taskData,
      id: this.idGenerator.next(),
      completed: false
    });

    this.tasks.unshift(task);
    return task;
  }

  addTask(taskData) {
    return this.createTaskRecord(taskData);
  }

  updateTask(taskId, updates) {
    const task = this.findTaskById(taskId);

    if (!task) {
      throw new Error("Task not found for update.");
    }

    return task.update(updates);
  }

  deleteTask(taskId) {
    const originalLength = this.tasks.length;
    this.tasks = this.tasks.filter((task) => task.id !== taskId);
    return this.tasks.length !== originalLength;
  }

  duplicateTask(taskId) {
    const task = this.findTaskById(taskId);

    if (!task) {
      throw new Error("Task not found for duplication.");
    }

    const duplicate = createTaskInstance(task.cloneData(this.idGenerator.next()));
    this.tasks.unshift(duplicate);
    return duplicate;
  }

  toggleTaskCompletion(taskId) {
    const task = this.findTaskById(taskId);

    if (!task) {
      throw new Error("Task not found for completion toggle.");
    }

    return task.toggleComplete();
  }

  clearAllTasks() {
    this.tasks = [];
  }

  findTaskById(taskId) {
    return this.tasks.find((task) => task.id === taskId) || null;
  }

  setTasks(taskList) {
    this.tasks = taskList.map((taskItem) => createTaskInstance(taskItem));
    this.idGenerator.syncFromTasks(this.tasks);
    return this.getTasks();
  }

  getTasks() {
    return [...this.tasks];
  }

  toSerializable() {
    return this.tasks.map((task) => task.toJSON());
  }

  getTaskCounts() {
    const completed = this.tasks.filter((task) => task.completed).length;
    const highPriority = this.tasks.filter((task) => task.priority === "high").length;

    return {
      total: this.tasks.length,
      completed,
      remaining: this.tasks.length - completed,
      highPriority,
      completionRate: this.tasks.length ? Math.round((completed / this.tasks.length) * 100) : 0,
      generatedIds: this.idGenerator.getCount()
    };
  }

  [Symbol.iterator]() {
    let index = 0;
    const tasks = this.tasks;

    return {
      next() {
        if (index < tasks.length) {
          return {
            value: tasks[index++],
            done: false
          };
        }

        return {
          value: undefined,
          done: true
        };
      }
    };
  }
}

const taskManager = new TaskManager();

export default taskManager;
export { TaskManager };
