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

// Welcome email (no link: verification has its own email).
exports.welcomeMailService = async (email) => {
  await send(
    email,
    "Welcome to Fund&Trace",
    {
      preheader: "Your account is ready.",
      heading: "Welcome to Fund&Trace",
      paragraphs: [
        "Your account is ready. When you start a campaign, donations are held in escrow and released in reviewed stages, and every payout is shown on a public money tracker.",
        "Before your first payout we'll ask you to verify your identity. It takes a few minutes on your phone.",
      ],
      cta: { label: "Start a campaign", href: `${site()}/StartACampaign` },
    },
    "Welcome mail sent",
    "Welcome mail failed"
  );
};
