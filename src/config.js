import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: process.env.PORT || 8080,
  baseUrl: process.env.BASE_URL || 'http://localhost:8080',
  sessionSecret: process.env.SESSION_SECRET || 'change_me',
  admin: { email: process.env.ADMIN_EMAIL || 'agnes@example.com', password: process.env.ADMIN_PASSWORD || 'admin123' },
  mail: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    to: process.env.MAIL_TO || process.env.ADMIN_EMAIL,
    from: process.env.MAIL_FROM || 'noreply@example.com'
  },
  defaults: {
    address_line1: process.env.ADDRESS_LINE1 || 'Marktplatz 4',
    address_zip: process.env.ADDRESS_ZIP || '94081',
    address_city: process.env.ADDRESS_CITY || 'Fürstenzell',
    phone: process.env.PHONE || '',
    email: process.env.EMAIL || '',
    chamber: process.env.CHAMBER || '',
    legal_rules: process.env.LEGAL_RULES || 'PsychThG; Heilberufe-Kammergesetz',
    liability: process.env.LIABILITY || '',
    ustid: process.env.USTID || '',
    map_lat: Number(process.env.MAP_LAT || 48.55),
    map_lng: Number(process.env.MAP_LNG || 13.35),
    map_zoom: Number(process.env.MAP_ZOOM || 16)
  }
};
