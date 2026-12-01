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

// Email address verification at sign-up.
exports.mailService = async (email, token) => {
  const link = `${process.env.BACKENDURL}/api/auth/signup/verifyUser/${encodeURIComponent(email)}?t=${encodeURIComponent(token)}`;
  await send(
    email,
    "Confirm your email for Fund&Trace",
    {
      preheader: "One click to confirm your email address.",
      heading: "Confirm your email address",
      paragraphs: ["Welcome to Fund&amp;Trace. Confirm your email address to finish setting up your account."],
      cta: { label: "Confirm email address", href: link },
      footerNote: "If you didn't create a Fund&amp;Trace account, you can ignore this email.",
    },
    "User verification mail sent",
    "User verification mail failed"
  );
};
