-- RP Musanze FYP Portal database schema
-- Sequelize also creates these tables automatically on first start.
CREATE DATABASE IF NOT EXISTS FYP CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE FYP;

CREATE TABLE IF NOT EXISTS `Option` (
  optionCode VARCHAR(20) NOT NULL,
  optionName VARCHAR(120) NOT NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  PRIMARY KEY (optionCode),
  UNIQUE KEY uq_option_name (optionName)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Student (
  studentRegNumber VARCHAR(30) NOT NULL,
  studentFirstName VARCHAR(80) NOT NULL,
  studentLastName VARCHAR(80) NOT NULL,
  studentGender ENUM('Male','Female','Other','Prefer not to say') NOT NULL,
  studentEmail VARCHAR(160) NOT NULL,
  studentPhoneNumber VARCHAR(30) NOT NULL,
  passwordHash VARCHAR(255) NOT NULL,
  optionCode VARCHAR(20) NOT NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  PRIMARY KEY (studentRegNumber),
  UNIQUE KEY uq_student_email (studentEmail),
  UNIQUE KEY uq_student_phone (studentPhoneNumber),
  CONSTRAINT fk_student_option FOREIGN KEY (optionCode) REFERENCES `Option` (optionCode)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Department (
  departmentCode VARCHAR(20) NOT NULL,
  departmentName VARCHAR(120) NOT NULL,
  optionCode VARCHAR(20) NOT NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  PRIMARY KEY (departmentCode),
  CONSTRAINT fk_department_option FOREIGN KEY (optionCode) REFERENCES `Option` (optionCode)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Project (
  projectCode VARCHAR(40) NOT NULL,
  projectName VARCHAR(180) NOT NULL,
  projectProblems LONGTEXT NOT NULL,
  projectSolutions LONGTEXT NOT NULL,
  projectAbstract LONGTEXT NOT NULL,
  projectDissertation VARCHAR(255) NULL,
  projectSourceCodes VARCHAR(255) NULL,
  optionCode VARCHAR(20) NOT NULL,
  studentRegNumber VARCHAR(30) NOT NULL,
  status ENUM('DRAFT','SUBMITTED','UNDER_REVIEW','ASSIGNED','APPROVED','REJECTED','COMPLETED') NOT NULL DEFAULT 'DRAFT',
  reviewNotes TEXT NULL,
  submittedAt DATETIME NULL,
  approvedAt DATETIME NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  PRIMARY KEY (projectCode),
  CONSTRAINT fk_project_option FOREIGN KEY (optionCode) REFERENCES `Option` (optionCode),
  CONSTRAINT fk_project_student FOREIGN KEY (studentRegNumber) REFERENCES Student (studentRegNumber)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Supervisor (
  supervisorEmail VARCHAR(160) NOT NULL,
  supervisorFirstName VARCHAR(80) NOT NULL,
  supervisorLastName VARCHAR(80) NOT NULL,
  supervisorPhoneNumber VARCHAR(30) NOT NULL,
  passwordHash VARCHAR(255) NOT NULL,
  projectCode VARCHAR(40) NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  PRIMARY KEY (supervisorEmail),
  UNIQUE KEY uq_supervisor_project (projectCode),
  CONSTRAINT fk_supervisor_project FOREIGN KEY (projectCode) REFERENCES Project (projectCode) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ProgramStaff (
  staffEmail VARCHAR(160) NOT NULL,
  fullName VARCHAR(140) NOT NULL,
  passwordHash VARCHAR(255) NOT NULL,
  role VARCHAR(30) NOT NULL DEFAULT 'program',
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  PRIMARY KEY (staffEmail)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ProjectMessage (
  messageId BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  projectCode VARCHAR(40) NOT NULL,
  senderRole ENUM('student','supervisor','program') NOT NULL,
  senderId VARCHAR(160) NOT NULL,
  senderName VARCHAR(160) NOT NULL,
  body TEXT NOT NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  PRIMARY KEY (messageId),
  CONSTRAINT fk_message_project FOREIGN KEY (projectCode) REFERENCES Project (projectCode) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- The Sessions table is created and maintained by connect-session-sequelize.
