import type { IncomingMessage, ServerResponse } from 'node:http';
import { validateForm } from '../src/lib/validation.js';

export default async function handler(req: IncomingMessage & { body?: any }, res: ServerResponse) {
  function reply(status: number, error?: string) {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(error ? { error } : { success: true }));
  }
  if (req.method !== 'POST') return reply(405, 'POST required.');
  if (!req.headers['content-type']?.startsWith('application/json'))
    return reply(415, 'JSON required.');
  const { name, email, subject, message } = req.body ?? {};
  const fields = { name, email, subject, message };
  if (
    Object.values(fields).some((v) => typeof v !== 'string') ||
    /[\r\n]/.test(subject + email) ||
    Object.keys(validateForm(fields)).length
  )
    return reply(400, 'Check your contact information and message.');
  const key = process.env.RESEND_API_KEY;
  if (!key) return reply(503, 'Email service unavailable.');
  const signal = AbortSignal.timeout(8000);
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal,
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || 'Portfolio Contact <onboarding@resend.dev>',
        to: ['leomubarak11@gmail.com'],
        reply_to: email.trim(),
        subject: 'Portfolio Contact: ' + subject.trim(),
        text: ['From: ' + name.trim(), email.trim(), '', message.trim()].join('\n'),
      }),
    });
    const result = await response.json();
    if (response.ok && result?.id) return reply(200);
    console.error('Resend rejected contact request', response.status, result?.name);
    return reply(502, 'Email service rejected the request.');
  } catch {
    return reply(signal.aborted ? 504 : 502, 'Email service unavailable.');
  }
}
