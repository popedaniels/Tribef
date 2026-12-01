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

// User suspended.
exports.suspendUserMailService = async (profile, message) => {
  await send(
    profile.email,
    "Your Fund&Trace account has been suspended",
    {
      heading: "Your Fund&Trace account has been suspended",
      paragraphs: [
        `Hi ${esc(`${profile.firstName || ""} ${profile.lastName || ""}`.trim() || "there")},`,
        `We've suspended your Fund&amp;Trace account.`,
        message ? `<strong>Reason:</strong> ${escMultiline(message)}` : "",
        "While it's suspended, it can't take donations or request payouts. Reply to this email if you think this is a mistake.",
      ].filter(Boolean),
    },
    "User suspended mail sent",
    "User suspended mail failed"
  );
};
