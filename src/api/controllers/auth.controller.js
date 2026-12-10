const authService = require('../../application/services/auth.service');
const asyncHandler = require('../../shared/utils/async-handler');

const register = asyncHandler(async (req, res) => {
  const user = await authService.registerStudent(req.body);
  req.session.user = user;
  res.status(201).json({ success: true, message: 'Student account created.', data: { user } });
});

const login = asyncHandler(async (req, res) => {
  const user = await authService.login(req.body.identity, req.body.password);
  req.session.user = user;
  res.json({ success: true, message: 'Signed in successfully.', data: { user } });
});

const logout = asyncHandler(async (req, res) => {
  await new Promise((resolve, reject) => req.session.destroy((error) => error ? reject(error) : resolve()));
  res.clearCookie('fyp.sid');
  res.json({ success: true, message: 'Signed out.' });
});

const me = (req, res) => res.json({ success: true, data: { user: req.user || null } });

module.exports = { register, login, logout, me };
