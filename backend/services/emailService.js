import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

let transporter = null;

const getTransporter = () => {
  if (!env.MAILER_EMAIL || !env.MAILER_PASSWORD) {
    throw new ApiError(500, 'Email service is not configured on the server.');
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: env.MAILER_EMAIL,
        pass: env.MAILER_PASSWORD,
      },
    });
  }
  return transporter;
};

const primaryClientUrl = () => env.CLIENT_URL.split(',')[0].trim().replace(/\/$/, '');

const buildEmailLayout = ({ title, greeting, bodyHtml, buttonText, buttonUrl, footerNote }) => `
<!doctype html>
<html>
  <body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 4px 12px rgba(15,23,42,0.05);">
            <tr>
              <td style="background:linear-gradient(135deg,#4f46e5,#3730a3);padding:24px 32px;color:#ffffff;">
                <h1 style="margin:0;font-size:20px;font-weight:700;letter-spacing:-0.02em;">TaskFlow</h1>
                <p style="margin:4px 0 0;font-size:12px;opacity:0.85;">Workspace &amp; Task Management</p>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <h2 style="margin:0 0 12px;font-size:20px;font-weight:700;color:#0f172a;">${title}</h2>
                <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#334155;">${greeting}</p>
                <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#475569;">${bodyHtml}</p>
                <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 24px;">
                  <tr>
                    <td style="border-radius:10px;background:#4f46e5;">
                      <a href="${buttonUrl}" target="_blank" style="display:inline-block;padding:12px 24px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:10px;">${buttonText}</a>
                    </td>
                  </tr>
                </table>
                <p style="margin:0 0 8px;font-size:12px;color:#64748b;">Or copy and paste this link into your browser:</p>
                <p style="margin:0 0 20px;font-size:12px;word-break:break-all;color:#4f46e5;">${buttonUrl}</p>
                <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0;" />
                <p style="margin:0;font-size:12px;line-height:1.5;color:#94a3b8;">${footerNote}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`;

export const sendVerificationEmail = async ({ to, name, token }) => {
  const verifyUrl = `${primaryClientUrl()}/verify-email?token=${encodeURIComponent(token)}`;
  const html = buildEmailLayout({
    title: 'Verify your email address',
    greeting: `Hi ${name || 'there'},`,
    bodyHtml:
      'Thanks for signing up for TaskFlow! Please confirm your email address by clicking the button below so you can sign in and start managing your tasks.',
    buttonText: 'Verify Email Address',
    buttonUrl: verifyUrl,
    footerNote:
      'This verification link expires in 24 hours. If you did not create a TaskFlow account, you can safely ignore this email.',
  });

  await getTransporter().sendMail({
    from: `"TaskFlow" <${env.MAILER_EMAIL}>`,
    to,
    subject: 'Verify your TaskFlow email address',
    text: `Hi ${name || 'there'}, verify your TaskFlow email by opening: ${verifyUrl} (expires in 24 hours).`,
    html,
  });
};

export const sendPasswordResetEmail = async ({ to, name, token }) => {
  const resetUrl = `${primaryClientUrl()}/reset-password?token=${encodeURIComponent(token)}`;
  const html = buildEmailLayout({
    title: 'Reset your password',
    greeting: `Hi ${name || 'there'},`,
    bodyHtml:
      'We received a request to reset the password for your TaskFlow account. Click the button below to choose a new password.',
    buttonText: 'Reset Password',
    buttonUrl: resetUrl,
    footerNote:
      'This password reset link expires in 1 hour. If you did not request a password reset, no changes have been made to your account.',
  });

  await getTransporter().sendMail({
    from: `"TaskFlow" <${env.MAILER_EMAIL}>`,
    to,
    subject: 'Reset your TaskFlow password',
    text: `Hi ${name || 'there'}, reset your TaskFlow password by opening: ${resetUrl} (expires in 1 hour).`,
    html,
  });
};

export const verifyMailerConnection = async () => {
  await getTransporter().verify();
  return true;
};
