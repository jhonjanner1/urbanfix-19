const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function sendVerificationEmail(to, token) {
  const verificationUrl = `http://localhost:4000/api/auth/verify/${token}`;

  await transporter.sendMail({
    from: `"UrbanFix" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Verifica tu cuenta en UrbanFix 🚀",
    html: `
      <h2>Bienvenido a UrbanFix</h2>
      <p>Gracias por registrarte. Haz clic en el enlace para verificar tu correo:</p>
      <a href="${verificationUrl}" target="_blank">Verificar mi cuenta</a>
    `,
  });
}

module.exports = { sendVerificationEmail };
