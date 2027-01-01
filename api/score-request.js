// Free usability score request form handler.
// Sends the request to Jonathan with Resend. Env vars:
//   SCORE_REQUEST_RESEND_KEY  Resend API key (send only)
//   SCORE_REQUEST_FROM        verified sender, e.g. "jrbond.com <forms@example.com>"
//   SCORE_REQUEST_TO          optional, defaults to jon@jrbond.com

const MAX_BODY = 4096;
const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;
const HOST_RE = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;

function normalizeUrl(raw) {
  let s = String(raw || "").trim();
  if (!s || s.length > 300) return null;
  if (!/^https?:\/\//i.test(s)) s = "https://" + s;
  let u;
  try { u = new URL(s); } catch { return null; }
  if (!/^https?:$/.test(u.protocol) || !HOST_RE.test(u.hostname) || u.username || u.password) return null;
  return u.toString();
}

function validate(body) {
  const errors = {};
  const url = normalizeUrl(body.url);
  if (!url) errors.url = "Enter your product's web address, like yourproduct.com.";
  const workflow = String(body.workflow || "").replace(/\s+/g, " ").trim();
  if (workflow.length < 3) errors.workflow = "Tell me the one workflow to score.";
  else if (workflow.length > 200) errors.workflow = "Keep the workflow to one short sentence.";
  const email = String(body.email || "").trim();
  if (!EMAIL_RE.test(email) || email.length > 254) errors.email = "Enter a valid email address.";
  return { errors, data: { url, workflow, email } };
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return parse(req.body, req.headers["content-type"]);
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > MAX_BODY) throw Object.assign(new Error("too large"), { status: 413 });
  }
  return parse(raw, req.headers["content-type"]);
}

function parse(raw, type) {
  if (raw.length > MAX_BODY) throw Object.assign(new Error("too large"), { status: 413 });
  if (String(type || "").includes("application/json")) return JSON.parse(raw || "{}");
  return Object.fromEntries(new URLSearchParams(raw));
}

function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(obj));
}

async function handler(req, res, deps = {}) {
  const fetchFn = deps.fetch || globalThis.fetch;
  const env = deps.env || process.env;
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { ok: false, error: "method" });
  }
  if (Number(req.headers["content-length"] || 0) > MAX_BODY) return send(res, 413, { ok: false, error: "too_large" });

  let body;
  try { body = await readBody(req); } catch (e) { return send(res, e.status || 400, { ok: false, error: "bad_request" }); }
  if (!body || typeof body !== "object") return send(res, 400, { ok: false, error: "bad_request" });

  // Honeypot: bots fill the hidden "company" field. Pretend it worked.
  if (String(body.company || "").trim()) return send(res, 200, { ok: true });

  const { errors, data } = validate(body);
  if (Object.keys(errors).length) return send(res, 400, { ok: false, error: "invalid", fields: errors });

  const key = env.SCORE_REQUEST_RESEND_KEY;
  const from = env.SCORE_REQUEST_FROM;
  const to = env.SCORE_REQUEST_TO || "jon@jrbond.com";
  if (!key || !from) return send(res, 500, { ok: false, error: "not_configured" });

  const host = new URL(data.url).hostname;
  const when = new Date().toLocaleString("en-US", { timeZone: "America/Phoenix", dateStyle: "medium", timeStyle: "short" }) + " MST";
  const text = `New free usability score request\n\nProduct URL: ${data.url}\nWorkflow: ${data.workflow}\nEmail: ${data.email}\nReceived: ${when}\n\nReply to this email to answer them.`;
  const html = `<p>New free usability score request</p><p><strong>Product URL:</strong> <a href="${esc(data.url)}">${esc(data.url)}</a><br><strong>Workflow:</strong> ${esc(data.workflow)}<br><strong>Email:</strong> ${esc(data.email)}<br><strong>Received:</strong> ${esc(when)}</p><p>Reply to this email to answer them.</p>`;

  try {
    const r = await fetchFn("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], reply_to: data.email, subject: `Free usability score request: ${host}`, text, html }),
    });
    if (!r.ok) {
      console.error("resend error", r.status);
      return send(res, 502, { ok: false, error: "send_failed" });
    }
  } catch (e) {
    console.error("resend fetch failed");
    return send(res, 502, { ok: false, error: "send_failed" });
  }
  return send(res, 200, { ok: true });
}

module.exports = (req, res) => handler(req, res);
module.exports.handler = handler;
module.exports.normalizeUrl = normalizeUrl;
module.exports.validate = validate;
