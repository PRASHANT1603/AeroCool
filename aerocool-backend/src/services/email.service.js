import nodemailer from "nodemailer";
import { env } from "../config/env.js";

let transporter;
function getTransporter() {
  if (!env.smtpHost || !env.smtpUser || !env.smtpPassword || !env.fromEmail) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpSecure,
      auth: { user: env.smtpUser, pass: env.smtpPassword }
    });
  }
  return transporter;
}

export async function sendEnquiryEmails(enquiry) {
  const mailer = getTransporter();
  if (!mailer) {
    return {
      customerEmail: enquiry.email ? "failed" : "not_applicable",
      adminEmail: "failed",
      reason: "SMTP is not configured"
    };
  }

  const tasks = [];
  if (enquiry.email) {
    tasks.push(mailer.sendMail({
      from: env.fromEmail,
      to: enquiry.email,
      subject: `We received your enquiry - ${env.businessName}`,
      text: `Hello ${enquiry.name},\n\nThank you for contacting ${env.businessName}. We have received your enquiry about ${enquiry.service.replaceAll("_", " ")}. Our team will contact you.\n\nRegards,\n${env.businessName}`
    }));
  }
  if (env.adminEmail) {
    tasks.push(mailer.sendMail({
      from: env.fromEmail,
      to: env.adminEmail,
      subject: `New website enquiry: ${enquiry.name}`,
      text: `A new enquiry has arrived.\n\nName: ${enquiry.name}\nPhone: ${enquiry.phone}\nEmail: ${enquiry.email || "Not provided"}\nCustomer type: ${enquiry.customerType}\nService: ${enquiry.service}\nLocation: ${enquiry.location}\nMessage: ${enquiry.message}\nEnquiry ID: ${enquiry._id}`
    }));
  }

  const results = await Promise.allSettled(tasks);
  let index = 0;
  const customerEmail = enquiry.email ? (results[index++]?.status === "fulfilled" ? "sent" : "failed") : "not_applicable";
  const adminEmail = env.adminEmail ? (results[index]?.status === "fulfilled" ? "sent" : "failed") : "failed";
  return { customerEmail, adminEmail };
}
