// コート目線バドミントンの中継所(Cloudflare Workers + Durable Objects)
// 参加者は全員ここにだけつながる。ほかの人へは、ここで付けた無作為な番号と試合の状態だけを渡し、IPアドレスは渡さない。
// 何も保存せず、IPアドレスを読む処理も記録する処理もない。部屋の中身は、全員が抜けると消える。
import { DurableObject } from 'cloudflare:workers';

const MAX_PEOPLE = 5;        // 4人 + 満員の案内を受け取る1人
const MAX_BYTES = 8192;      // 1通の大きさ
const MAX_PER_SEC = 60;      // 1人が1秒に送れる数
const RESUME_MS = 20000;     // 電波が切れた人が、同じ番号で戻れる時間

export default {
  async fetch(req, env) {
    const m = /^\/room\/(\d{6})$/.exec(new URL(req.url).pathname);
    if (!m) return new Response('コート目線バドミントンの中継所です。動いています。', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
    const ok = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    if (!ok.includes(req.headers.get('Origin') || '')) return new Response('forbidden', { status: 403 });
    // 部屋の番号だけを渡し、元のリクエスト(IPアドレスを含む)は渡さない
    return env.ROOM.get(env.ROOM.idFromName(m[1])).fetch('https://room/', { headers: { Upgrade: 'websocket' } });
  }
};

export class Room extends DurableObject {
  people = new Map(); // 番号 → { ws, token, host, data, gone }

  async fetch() {
    const [client, ws] = Object.values(new WebSocketPair());
    ws.accept();
    let me = null, sec = 0, n = 0;
    const late = setTimeout(() => { if (!me) ws.close(4000, 'no hello'); }, 10000);
    ws.addEventListener('message', e => {
      if (typeof e.data !== 'string' || e.data.length > MAX_BYTES) return ws.close(1009, 'too big');
      const s = Math.floor(Date.now() / 1000);
      if (s !== sec) { sec = s; n = 0; }
      if (++n > MAX_PER_SEC) return;
      let d; try { d = JSON.parse(e.data); } catch { return; }
      if (!d || typeof d !== 'object') return;
      if (!me) { if (d.hello) { clearTimeout(late); me = this.join(ws, d.hello); } return; }
      const p = this.people.get(me);
      if (!p || p.ws !== ws || !d.m || typeof d.m !== 'object' || Array.isArray(d.m)) return;
      p.data = d.m;
      this.tell({ k: me, p: d.m }, me);
    });
    const bye = () => {
      clearTimeout(late);
      const p = me && this.people.get(me);
      if (p && p.ws === ws) { p.ws = null; p.gone = Date.now(); this.tell({ x: me }, me); this.sweep(); }
      try { ws.close(1000); } catch {}
    };
    ws.addEventListener('close', bye);
    ws.addEventListener('error', bye);
    return new Response(null, { status: 101, webSocket: client });
  }

  // 入室。同じ合言葉(token)なら、切れる前の番号に戻す
  join(ws, h) {
    this.sweep();
    const no = why => { ws.send(JSON.stringify({ err: why })); ws.close(4001, why); return null; };
    const token = typeof h.token === 'string' && /^[0-9a-f]{32}$/.test(h.token) ? h.token : null;
    if (!token) return no('bad');
    let id = [...this.people].find(([, p]) => p.token === token)?.[0];
    if (id) {
      const p = this.people.get(id);
      const old = p.ws; p.ws = ws; p.gone = 0;
      if (old && old !== ws) try { old.close(4002, 'replaced'); } catch {}
    } else {
      const host = h.host === true, hasHost = [...this.people.values()].some(p => p.host);
      if (host && this.people.size) return no('taken');
      if (!host && !hasHost) return no('missing');
      if (this.people.size >= MAX_PEOPLE) return no('full');
      id = crypto.randomUUID().slice(0, 13);
      this.people.set(id, { ws, token, host, data: null, gone: 0 });
    }
    const a = {};
    for (const [k, p] of this.people) if (k !== id && p.data && p.ws) a[k] = p.data;
    ws.send(JSON.stringify({ you: id, a }));
    const mine = this.people.get(id);
    if (mine.data) this.tell({ k: id, p: mine.data }, id);
    return id;
  }

  tell(msg, except) {
    const t = JSON.stringify(msg);
    for (const [k, p] of this.people) if (k !== except && p.ws) try { p.ws.send(t); } catch {}
  }

  sweep() {
    const now = Date.now();
    const live = [...this.people.values()].some(p => p.ws);
    for (const [k, p] of this.people) if (!p.ws && (!live || now - p.gone > RESUME_MS || p.data?.bye)) this.people.delete(k);
  }
}
