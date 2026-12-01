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

// Funding request declined (to the organiser).
exports.declinedFundingRequestMailService = async (user, request, reason) => {
  await send(
    user.email,
    "Your funding request needs changes",
    {
      preheader: reason ? String(reason).slice(0, 100) : "Your funding request wasn't approved.",
      heading: "Your funding request wasn't approved",
      paragraphs: [
        `Hi ${esc(user.firstName || "there")},`,
        `Your request for ${money(request?.amount, request?.currency)} wasn't approved this time.`,
        reason ? `<strong>Reason:</strong> ${escMultiline(reason)}` : "",
        "You can fix what's needed and send a new request from your dashboard.",
      ].filter(Boolean),
      cta: { label: "Open funding requests", href: `${site()}/dashboard/${request?.campaignId}/fundingRequest?tab=requests` },
    },
    "Declined funding request mail sent",
    "Declined funding request mail failed"
  );
};
