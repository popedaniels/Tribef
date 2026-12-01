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

// Campaign reinstated.
exports.unsuspendCampaignMailService = async (organizerEmail, message, organizerName, campaignTitle) => {
  await send(
    organizerEmail,
    `Your campaign "${campaignTitle}" has been reinstated`,
    {
      heading: `Your campaign "${campaignTitle}" has been reinstated`,
      paragraphs: [
        `Hi ${esc(organizerName || "there")},`,
        `We've lifted the suspension on your campaign <strong>${esc(campaignTitle)}</strong>.`,
        message ? `<strong>Note:</strong> ${escMultiline(message)}` : "",
        "Everything works as normal again.",
      ].filter(Boolean),
    },
    "Campaign reinstated mail sent",
    "Campaign reinstated mail failed"
  );
};
