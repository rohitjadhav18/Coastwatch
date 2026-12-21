const nodemailer = require("nodemailer");

const port = Number(process.env.SMTP_PORT || 587);

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port,
  secure: port === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendOtpEmail = async (to, otp) => {
  try {
    await transporter.sendMail({
      from: {
        name: "CoastWatch",
        address: process.env.SMTP_USER,
      },
      to,
      subject: "Your CoastWatch Verification Code",
      html: `<p>Your one-time password is: <b>${otp}</b>. It expires in 5 minutes.</p>`,
    });

    console.log("OTP email sent successfully to", to);
  } catch (error) {
    console.error("Error sending OTP email:", error.message);
    throw new Error("Could not send OTP email.");
  }
};

module.exports = { sendOtpEmail };