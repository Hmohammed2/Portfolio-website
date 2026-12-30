import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import { Client } from "@microsoft/microsoft-graph-client";
import "isomorphic-fetch";
import { ConfidentialClientApplication } from "@azure/msal-node";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 7777;

// Microsoft Graph authentication
const msal = new ConfidentialClientApplication({
  auth: {
    clientId: process.env.MS_CLIENT_ID,
    authority: `https://login.microsoftonline.com/${process.env.MS_TENANT_ID}`,
    clientSecret: process.env.MS_CLIENT_SECRET,
  },
});

async function getToken() {
  const result = await msal.acquireTokenByClientCredential({
    scopes: ["https://graph.microsoft.com/.default"],
  });

  return result.accessToken;
}

// Send email through Microsoft Graph
export async function sendEmail(to, subject, text, html, replyToEmail) {
  const token = await getToken();

  const client = Client.init({
    authProvider: (done) => done(null, token),
  });

  const message = {
    subject,
    body: {
      contentType: html ? "HTML" : "Text",
      content: html || text,
    },
    toRecipients: [
      {
        emailAddress: {
          address: to,
        },
      },
    ],
  };

  // Reply directly to the enquiry sender.
  if (replyToEmail) {
    message.replyTo = [
      {
        emailAddress: {
          address: replyToEmail,
        },
      },
    ];
  }

  return client.api(`/users/${process.env.MS_SENDER}/sendMail`).post({
    message,
    saveToSentItems: true,
  });
}

// CORS configuration
const allowedOrigins = [
  "http://localhost:5001",
  "http://localhost",
  "http://127.0.0.1:5001",
  "http://127.0.0.1",
  "https://hamzamohammed.com",
  "https://www.hamzamohammed.com",
];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["POST"],
    allowedHeaders: ["Content-Type"],
    credentials: false,
  }),
);

app.use(express.json({ limit: "16kb" }));

// Input helpers
const cleanString = (value) => (typeof value === "string" ? value.trim() : "");

const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (character) => {
    const replacements = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return replacements[character];
  });

// Contact form API
app.post("/api/send-email", async (req, res) => {
  const body = req.body ?? {};

  // Honeypot: silently ignore bot submissions.
  if (cleanString(body.website)) {
    return res.json({ success: true });
  }

  const name = cleanString(body.name);
  const email = cleanString(body.email);
  const company = cleanString(body.company);
  const storeUrl = cleanString(body.store_url);
  const issues = cleanString(body.issues);

  // Only three required fields.
  if (!name || !email || !issues) {
    return res.status(400).json({
      error: "Please add your name, email and message.",
    });
  }

  // Field length limits.
  if (
    name.length > 120 ||
    email.length > 254 ||
    company.length > 120 ||
    storeUrl.length > 300 ||
    issues.length > 3000
  ) {
    return res.status(400).json({
      error: "One of your entries is too long.",
    });
  }

  // Email format validation.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      error: "Please enter a valid email address.",
    });
  }

  // Escape user input before placing it in HTML.
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeCompany = escapeHtml(company);
  const safeStoreUrl = escapeHtml(storeUrl);
  const safeIssues = escapeHtml(issues).replace(/\r?\n/g, "<br>");

  // Formatted email
  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>New enquiry</title>
      </head>

      <body style="
        font-family:Arial,sans-serif;
        background:#f4f4f4;
        padding:20px;
        color:#222;
      ">
        <div style="
          max-width:600px;
          background:#fff;
          padding:24px;
          margin:0 auto;
          border-radius:8px;
        ">
          <h2>New website enquiry</h2>

          <p><strong>Name:</strong> ${safeName}</p>

          <p><strong>Email:</strong> ${safeEmail}</p>

          ${
            company
              ? `<p><strong>Company / agency:</strong> ${safeCompany}</p>`
              : ""
          }

          ${storeUrl ? `<p><strong>Website:</strong> ${safeStoreUrl}</p>` : ""}

          <hr style="
            border:0;
            border-top:1px solid #ddd;
            margin:20px 0;
          ">

          <p><strong>Message:</strong></p>

          <p style="line-height:1.6;">
            ${safeIssues}
          </p>
        </div>
      </body>
    </html>
  `;

  // Plain-text alternative
  const plainText = [
    `Name: ${name}`,
    `Email: ${email}`,
    company && `Company / agency: ${company}`,
    storeUrl && `Website: ${storeUrl}`,
    `Message:\n${issues}`,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    await sendEmail(
      "contact@hamzamohammed.com",
      `New website enquiry – ${name}`,
      plainText,
      htmlContent,
      email,
    );

    return res.json({ success: true });
  } catch (error) {
    console.error("Email submission failed:", error);

    return res.status(500).json({
      error: "Unable to send message.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening at: ${PORT}`);
});
