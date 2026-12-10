const { STATUS_LABELS } = require('../constants/project-status');

function statusLabel(status) {
  return STATUS_LABELS[status] || status;
}

function initials(firstName = '', lastName = '') {
  return `${firstName.trim().charAt(0)}${lastName.trim().charAt(0)}`.toUpperCase() || 'U';
}

module.exports = { statusLabel, initials };
