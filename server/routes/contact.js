const express = require("express");
const nodemailer = require("nodemailer");
const dotenv = require("dotenv");
const escapeHtml = require("escape-html");

dotenv.config();

const router = express.Router();

router.post("/send-message", async (req, res) => {
  const { name, email, phone, message } = req.body;

  if (!name || !email || !phone || !message) {
    return res.status(400).json({ error: "Всі поля обов’язкові" });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT),
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const escapedName = escapeHtml(name);
    const escapedEmail = escapeHtml(email);
    const escapedPhone = escapeHtml(phone);
    const escapedMessage = escapeHtml(message);

    await transporter.sendMail({
      from: `"${escapedName}" <${process.env.EMAIL_USER}>`,
      replyTo: escapedEmail,
      to: process.env.RECEIVER_EMAIL,
      subject: "Повідомлення з Ukrtrade",
      text: `Ім’я: ${name}\nEmail: ${email}\nТелефон: ${
        phone || "не вказано"
      }\n\nПовідомлення:\n${message}`,
      html: `<p><strong>Ім’я:</strong> ${escapedName}</p>
       <p><strong>Email:</strong> ${escapedEmail}</p>
       <p><strong>Телефон:</strong> ${escapedPhone || "не вказано"}</p>
       <p><strong>Повідомлення:</strong></p>
       <p>${escapedMessage.replace(/\n/g, "<br/>")}</p>`,
    });

    res.status(200).json({ message: "Лист успішно надіслано!" });
  } catch (err) {
    console.error("Помилка відправки листа:", err);
    res.status(500).json({ error: "Помилка відправки листа" });
  }
});

module.exports = router;
