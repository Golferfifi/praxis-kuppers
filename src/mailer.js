import nodemailer from 'nodemailer';
import { config } from './config.js';

export function makeTransport() {
  if(!config.mail.host) return null;
  return nodemailer.createTransport({
    host: config.mail.host,
    port: config.mail.port,
    secure: config.mail.secure,
    auth: config.mail.user ? { user: config.mail.user, pass: config.mail.pass } : undefined
  });
}

export async function sendContactMail({ name, email, message }){
  const t = makeTransport();
  if(!t) return;
  try{
    const info = await t.sendMail({
      from: config.mail.from,
      to: config.mail.to,
      subject: `Neue Anfrage von ${name}`,
      text: `${name} <${email}>\n\n${message||''}`
    });
    return info.messageId;
  }catch(e){
    console.warn('Mail error:', e.message);
  }
}
