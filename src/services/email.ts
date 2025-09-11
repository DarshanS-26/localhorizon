import { Resend } from 'resend';

if (!process.env.RESEND_API_KEY) {
  console.warn("Missing RESEND_API_KEY; emails will not be sent. Please add it to your .env file.");
}

const resend = new Resend(process.env.RESEND_API_KEY);

interface EmailParams {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

export async function sendEmail({ to, subject, html, from = 'onboarding@resend.dev' }: EmailParams) {
  if (!process.env.RESEND_API_KEY) {
    console.log(`Email not sent (RESEND_API_KEY not configured).
To: ${to}
Subject: ${subject}
Body:
${html}
`);
    return;
  }
  
  try {
    const { data, error } = await resend.emails.send({
      from,
      to,
      subject,
      html,
    });

    if (error) {
      throw error;
    }

    return data;
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error('Failed to send email.');
  }
}
