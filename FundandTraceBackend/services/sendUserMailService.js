const { createTransporter } = require("./mailing");
const { renderEmail, esc, escMultiline, money, site } = require("./emailLayout");
const logger = require("../utility/logger");

async function send(to, subject, body, okMsg, failMsg) {
  const { html, text } = renderEmail(body);
  try {
    const transporter = await createTransporter();
    await transporter.sendMail({ from: process.env.EMAIL_FROM || "fundandtrace@gmail.com", to, subject, html, text });
    logger.info(okMsg);
  } catch (err) {
    logger.error({ err }, failMsg);
    throw err;
  }
}

// Message from the Fund&Trace team to a user.
exports.sendUserMailService = async (email, message, userName) => {
  await send(
    email,
    "A message from the Fund&Trace team",
    {
      preheader: String(message || "").slice(0, 100),
      heading: "A message from the Fund&Trace team",
      paragraphs: [`Hi ${esc(userName || "there")},`, escMultiline(message)],
      footerNote: "Reply to this email if you have questions.",
    },
    "User mail sent",
    "User mail failed"
  );
};
