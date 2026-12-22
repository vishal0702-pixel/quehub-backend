const validator = require('validator');

const validate = (data) => {
  if (!data || typeof data !== 'object') {
    throw new Error('Request body is required');
  }

  const mandatoryFields = ['firstname', 'password', 'emailID'];
  const hasAll = mandatoryFields.every(
    (k) => typeof data[k] === 'string' && data[k].trim().length > 0
  );

  if (!hasAll) {
    throw new Error('Name, email, and password are required');
  }

  const firstname = data.firstname.trim();
  if (firstname.length < 2 || firstname.length > 50) {
    throw new Error('Name must be between 2 and 50 characters');
  }

  if (!validator.isEmail(data.emailID.trim())) {
    throw new Error('Please enter a valid email address');
  }

  if (
    !validator.isStrongPassword(data.password, {
      minLength: 8,
      minLowercase: 1,
      minUppercase: 1,
      minNumbers: 1,
      minSymbols: 1,
    })
  ) {
    throw new Error(
      'Password must be at least 8 characters with uppercase, lowercase, a number, and a symbol'
    );
  }
};

module.exports = validate;
