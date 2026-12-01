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

// Donation receipt.
exports.donationMailService = async (user, campaign, amount) => {
  const title = campaign?.basicInformation?.campaignTitle || "the campaign";
  const currency = campaign?.funding?.currency;
  const tracker = `${site()}/campaign/${campaign?._id}/tracker`;
  await send(
    user.email,
    `Thank you: your donation to "${title}"`,
    {
      preheader: `Your ${money(amount, currency)} is held in escrow for ${title}.`,
      heading: "Thank you for your donation",
      paragraphs: [
        `Hi ${esc(user.name || "there")},`,
        `Your donation to <strong>${esc(title)}</strong> has arrived. It's held in escrow and released in reviewed stages, often straight to the hospital, school or supplier.`,
        "We'll email you when money is paid out and when the receipt is added. You can also follow every payment on the campaign's money tracker.",
      ],
      rows: [
        { label: "Donation to the campaign", value: money(amount, currency) },
        { label: "Campaign", value: title },
      ],
      cta: { label: "Follow where the money goes", href: tracker },
      footerNote: "You can refund your donation yourself within 30 days while it's still in escrow. Keep this email as your receipt.",
    },
    "Donation receipt mail sent",
    "Donation receipt mail failed"
  );
};
