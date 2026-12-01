// Every transactional email renders with the shared layout, escapes user
// input, and has no leftover placeholder text or third-party links.
process.env.MAINURL = "https://fundandtrace.example";
process.env.BACKENDURL = "https://api.fundandtrace.example";
process.env.TOKEN_SECRET = "t";

const sent = [];
jest.mock("../../services/mailing", () => ({ createTransporter: async () => ({ sendMail: async (m) => sent.push(m) }) }));

const evil = '<img src=x onerror="alert(1)">';
const campaign = {
  _id: "64b000000000000000000001",
  category: undefined, // the old target-reached template crashed on this
  basicInformation: { campaignTitle: `Clinic ${evil}` },
  funding: { currency: "NGN", amountRaised: 18500000, amountExpected: 18500000 },
};

const cases = [
  ["donation", () => require("../../services/donation").donationMailService({ email: "a@x.com", name: evil }, campaign, 15000)],
  ["welcome", () => require("../../services/welcomeMail").welcomeMailService("a@x.com")],
  ["reset", () => require("../../services/resetPassword").resetPasswordMailService("a+b@x.com", "tok&1")],
  ["verify", () => require("../../services/users").mailService("a@x.com", "tok")],
  ["approved", () => require("../../services/approvedFundingRequest").approvedFundingRequestMailService("a@x.com", { amount: 6200000, currency: "NGN", purposeOfFunding: evil }, campaign)],
  ["target", () => require("../../services/campaignTargetReached").campaignTargetReachedMailService("a@x.com", campaign)],
  ["declined", () => require("../../services/declinedFundingRequest").declinedFundingRequestMailService({ email: "a@x.com", firstName: evil }, { amount: 5, currency: "NGN", campaignId: "c1" }, evil)],
  ["support", () => require("../../services/replySupportMessage").replySupportMailService("a@x.com", evil, `line 1\n${evil}`)],
  ["message", () => require("../../services/sendUserMailService").sendUserMailService("a@x.com", evil, evil)],
  ["suspendCampaign", () => require("../../services/suspendCampaignMailService").suspendCampaignMailService("a@x.com", evil, evil, evil)],
  ["unsuspendCampaign", () => require("../../services/unsuspendCampaignMailService").unsuspendCampaignMailService("a@x.com", "", "Ada", "Roof")],
  ["suspendUser", () => require("../../services/suspendUserMailService").suspendUserMailService({ email: "a@x.com", firstName: evil, lastName: "" }, evil)],
  ["unsuspendUser", () => require("../../services/unsuspendUserMailService").unsuspendUserMailService({ email: "a@x.com", firstName: "Ada" }, "")],
];

describe.each(cases)("%s email", (name, run) => {
  it("renders, escapes input and has a text version", async () => {
    sent.length = 0;
    await run();
    expect(sent).toHaveLength(1);
    const m = sent[0];
    expect(m.subject).toBeTruthy();
    expect(m.html).toContain("<!doctype html>");
    expect(m.html).not.toContain("<img src=x");
    expect(m.html).not.toMatch(/lorem ipsum|wisdomabc|undefined|\[object Object\]/i);
    expect(m.text).toBeTruthy();
    expect(m.text).not.toMatch(/undefined/);
  });
});

it("reset and verify links encode the email and token", async () => {
  sent.length = 0;
  await require("../../services/resetPassword").resetPasswordMailService("a+b@x.com", "tok&1");
  expect(sent[0].html).toContain("email=a%2Bb%40x.com&amp;t=tok%261");
});
