import express from 'express';
import path from 'path';
import helmet from 'helmet';
import compression from 'compression';
import session from 'express-session';
import SQLiteStoreFactory from 'connect-sqlite3';
import csrf from 'csurf';
import { fileURLToPath } from 'url';
import { config } from './config.js';
import './db.js';
import { publicRouter } from './routes/public.js';
import { adminRouter } from './routes/admin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(helmet());
app.use(compression());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const SQLiteStore = SQLiteStoreFactory(session);
app.use(session({
  store: new SQLiteStore({ db: 'sessions.db', dir: './data' }),
  secret: config.sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly:true, sameSite:'lax', secure:false }
}));

// static
app.use('/assets', express.static(path.join(__dirname,'..','public','assets')));
app.use('/uploads', express.static(path.join(__dirname,'..','public','uploads')));
app.use('/logo.svg', express.static(path.join(__dirname,'..','public','logo.svg')));

// CSRF
const csrfProtection = csrf();
app.use((req,res,next)=>{ res.locals.csrfToken = ''; next(); });
app.use(csrfProtection);
app.use((req,res,next)=>{ res.locals.csrfToken = req.csrfToken(); next(); });

// template locals common
app.use((req,res,next)=>{
  res.locals.year = new Date().getFullYear();
  next();
});

app.use('/', publicRouter);
app.use('/admin', adminRouter);

app.use((req,res)=> res.status(404).render('index', { notfound: true }));

app.listen(config.port, ()=> console.log(`▶ Praxis-Website läuft auf :${config.port}`));
