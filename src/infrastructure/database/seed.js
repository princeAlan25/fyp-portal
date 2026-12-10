const bcrypt = require('bcryptjs');
const env = require('../../config/env');
const { Option, Department, ProgramStaff } = require('./models');

async function seedDatabase() {
  const optionRows = [
    { optionCode: 'SD', optionName: 'Software Development' },
    { optionCode: 'NIT', optionName: 'Networking and Internet Technology' },
    { optionCode: 'CSA', optionName: 'Computer Systems and Architecture' },
    { optionCode: 'IM', optionName: 'Information Management' }
  ];

  for (const option of optionRows) {
    await Option.findOrCreate({ where: { optionCode: option.optionCode }, defaults: option });
  }

  const departmentRows = [
    { departmentCode: 'DIT-SD', departmentName: 'Software Development', optionCode: 'SD' },
    { departmentCode: 'DIT-NIT', departmentName: 'Networking and Internet Technology', optionCode: 'NIT' },
    { departmentCode: 'DIT-CSA', departmentName: 'Computer Systems and Architecture', optionCode: 'CSA' },
    { departmentCode: 'DIT-IM', departmentName: 'Information Management', optionCode: 'IM' }
  ];
  for (const department of departmentRows) {
    await Department.findOrCreate({ where: { departmentCode: department.departmentCode }, defaults: department });
  }

  if (await ProgramStaff.count() === 0) {
    await ProgramStaff.create({
      staffEmail: env.seedAdmin.email,
      fullName: env.seedAdmin.name,
      passwordHash: await bcrypt.hash(env.seedAdmin.password, 12),
      role: 'program'
    });
    console.log(`Seeded first program account: ${env.seedAdmin.email}`);
  }
}

module.exports = seedDatabase;
