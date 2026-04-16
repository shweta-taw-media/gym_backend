const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

function loadEnv(filePath) {
  const env = {};
  const content = fs.readFileSync(filePath, 'utf8');

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) {
      continue;
    }

    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) {
      continue;
    }

    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    env[key] = value;
  }

  return env;
}

async function main() {
  const envPath = path.join(process.cwd(), '.env');
  const env = loadEnv(envPath);

  const host = env.SMTP_HOST;
  const port = Number(env.SMTP_PORT || 587);
  const secure = String(env.SMTP_SECURE || 'false').toLowerCase() === 'true';
  const user = env.SMTP_USER || env.MAIL_USER;
  const pass = env.SMTP_PASS || env.MAIL_PASS;
  const from = env.SMTP_FROM || user;
  const to = user;

  console.log('SMTP_HOST:', host);
  console.log('SMTP_PORT:', port);
  console.log('SMTP_SECURE:', secure);
  console.log('SMTP_USER:', user);
  console.log('SMTP_FROM:', from);

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  try {
    await transporter.verify();
    console.log('VERIFY_OK');
  } catch (error) {
    console.error('VERIFY_ERROR:', error && error.message ? error.message : error);
    if (error && error.response) {
      console.error('VERIFY_RESPONSE:', error.response);
    }
    process.exit(1);
  }

  try {
    const info = await transporter.sendMail({
      from,
      to,
      subject: 'SMTP test from gym app',
      text: 'SMTP test body',
    });

    console.log('SEND_OK:', info.response);
  } catch (error) {
    console.error('SEND_ERROR:', error && error.message ? error.message : error);
    if (error && error.response) {
      console.error('SEND_RESPONSE:', error.response);
    }
    process.exit(2);
  }
}

main();
