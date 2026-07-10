"use strict";

export const TASK_INTERNAL_ID = Symbol("taskInternalId");

let symbolCounter = 0;

const createSymbolToken = () => {
  symbolCounter += 1;
  return Symbol(`task-${symbolCounter}`);
};

class Task {
  constructor({
    id,
    title,
    description = "",
    priority = "medium",
    category = "",
    dueDate = "",
    completed = false,
    createdAt = new Date().toISOString(),
    updatedAt = new Date().toISOString(),
    type = "personal",
    context = ""
  }) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.priority = priority;
    this.category = category;
    this.dueDate = dueDate;
    this.completed = Boolean(completed);
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.type = type;
    this.context = context;
    this[TASK_INTERNAL_ID] = createSymbolToken();
  }

  toggleComplete() {
    this.completed = !this.completed;
    this.updatedAt = new Date().toISOString();
    return this;
  }

  update(updates) {
    this.title = updates.title;
    this.description = updates.description;
    this.priority = updates.priority;
    this.category = updates.category;
    this.dueDate = updates.dueDate;
    this.type = updates.type;
    this.context = updates.context;
    this.updatedAt = new Date().toISOString();
    return this;
  }

  cloneData(newId) {
    const shallowCopy = {
      ...this.toJSON(),
      id: newId,
      title: `${this.title} (Copy)`,
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const deepCopy = structuredClone(shallowCopy);
    return Object.assign({}, deepCopy);
  }

  getContextLabel() {
    return this.context || "No context";
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      priority: this.priority,
      category: this.category,
      dueDate: this.dueDate,
      completed: this.completed,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      type: this.type,
      context: this.context
    };
  }
}

export class PersonalTask extends Task {
  constructor(taskData) {
    super({
      ...taskData,
      type: "personal"
    });
  }

  getContextLabel() {
    return this.context || "Personal focus";
  }
}

export class OfficeTask extends Task {
  constructor(taskData) {
    super({
      ...taskData,
      type: "office"
    });
  }

  getContextLabel() {
    return this.context || "Office stream";
  }
}

export const createTaskInstance = (taskData) => {
  if ((taskData.type || "personal") === "office") {
    return new OfficeTask(taskData);
  }

  return new PersonalTask(taskData);
};

export { Task };
