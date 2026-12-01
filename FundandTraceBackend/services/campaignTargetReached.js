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

// Goal reached: sent to the campaign's donors.
exports.campaignTargetReachedMailService = async (user, campaign) => {
  const email = typeof user === "string" ? user : user?.email;
  const title = campaign?.basicInformation?.campaignTitle || "a campaign you supported";
  const { unsubscribeUrl } = require("./donorUpdates");
  let unsub = "";
  try {
    unsub = unsubscribeUrl(email, String(campaign._id));
  } catch {
    unsub = "";
  }
  await send(
    email,
    `"${title}" reached its goal`,
    {
      preheader: "Thanks to donors like you, the campaign reached its goal.",
      heading: "A campaign you supported reached its goal",
      paragraphs: [
        `<strong>${esc(title)}</strong> has reached its goal, thanks to donors like you.`,
        "The money stays in escrow and is released in reviewed stages. We'll email you as it's paid out and the receipts are added.",
      ],
      rows: [
        { label: "Raised", value: money(campaign?.funding?.amountRaised, campaign?.funding?.currency) },
        { label: "Goal", value: money(campaign?.funding?.amountExpected, campaign?.funding?.currency) },
      ],
      cta: { label: "Follow where the money goes", href: `${site()}/campaign/${campaign?._id}/tracker` },
      footerNote: unsub ? `<a href="${esc(unsub)}" style="color:#64748b">Stop emails about this campaign</a>` : "",
    },
    "Campaign target reached mail sent",
    "Campaign target reached mail failed"
  );
};
