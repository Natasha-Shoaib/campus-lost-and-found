const nodemailer = require('nodemailer');

let transporter = null;

// Returns null when email is not configured, so the app still works without it
function getTransporter() {
  const user = process.env.EMAIL_USER;
  const pass = (process.env.EMAIL_PASSWORD || '').replace(/\s/g, '');
  if (!user || !pass) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: { user, pass },
    });
  }
  return transporter;
}

// Escape text before putting it in the HTML email
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const fmtDate = (d) => {
  const x = new Date(d);
  return isNaN(x) ? '' : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

// Sends one "possible match" email. Never throws: a mail problem must not break matching.
// yourItem = the item this person posted, matchedItem = the other person's item
async function sendMatchEmail({ to, name, yourItem, matchedItem, score }) {
  try {
    const t = getTransporter();
    if (!t || !to) return false;

    const clientUrl = (process.env.CLIENT_URLS || '').split(',')[0].trim() || 'http://localhost:5173';
    const link = `${clientUrl}/matches`;
    const kind = matchedItem.type === 'found' ? 'found' : 'lost';
    const cell = 'padding:6px;border:1px solid #ddd';

    const html = `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto">
        <h2>Possible match found</h2>
        <p>Hi ${esc(name) || 'there'},</p>
        <p>Your ${esc(yourItem.type)} item <b>${esc(yourItem.itemName)}</b> may match a ${kind} item
           (${esc(score)}% match):</p>
        <table style="border-collapse:collapse;width:100%">
          <tr><td style="${cell}"><b>Item</b></td><td style="${cell}">${esc(matchedItem.itemName)}</td></tr>
          <tr><td style="${cell}"><b>Category</b></td><td style="${cell}">${esc(matchedItem.category || 'other')}</td></tr>
          <tr><td style="${cell}"><b>Location</b></td><td style="${cell}">${esc(matchedItem.location)}</td></tr>
          <tr><td style="${cell}"><b>Date</b></td><td style="${cell}">${esc(fmtDate(matchedItem.date))}</td></tr>
          <tr><td style="${cell}"><b>Description</b></td><td style="${cell}">${esc(matchedItem.description)}</td></tr>
        </table>
        <p><a href="${esc(link)}" style="display:inline-block;padding:10px 16px;background:#2563eb;color:#fff;text-decoration:none;border-radius:6px">View the suggested match</a></p>
        <p style="color:#777;font-size:12px">Campus Lost &amp; Found</p>
      </div>`;

    await t.sendMail({
      from: `"Campus Lost & Found" <${process.env.EMAIL_USER}>`,
      to,
      subject: `Possible match for your ${yourItem.type} item: ${yourItem.itemName}`,
      text: `Hi ${name || 'there'}, your ${yourItem.type} item "${yourItem.itemName}" may match a ${kind} item "${matchedItem.itemName}" (${score}% match) at ${matchedItem.location}. View it here: ${link}`,
      html,
    });
    return true;
  } catch (err) {
    console.error('Match email error:', err.message);
    return false;
  }
}

module.exports = { sendMatchEmail };