const PROJECT_STATUS = Object.freeze({
  DRAFT: 'DRAFT',
  SUBMITTED: 'SUBMITTED',
  UNDER_REVIEW: 'UNDER_REVIEW',
  ASSIGNED: 'ASSIGNED',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  COMPLETED: 'COMPLETED'
});

const STATUS_LABELS = Object.freeze({
  DRAFT: 'Draft',
  SUBMITTED: 'Submitted',
  UNDER_REVIEW: 'Under review',
  ASSIGNED: 'Supervisor assigned',
  APPROVED: 'Approved',
  REJECTED: 'Needs revision',
  COMPLETED: 'Completed'
});

module.exports = { PROJECT_STATUS, STATUS_LABELS };
