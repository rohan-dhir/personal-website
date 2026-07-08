import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

interface ContactBody {
  name: string;
  email: string;
  message: string;
}

export async function POST(request: NextRequest) {
  const body: ContactBody = await request.json();

  if (!body.name?.trim() || !body.email?.trim() || !body.message?.trim()) {
    return NextResponse.json({ error: 'All fields are required.' }, { status: 400 });
  }

  const smtpHost = process.env.OCI_SMTP_HOST;
  const smtpUser = process.env.OCI_SMTP_USER;
  const smtpPass = process.env.OCI_SMTP_PASS;
  const senderEmail = process.env.OCI_SENDER_EMAIL;
  const recipientEmail = process.env.OCI_RECIPIENT_EMAIL;

  if (!smtpHost || !smtpUser || !smtpPass || !senderEmail || !recipientEmail) {
    return NextResponse.json(
      { error: 'Email service is not configured.' },
      { status: 500 }
    );
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: 587,
    secure: false,
    requireTLS: true,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  try {
    // Send to you
    await transporter.sendMail({
      from: senderEmail,
      to: recipientEmail,
      replyTo: body.email,
      subject: `Contact Form: ${body.name}`,
      envelope: {
        from: senderEmail,
        to: recipientEmail,
      },
      text: `Name: ${body.name}\nEmail: ${body.email}\n\n${body.message}`,
      html: `
        <h3>New Contact Form Submission</h3>
        <p><strong>Name:</strong> ${body.name}</p>
        <p><strong>Email:</strong> ${body.email}</p>
        <hr />
        <p>${body.message.replace(/\n/g, '<br />')}</p>
      `,
    });

    // Send confirmation copy to the visitor
    await transporter.sendMail({
      from: senderEmail,
      to: body.email,
      subject: `Thanks for reaching out, ${body.name}!`,
      envelope: {
        from: senderEmail,
        to: body.email,
      },
      text: `Hi ${body.name},\n\nThanks for your message! I've received it and will get back to you soon.\n\nHere's a copy of what you sent:\n\n${body.message}`,
      html: `
        <h3>Thanks for reaching out!</h3>
        <p>Hi ${body.name},</p>
        <p>I've received your message and will get back to you soon.</p>
        <hr />
        <p><strong>Your message:</strong></p>
        <p>${body.message.replace(/\n/g, '<br />')}</p>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Email send failed:', error);
    return NextResponse.json(
      { error: 'Failed to send email.' },
      { status: 500 }
    );
  }
}
