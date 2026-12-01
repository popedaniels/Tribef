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

// Support reply.
exports.replySupportMailService = async (email, subject, message) => {
  await send(
    email,
    `Re: ${String(subject || "your message").slice(0, 120)}`,
    {
      preheader: String(message || "").slice(0, 100),
      heading: `Re: ${String(subject || "your message").slice(0, 120)}`,
      paragraphs: [escMultiline(message)],
      footerNote: "Reply to this email if you need anything else.",
    },
    "Support reply mail sent",
    "Support reply mail failed"
  );
};
