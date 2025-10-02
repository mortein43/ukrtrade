const sendContactMessage = (req, res) => {
  const { name, email, message } = req.body;

  console.log("Отримані дані з форми:", { name, email, message });

  res.json({ status: "success", message: "Повідомлення отримано" });
};

module.exports = { sendContactMessage };
