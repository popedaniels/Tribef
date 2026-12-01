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

// Campaign suspended.
exports.suspendCampaignMailService = async (organizerEmail, message, organizerName, campaignTitle) => {
  await send(
    organizerEmail,
    `Your campaign "${campaignTitle}" has been suspended`,
    {
      heading: `Your campaign "${campaignTitle}" has been suspended`,
      paragraphs: [
        `Hi ${esc(organizerName || "there")},`,
        `We've suspended your campaign <strong>${esc(campaignTitle)}</strong>.`,
        message ? `<strong>Reason:</strong> ${escMultiline(message)}` : "",
        "While it's suspended, it can't take donations or request payouts. Reply to this email if you think this is a mistake.",
      ].filter(Boolean),
    },
    "Campaign suspended mail sent",
    "Campaign suspended mail failed"
  );
};
