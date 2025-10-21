module.exports = {
  VALIDATION: {
    REQUIRED_FIELD: 'Required field missing',
    INVALID_EMAIL: 'Valid email is required',
  },
  GENERIC: {
    SERVER_ERROR: 'An unexpected error occurred',
    UNAUTHORIZED: 'Please provide valid token',
    FORBIDDEN: 'You do not have permission to perform this action',
    PAGE_NOT_FOUND: 'Page not found',
    INTERNAL_ERROR: 'Internal Server Error',
  },
  DATABASE: {
    CONNECTION_ERROR: 'Unable to connect to the database. Please try again later.',
    CONSTRAINT_VIOLATION_ERROR: 'Data integrity violation occurred. Please check the input and try again.',
    FOREIGN_KEY_CONSTRAINT_ERROR: 'Foreign key constraint violation. Please check the referenced data.',
    UNEXPECTED_DB_ERROR: 'An unexpected Database error occurred while processing your request.',
  },
  POST: {
    CREATED: 'Post created successfully',
    UPDATED: 'Post updated successfully',
    DELETED: 'Post deleted successfully',
    FETCHED: 'Post fetched successfully',
  },
};
