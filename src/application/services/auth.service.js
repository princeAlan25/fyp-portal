const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const HttpError = require('../../shared/utils/http-error');
const ROLES = require('../../shared/constants/roles');
const { Student, Supervisor, ProgramStaff, Option } = require('../../infrastructure/database/models');

function presentUser(record, role) {
  if (role === ROLES.STUDENT) {
    return {
      role,
      identifier: record.studentRegNumber,
      displayName: `${record.studentFirstName} ${record.studentLastName}`,
      email: record.studentEmail,
      optionCode: record.optionCode
    };
  }
  if (role === ROLES.SUPERVISOR) {
    return {
      role,
      identifier: record.supervisorEmail,
      displayName: `${record.supervisorFirstName} ${record.supervisorLastName}`,
      email: record.supervisorEmail
    };
  }
  return { role: ROLES.PROGRAM, identifier: record.staffEmail, displayName: record.fullName, email: record.staffEmail };
}

async function registerStudent(input) {
  const required = ['studentRegNumber', 'studentFirstName', 'studentLastName', 'studentGender', 'studentEmail', 'studentPhoneNumber', 'optionCode', 'password'];
  for (const key of required) {
    if (!String(input[key] || '').trim()) throw new HttpError(400, `${key} is required.`);
  }
  if (String(input.password).length < 8) throw new HttpError(400, 'Password must contain at least 8 characters.');
  if (!['Male', 'Female', 'Other', 'Prefer not to say'].includes(input.studentGender)) throw new HttpError(400, 'Choose a valid gender option.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(input.studentEmail).trim())) throw new HttpError(400, 'Enter a valid email address.');
  const option = await Option.findByPk(String(input.optionCode).trim());
  if (!option) throw new HttpError(400, 'Choose a valid study option.');

  const registrationNumber = String(input.studentRegNumber).trim().toUpperCase();
  const email = String(input.studentEmail).trim().toLowerCase();
  const phone = String(input.studentPhoneNumber).trim();
  const existing = await Student.findOne({
    where: { [Op.or]: [{ studentRegNumber: registrationNumber }, { studentEmail: email }, { studentPhoneNumber: phone }] }
  });
  if (existing) throw new HttpError(409, 'A student account already uses that registration number, email, or phone number.');

  const student = await Student.create({
    studentRegNumber: registrationNumber,
    studentFirstName: String(input.studentFirstName).trim(),
    studentLastName: String(input.studentLastName).trim(),
    studentGender: input.studentGender,
    studentEmail: email,
    studentPhoneNumber: phone,
    optionCode: option.optionCode,
    passwordHash: await bcrypt.hash(String(input.password), 12)
  });
  return presentUser(student, ROLES.STUDENT);
}

async function login(identity, password) {
  const key = String(identity || '').trim();
  if (!key || !password) throw new HttpError(400, 'Enter your registration number or email and password.');

  let record = await Student.findOne({
    where: { [Op.or]: [{ studentRegNumber: key.toUpperCase() }, { studentEmail: key.toLowerCase() }] }
  });
  let role = ROLES.STUDENT;
  if (!record) {
    record = await Supervisor.findByPk(key.toLowerCase());
    role = ROLES.SUPERVISOR;
  }
  if (!record) {
    record = await ProgramStaff.findByPk(key.toLowerCase());
    role = ROLES.PROGRAM;
  }
  if (!record || !(await bcrypt.compare(String(password), record.passwordHash))) {
    throw new HttpError(401, 'The sign-in details are not correct.');
  }
  return presentUser(record, role);
}

module.exports = { registerStudent, login };
