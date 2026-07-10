"use strict";

export const priorityLabelMap = {
  low: "Low Priority",
  medium: "Medium Priority",
  high: "High Priority"
};

export const priorityWeightMap = {
  high: 3,
  medium: 2,
  low: 1
};

export const escapeHtml = (value) => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#39;");

export const formatDate = (dateString) => {
  if (!dateString) {
    return "No due date";
  }

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(date);
};

export const capitalize = (value) => {
  if (!value) {
    return "";
  }

  return value.charAt(0).toUpperCase() + value.slice(1);
};

export const createTimestamp = () => new Date().toLocaleTimeString("en-US", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit"
});

export const wait = (duration) => new Promise((resolve) => {
  setTimeout(resolve, duration);
});

export const debounce = (callback, delay = 250) => {
  let timeoutId = null;

  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      callback(...args);
    }, delay);
  };
};

export const throttle = (callback, delay = 180) => {
  let isWaiting = false;
  let queuedArgs = null;

  const execute = (args) => {
    callback(...args);
    isWaiting = true;

    setTimeout(() => {
      isWaiting = false;

      if (queuedArgs) {
        const nextArgs = queuedArgs;
        queuedArgs = null;
        execute(nextArgs);
      }
    }, delay);
  };

  return (...args) => {
    if (isWaiting) {
      queuedArgs = args;
      return;
    }

    execute(args);
  };
};

export const downloadTextFile = (filename, text, mimeType = "application/json") => {
  const blob = new Blob([text], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = filename;
  anchor.click();

  URL.revokeObjectURL(url);
};

export const safeJsonParse = (value, fallback = null) => {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

export const normalizeText = (value) => String(value || "").trim().toLowerCase();

export const getTodayKey = () => new Date().toISOString().slice(0, 10);
