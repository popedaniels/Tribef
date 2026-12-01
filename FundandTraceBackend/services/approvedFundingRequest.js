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

// "Funds released" to people on a campaign's email list.
exports.approvedFundingRequestMailService = async (user, request, campaign) => {
  const email = typeof user === "string" ? user : user?.email;
  const title = campaign?.basicInformation?.campaignTitle || "a campaign you follow";
  const currency = request?.currency || campaign?.funding?.currency;
  const { unsubscribeUrl } = require("./donorUpdates");
  await send(
    email,
    `Money released from "${title}"`,
    {
      preheader: `${money(request?.amount, currency)} was released for: ${String(request?.purposeOfFunding || "").slice(0, 80)}`,
      heading: "Money was released from a campaign you follow",
      paragraphs: [
        `${money(request?.amount, currency)} from <strong>${esc(title)}</strong> has been released after review.`,
        request?.purposeOfFunding ? `<strong>What it's for:</strong> ${esc(String(request.purposeOfFunding).slice(0, 400))}` : "",
      ].filter(Boolean),
      rows: [
        { label: "Raised so far", value: money(campaign?.funding?.amountRaised, campaign?.funding?.currency) },
        { label: "Goal", value: money(campaign?.funding?.amountExpected, campaign?.funding?.currency) },
      ],
      cta: { label: "See where the money went", href: `${site()}/campaign/${campaign?._id}/tracker` },
      footerNote: campaign?._id ? `<a href="${esc(unsafeUrl(unsubscribeUrl, email, campaign._id))}" style="color:#64748b">Stop emails about this campaign</a>` : "",
    },
    "Approved funding request mail sent",
    "Approved funding request mail failed"
  );
};

function unsafeUrl(fn, email, id) {
  try {
    return fn(email, String(id));
  } catch {
    return `${site()}/campaign/${id}`;
  }
}
