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

// User reinstated.
exports.unsuspendUserMailService = async (profile, message) => {
  await send(
    profile.email,
    "Your Fund&Trace account has been reinstated",
    {
      heading: "Your Fund&Trace account has been reinstated",
      paragraphs: [
        `Hi ${esc(`${profile.firstName || ""} ${profile.lastName || ""}`.trim() || "there")},`,
        `We've lifted the suspension on your Fund&amp;Trace account.`,
        message ? `<strong>Note:</strong> ${escMultiline(message)}` : "",
        "Everything works as normal again.",
      ].filter(Boolean),
    },
    "User reinstated mail sent",
    "User reinstated mail failed"
  );
};
