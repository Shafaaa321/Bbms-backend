// utils/emailService.js
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail", // or smtp config
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendHospitalCredentials = async (hospital, password) => {
  const mailOptions = {
    from: `"BBMS Admin" <${process.env.EMAIL_USER}>`,
    to: hospital.email,
    subject: "Hospital Account Approved",
    text: `Hello ${hospital.name},\n\nYour hospital account has been approved.\n\nLogin with:\nEmail: ${hospital.email}\nPassword: ${password}\n\nPlease change your password after logging in.\n\nRegards,\nBBMS Team`,
  };

  await transporter.sendMail(mailOptions);
};

export const sendStaffCredentials = async (staff, password) => {
  const mailOptions = {
    from: `"BBMS Admin" <${process.env.EMAIL_USER}>`,
    to: staff.email,
    subject: "Staff Account Created",
    text: `Hello ${staff.name},\n\nYour staff account has been created.\n\nLogin with:\nEmail: ${staff.email}\nPassword: ${password}\n\nPlease change your password after logging in.\n\nRegards,\nBBMS Team`,
  };

  await transporter.sendMail(mailOptions);
};
