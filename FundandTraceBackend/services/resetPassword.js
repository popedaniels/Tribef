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

// Password reset link.
exports.resetPasswordMailService = async (email, token) => {
  const link = `${process.env.BACKENDURL}/api/resetPassword/VerifyUser?email=${encodeURIComponent(email)}&t=${encodeURIComponent(token)}`;
  await send(
    email,
    "Reset your Fund&Trace password",
    {
      preheader: "Use this link to choose a new password.",
      heading: "Reset your password",
      paragraphs: ["Someone (hopefully you) asked to reset the password for this Fund&amp;Trace account. The link works once and expires soon."],
      cta: { label: "Choose a new password", href: link },
      footerNote: "If you didn't ask for this, you can ignore this email: your password won't change.",
    },
    "Reset password mail sent",
    "Reset password mail failed"
  );
};
