export const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@#$%^&+=!]).{8,}$/;
export const moneyRegex = /^\d+(\.\d{1,2})?$/;

export function validateRegister(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Name is required';
  if (!values.email.trim()) errors.email = 'Email is required';
  else if (!emailRegex.test(values.email)) errors.email = 'Enter a valid email';
  if (!values.password) errors.password = 'Password is required';
  else if (!strongPasswordRegex.test(values.password)) {
    errors.password = 'Use 8+ chars with uppercase, lowercase, number and special character';
  }
  if (!values.confirmPassword) errors.confirmPassword = 'Confirm password is required';
  else if (values.confirmPassword !== values.password) errors.confirmPassword = 'Passwords do not match';
  if (!values.role) errors.role = 'Role is required';
  return errors;
}

export function validateLogin(values) {
  const errors = {};
  if (!values.email.trim()) errors.email = 'Email is required';
  else if (!emailRegex.test(values.email)) errors.email = 'Enter a valid email';
  if (!values.password) errors.password = 'Password is required';
  if (!values.role) errors.role = 'Role is required';
  return errors;
}

export function validateCourse(values) {
  const errors = {};
  if (!values.title.trim()) errors.title = 'Title is required';
  if (!values.category.trim()) errors.category = 'Category is required';
  if (!values.level.trim()) errors.level = 'Level is required';
  if (!values.price.trim()) errors.price = 'Price is required';
  else if (!moneyRegex.test(values.price)) errors.price = 'Enter a valid price';
  if (!values.description.trim()) errors.description = 'Description is required';
  return errors;
}

export function validateModule(values) {
  const errors = {};
  if (!values.title.trim()) errors.title = 'Module title is required';
  return errors;
}

export function validateLesson(values) {
  const errors = {};
  if (!values.title.trim()) errors.title = 'Lesson title is required';
  if (!values.duration.trim()) errors.duration = 'Duration is required';
  return errors;
}

export function validateAssignment(values) {
  const errors = {};
  if (!values.title.trim()) errors.title = 'Assignment title is required';
  if (!values.deadline) errors.deadline = 'Deadline is required';
  if (!values.instructions.trim()) errors.instructions = 'Instructions are required';
  return errors;
}

export function validateSubmission(values) {
  const errors = {};
  if (!values.submissionText.trim()) errors.submissionText = 'Submission text is required';
  return errors;
}

export function validateReview(values) {
  const errors = {};
  if (!values.feedback.trim()) errors.feedback = 'Feedback is required';
  if (values.grade === '' || values.grade === null || values.grade === undefined) errors.grade = 'Grade is required';
  else if (Number(values.grade) < 0 || Number(values.grade) > 100) errors.grade = 'Grade must be between 0 and 100';
  return errors;
}
