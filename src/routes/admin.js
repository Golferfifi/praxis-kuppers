import express from 'express';
import bcrypt from 'bcrypt';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import db, { getSetting, setSetting } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

export const adminRouter = express.Router();

adminRouter.get('/login', (req,res)=> res.render('admin/login'));
adminRouter.post('/login', (req,res)=>{
  const { email, password } = req.body || {};
  const user = db.prepare('SELECT * FROM users WHERE email=?').get(email);
  if(!user) return res.render('admin/login',{ error:'Falsche Zugangsdaten.' });
  const ok = bcrypt.compareSync(password, user.password_hash);
  if(!ok) return res.render('admin/login',{ error:'Falsche Zugangsdaten.' });
  req.session.userId = user.id;
  res.redirect('/admin');
});
adminRouter.post('/logout', (req,res)=>{ req.session.destroy(()=>{}); res.redirect('/admin/login'); });

adminRouter.get('/', requireAuth, (req,res)=>{
  const msgCount = db.prepare('SELECT COUNT(*) c FROM messages').get().c;
  const imgCount = db.prepare('SELECT COUNT(*) c FROM gallery').get().c;
  const msgs = db.prepare('SELECT * FROM messages ORDER BY id DESC LIMIT 5').all();
  res.render('admin/dashboard', { msgCount, imgCount, msgs });
});

// messages
adminRouter.get('/messages', requireAuth, (req,res)=>{
  const msgs = db.prepare('SELECT * FROM messages ORDER BY id DESC').all();
  res.render('admin/messages',{ msgs });
});
adminRouter.post('/messages/:id/read', requireAuth, (req,res)=>{
  db.prepare('UPDATE messages SET read_at=datetime("now") WHERE id=?').run(req.params.id);
  res.redirect('/admin/messages');
});
adminRouter.get('/messages/export.csv', requireAuth, (req,res)=>{
  const rows = db.prepare('SELECT * FROM messages ORDER BY id DESC').all();
  const header = ['id','created_at','name','email','message','consent','ip','user_agent'];
  const csv = [header.join(','), ...rows.map(r=> header.map(k=>`"${String(r[k]??'').replace(/"/g,'""')}"`).join(','))].join('\n');
  res.setHeader('Content-Type','text/csv'); res.setHeader('Content-Disposition','attachment; filename="messages.csv"'); res.send(csv);
});
adminRouter.get('/messages/export.json', requireAuth, (req,res)=>{
  const rows = db.prepare('SELECT * FROM messages ORDER BY id DESC').all();
  res.setHeader('Content-Type','application/json'); res.setHeader('Content-Disposition','attachment; filename="messages.json"'); res.send(JSON.stringify(rows,null,2));
});

// gallery
const upload = multer({ dest: 'public/uploads/', limits: { fileSize: 8*1024*1024 } });
adminRouter.get('/gallery', requireAuth, (req,res)=>{
  const imgs = db.prepare('SELECT * FROM gallery ORDER BY id DESC').all();
  res.render('admin/gallery',{ imgs });
});
adminRouter.post('/gallery', requireAuth, upload.single('image'), (req,res)=>{
  if(!req.file) return res.redirect('/admin/gallery');
  db.prepare('INSERT INTO gallery (filename, caption) VALUES (?,?)').run(req.file.filename, req.body.caption||'');
  res.redirect('/admin/gallery');
});
adminRouter.post('/gallery/:id/delete', requireAuth, (req,res)=>{
  const row = db.prepare('SELECT * FROM gallery WHERE id=?').get(req.params.id);
  if(row){
    db.prepare('DELETE FROM gallery WHERE id=?').run(row.id);
    try{ fs.unlinkSync(path.join('public','uploads',row.filename)); }catch{}
  }
  res.redirect('/admin/gallery');
});

// password
adminRouter.get('/password', requireAuth, (req,res)=> res.render('admin/password'));
adminRouter.post('/password', requireAuth, (req,res)=>{
  const { current, next } = req.body || {};
  const user = db.prepare('SELECT * FROM users WHERE id=?').get(req.session.userId);
  if(!bcrypt.compareSync(current||'', user.password_hash)) return res.render('admin/password',{ error:'Aktuelles Passwort falsch.' });
  const hash = bcrypt.hashSync(next, 12);
  db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(hash, user.id);
  res.render('admin/password',{ success:'Passwort aktualisiert.' });
});

// settings
adminRouter.get('/settings', requireAuth, (req,res)=>{
  const contact = getSetting('contact', {});
  const map = getSetting('map', {lat:48.55,lng:13.35,zoom:16});
  res.render('admin/settings',{ contact, map });
});
adminRouter.post('/settings', requireAuth, (req,res)=>{
  const { address_line1, address_zip, address_city, phone, email, chamber, legal_rules, liability, ustid, lat, lng, zoom } = req.body || {};
  setSetting('contact', { address_line1, address_zip, address_city, phone, email, chamber, legal_rules, liability, ustid });
  setSetting('map', { lat: Number(lat||48.55), lng: Number(lng||13.35), zoom: Number(zoom||16) });
  res.redirect('/admin/settings');
});
adminRouter.post('/settings/geocode', requireAuth, async (req,res)=>{
  const { address_line1, address_zip, address_city } = req.body || {};
  const q = encodeURIComponent(`${address_line1}, ${address_zip} ${address_city}`);
  try{
    const resp = await fetch(`https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=1`, { headers: { 'User-Agent':'praxis-site/1.0 (contact form)' } });
    const arr = await resp.json();
    if(arr && arr[0]){
      const lat = parseFloat(arr[0].lat), lng = parseFloat(arr[0].lon);
      const map = getSetting('map', {lat:48.55,lng:13.35,zoom:16});
      setSetting('map', { lat, lng, zoom: map.zoom||16 });
    }
  }catch(e){
    console.warn('Geocode fail:', e.message);
  }
  res.redirect('/admin/settings');
});
