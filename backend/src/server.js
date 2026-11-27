import dotenv from 'dotenv';
dotenv.config({ path: new URL('../.env', import.meta.url) });
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool, query } from './database/db.js';
import { auth, admin } from './middleware/auth.js';

const app = express();
const origins = (process.env.FRONTEND_ORIGINS || 'http://localhost:5173').split(',').map(x => x.trim());
app.use(helmet());
app.use(cors({ origin(origin, cb) { if (!origin || origins.includes(origin)) return cb(null, true); cb(new Error('Origem não autorizada pelo CORS')); }, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', async (_req, res) => { try { await query('SELECT 1'); res.json({ status: 'ok', database: 'connected' }); } catch { res.status(503).json({ status: 'degraded', database: 'unavailable' }); } });

app.post('/api/auth/register', async (req, res, next) => {
  try { const { nome, email, senha } = req.body; if (!nome?.trim() || !/^\S+@\S+\.\S+$/.test(email || '') || (senha || '').length < 8) return res.status(400).json({ error: 'Informe nome, email válido e senha com pelo menos 8 caracteres.' });
    const hash = await bcrypt.hash(senha, 12); const { rows } = await query("INSERT INTO usuarios(nome,email,senha,tipo_usuario) VALUES($1,$2,$3,'cliente') RETURNING id,nome,email,tipo_usuario", [nome.trim(), email.toLowerCase(), hash]); res.status(201).json(rows[0]);
  } catch (e) { if (e.code === '23505') return res.status(409).json({ error: 'Este email já está cadastrado.' }); next(e); }
});
app.post('/api/auth/login', async (req, res, next) => {
  try { const { email, senha } = req.body; const { rows } = await query('SELECT id,nome,email,senha,tipo_usuario FROM usuarios WHERE email=$1', [(email || '').toLowerCase()]);
    if (!rows[0] || !await bcrypt.compare(senha || '', rows[0].senha)) return res.status(401).json({ error: 'Email ou senha incorretos.' });
    const u = rows[0]; const token = jwt.sign({ id: u.id, role: u.tipo_usuario, nome: u.nome }, process.env.JWT_SECRET, { expiresIn: '12h' }); res.json({ token, user: { id: u.id, nome: u.nome, email: u.email, tipo_usuario: u.tipo_usuario } });
  } catch (e) { next(e); }
});
app.post('/api/auth/logout', (_req, res) => res.json({ ok: true }));
app.get('/api/auth/me', auth(), async (req, res, next) => { try { const { rows } = await query('SELECT id,nome,email,tipo_usuario FROM usuarios WHERE id=$1', [req.user.id]); rows[0] ? res.json(rows[0]) : res.status(404).json({ error: 'Usuário não encontrado.' }); } catch(e) { next(e); } });

app.get('/api/categories', async (_req,res,next) => { try { res.json((await query('SELECT * FROM categorias ORDER BY nome')).rows); } catch(e){next(e);} });
app.post('/api/categories', auth(), admin, async(req,res,next)=>{ try { const {nome,descricao=''}=req.body; if(!nome?.trim()) return res.status(400).json({error:'Nome da categoria obrigatório.'}); const r=await query('INSERT INTO categorias(nome,descricao) VALUES($1,$2) RETURNING *',[nome.trim(),descricao]); res.status(201).json(r.rows[0]); }catch(e){if(e.code==='23505')return res.status(409).json({error:'Categoria já existente.'});next(e);} });
app.put('/api/categories/:id',auth(),admin,async(req,res,next)=>{try{const {nome,descricao=''}=req.body;if(!nome?.trim())return res.status(400).json({error:'Nome obrigatório.'});const r=await query('UPDATE categorias SET nome=$1,descricao=$2 WHERE id=$3 RETURNING *',[nome.trim(),descricao,req.params.id]);r.rowCount?res.json(r.rows[0]):res.status(404).json({error:'Categoria não encontrada.'});}catch(e){if(e.code==='23505')return res.status(409).json({error:'Nome já utilizado.'});next(e);}});
app.delete('/api/categories/:id',auth(),admin,async(req,res,next)=>{try{await query('DELETE FROM categorias WHERE id=$1',[req.params.id]);res.status(204).end();}catch(e){if(e.code==='23503')return res.status(409).json({error:'A categoria possui produtos associados.'});next(e);}});

app.get('/api/products',async(req,res,next)=>{try{const {q='',categoria}=req.query;const values=[];let where=[];if(q){values.push(`%${q}%`);where.push(`(p.nome ILIKE $${values.length} OR p.descricao ILIKE $${values.length})`);}if(categoria){values.push(categoria);where.push(`p.categoria_id=$${values.length}`);}const sql=`SELECT p.*,c.nome AS categoria_nome FROM produtos p JOIN categorias c ON c.id=p.categoria_id ${where.length?'WHERE '+where.join(' AND '):''} ORDER BY p.nome`;res.json((await query(sql,values)).rows);}catch(e){next(e);}});
app.get('/api/products/:id',async(req,res,next)=>{try{const r=await query('SELECT p.*,c.nome AS categoria_nome FROM produtos p JOIN categorias c ON c.id=p.categoria_id WHERE p.id=$1',[req.params.id]);r.rows[0]?res.json(r.rows[0]):res.status(404).json({error:'Produto não encontrado.'});}catch(e){next(e);}});
const validateProduct=(b)=>{const preco=Number(b.preco),quantidade=Number(b.quantidade);if(!b.nome?.trim()||!Number.isFinite(preco)||preco<0||!Number.isInteger(quantidade)||quantidade<0||!b.categoria_id)return 'Informe nome, preço e estoque válidos e uma categoria.';return null;};
app.post('/api/products',auth(),admin,async(req,res,next)=>{let client;try{const err=validateProduct(req.body);if(err)return res.status(400).json({error:err});const b=req.body;client=await pool.connect();await client.query('BEGIN');const r=await client.query('INSERT INTO produtos(nome,descricao,preco,quantidade,imagem,categoria_id) VALUES($1,$2,$3,$4,$5,$6) RETURNING *',[b.nome.trim(),b.descricao||'',b.preco,b.quantidade,b.imagem||'',b.categoria_id]);if(Number(b.quantidade)>0)await client.query("INSERT INTO movimentacoes_estoque(produto_id,tipo,quantidade,usuario_id) VALUES($1,'entrada',$2,$3)",[r.rows[0].id,Number(b.quantidade),req.user.id]);await client.query('COMMIT');res.status(201).json(r.rows[0]);}catch(e){if(client)await client.query('ROLLBACK');next(e);}finally{client?.release();}});
app.put('/api/products/:id',auth(),admin,async(req,res,next)=>{let client;try{client=await pool.connect();const err=validateProduct(req.body);if(err)return res.status(400).json({error:err});const b=req.body;await client.query('BEGIN');const old=await client.query('SELECT quantidade FROM produtos WHERE id=$1 FOR UPDATE',[req.params.id]);if(!old.rowCount){await client.query('ROLLBACK');return res.status(404).json({error:'Produto não encontrado.'});}const r=await client.query('UPDATE produtos SET nome=$1,descricao=$2,preco=$3,quantidade=$4,imagem=$5,categoria_id=$6 WHERE id=$7 RETURNING *',[b.nome.trim(),b.descricao||'',b.preco,b.quantidade,b.imagem||'',b.categoria_id,req.params.id]);const delta=Number(b.quantidade)-old.rows[0].quantidade;if(delta!==0)await client.query('INSERT INTO movimentacoes_estoque(produto_id,tipo,quantidade,usuario_id) VALUES($1,$2,$3,$4)',[req.params.id,delta>0?'entrada':'saida',Math.abs(delta),req.user.id]);await client.query('COMMIT');res.json(r.rows[0]);}catch(e){if(client)await client.query('ROLLBACK');next(e);}finally{client?.release();}});
app.delete('/api/products/:id',auth(),admin,async(req,res,next)=>{let client;try{client=await pool.connect();await client.query('BEGIN');await client.query('DELETE FROM movimentacoes_estoque WHERE produto_id=$1',[req.params.id]);const result=await client.query('DELETE FROM produtos WHERE id=$1 RETURNING id',[req.params.id]);if(!result.rowCount){await client.query('ROLLBACK');return res.status(404).json({error:'Livro não encontrado.'});}await client.query('COMMIT');res.status(204).end();}catch(e){if(client)await client.query('ROLLBACK');next(e);}finally{client?.release();}});

app.get('/api/stock',auth(),admin,async(_req,res,next)=>{try{res.json((await query('SELECT p.id,p.nome,p.quantidade,c.nome categoria_nome FROM produtos p JOIN categorias c ON c.id=p.categoria_id ORDER BY p.quantidade,p.nome')).rows);}catch(e){next(e);}});
app.post('/api/stock/movement',auth(),admin,async(req,res,next)=>{let client;try{client=await pool.connect();const {produto_id,tipo,quantidade}=req.body;if(!produto_id||!['entrada','saida'].includes(tipo)||!Number.isInteger(Number(quantidade))||Number(quantidade)<1)return res.status(400).json({error:'Movimentação inválida.'});await client.query('BEGIN');const lock=await client.query('SELECT quantidade FROM produtos WHERE id=$1 FOR UPDATE',[produto_id]);if(!lock.rowCount){await client.query('ROLLBACK');return res.status(404).json({error:'Produto não encontrado.'});}const delta=tipo==='entrada'?Number(quantidade):-Number(quantidade);if(lock.rows[0].quantidade+delta<0){await client.query('ROLLBACK');return res.status(409).json({error:'Estoque insuficiente para essa saída.'});}await client.query('UPDATE produtos SET quantidade=quantidade+$1 WHERE id=$2',[delta,produto_id]);const m=await client.query('INSERT INTO movimentacoes_estoque(produto_id,tipo,quantidade,usuario_id) VALUES($1,$2,$3,$4) RETURNING *',[produto_id,tipo,quantidade,req.user.id]);await client.query('COMMIT');res.status(201).json(m.rows[0]);}catch(e){if(client)await client.query('ROLLBACK');next(e);}finally{client?.release();}});
app.get('/api/stock/movements',auth(),admin,async(_req,res,next)=>{try{res.json((await query('SELECT m.*,p.nome produto_nome,u.nome usuario_nome FROM movimentacoes_estoque m JOIN produtos p ON p.id=m.produto_id JOIN usuarios u ON u.id=m.usuario_id ORDER BY data_movimentacao DESC LIMIT 250')).rows);}catch(e){next(e);}});
app.get('/api/dashboard',auth(),admin,async(_req,res,next)=>{try{const r=await query('SELECT COUNT(*)::int total,COUNT(*) FILTER(WHERE quantidade=0)::int sem_estoque,COUNT(*) FILTER(WHERE quantidade>0 AND quantidade<=5)::int estoque_baixo,COALESCE(SUM(quantidade),0)::int unidades FROM produtos');res.json(r.rows[0]);}catch(e){next(e);}});

app.use((err,_req,res,_next)=>{console.error(err.message);res.status(err.code==='23503'?409:err.code==='23514'?400:500).json({error:err.code==='23503'?'Registro relacionado impede esta operação.':err.code==='23514'?'Os dados violam uma regra de validação.':'Erro interno. Tente novamente.'});});
const server=app.listen(process.env.PORT||3001,'0.0.0.0',()=>console.log(`API Livraria Paraíba ativa na porta ${process.env.PORT||3001}`));
process.on('SIGTERM',()=>server.close(async()=>{await pool.end();process.exit(0);}));

