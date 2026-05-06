class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
    this.status = 400;
  }
}

function isBlank(value) {
  return value === undefined || value === null || String(value).trim() === '';
}

function parseDateInput(value, fieldName, required = false) {
  if (isBlank(value)) {
    if (required) {
      throw new ValidationError(`${fieldName} is required.`);
    }
    return null;
  }

  const normalized = String(value).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized)) {
    throw new ValidationError(`${fieldName} must be a valid date in YYYY-MM-DD format.`);
  }

  const [year, month, day] = normalized.split('-').map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  if (
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() + 1 !== month ||
    utcDate.getUTCDate() !== day
  ) {
    throw new ValidationError(`${fieldName} must be a real calendar date.`);
  }

  return normalized;
}

function parseDateTimeLocalInput(value, fieldName, required = false) {
  if (isBlank(value)) {
    if (required) {
      throw new ValidationError(`${fieldName} is required.`);
    }
    return null;
  }

  const normalized = String(value).trim();
  const match = normalized.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
  if (!match) {
    throw new ValidationError(`${fieldName} must be a valid local datetime in YYYY-MM-DDTHH:mm format.`);
  }

  const [, y, mo, d, h, mi] = match;
  const year = Number(y);
  const month = Number(mo);
  const day = Number(d);
  const hour = Number(h);
  const minute = Number(mi);

  const date = new Date(year, month - 1, day, hour, minute);
  const isSameDateTime =
    !Number.isNaN(date.getTime()) &&
    date.getFullYear() === year &&
    date.getMonth() + 1 === month &&
    date.getDate() === day &&
    date.getHours() === hour &&
    date.getMinutes() === minute;

  if (!isSameDateTime) {
    throw new ValidationError(`${fieldName} must be a valid datetime value.`);
  }

  return normalized;
}

module.exports = {
  ValidationError,
  parseDateInput,
  parseDateTimeLocalInput,
};
