import express from 'express';
import db, { getSetting } from '../db.js';
import { contactLimiter } from '../middleware/rateLimit.js';
import { sendContactMail } from '../mailer.js';

export const publicRouter = express.Router();

function view(res, name, locals={}){
  const contact = getSetting('contact', {});
  const map = getSetting('map', {lat:48.55,lng:13.35,zoom:16});
  res.render(name, { contact, map, ...locals });
}

publicRouter.get('/', (req,res)=> view(res,'index'));
publicRouter.get('/leistungen', (req,res)=> view(res,'leistungen'));
publicRouter.get('/therapie', (req,res)=> view(res,'therapie'));
publicRouter.get('/team', (req,res)=> view(res,'team'));
publicRouter.get('/galerie', (req,res)=>{
  const imgs = db.prepare('SELECT * FROM gallery ORDER BY id DESC').all();
  view(res,'galerie',{ imgs });
});
publicRouter.get('/kontakt', (req,res)=> view(res,'kontakt'));
publicRouter.get('/faq', (req,res)=> view(res,'faq'));
publicRouter.get('/impressum', (req,res)=> view(res,'impressum'));
publicRouter.get('/datenschutz', (req,res)=> view(res,'datenschutz'));

publicRouter.post('/kontakt', contactLimiter, (req,res)=>{
  const { name, email, msg: message, consent } = req.body || {};
  if(!name || !email || !consent){
    return view(res, 'kontakt', { error: 'Bitte Pflichtfelder ausfüllen.', old: req.body });
  }
  const ip = req.headers['x-forwarded-for']?.split(',')[0] || req.socket.remoteAddress;
  const ua = req.headers['user-agent'];
  db.prepare('INSERT INTO messages (name,email,message,consent,ip,user_agent) VALUES (?,?,?,?,?,?)')
    .run(name, email, message||'', consent?1:0, ip, ua);
  sendContactMail({ name, email, message }).catch(()=>{});
  return view(res, 'kontakt', { success:'Danke! Ihre Nachricht wurde versendet.' });
});
