// Mount after the club has verified LINE's state, nonce, audience and expiry.
// No session or account switch for the club. Use the existing public verification key.
export async function report399({req,env,q,now,out,redir,h,rnd,sha,login}){
  const origin='https://www.palangtuaylek.com',back=origin+'/palangtuaylek.html#r399.'
  const pub='MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEArqc3oTCiRjlenpHkA+QuIadxKBXThqRKW2XAGZvA02DTMkhsxE1rHVjvQ8rESV+ttSskyBTS+bfKiYfZmEbjiGDFD6vFX1Tur55vQc5q7Bo33sRt3dtQTrSPKm2SnhcskpePJRVmk028Jbm+2923NayxoCBFgQc+hJSN2NX37qYFwJeO3S3dvZqgb0XYeef8TXFsHEoDfFJlJ5seV3MYK7bz0N8esO9yAP1gJY6MlkA98MPLyC3xd5IiaMyEcYoO0Zm8PVBzqj4bf2MybeFbCu6BZ8yB2r2QOh1a5YD3WxFb69MJ4NOoSSDui7wijpuZAxWNAQqZ0MQ73t1vi8+2hwIDAQAB'
  const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)))
  const enc=s=>new TextEncoder().encode(s),valid=s=>typeof s==='string'&&/^[a-f0-9]{48}$/.test(s)
  const fail=(error,status=400)=>out({ok:false,error},status),ok=data=>out({ok:true,...data})
  h.set('Cache-Control','private, no-store')
  try {
    if(login){
      const {sub,challenge,name}=login
      if(!/^[a-f0-9]{64}$/.test(sub)||!/^[a-f0-9]{64}$/.test(challenge))return redir(back+'error')
      const ticket=rnd()
      await env.DB.batch([
        q('CREATE TABLE IF NOT EXISTS plk399_access (id TEXT PRIMARY KEY,who TEXT NOT NULL,proof TEXT,nick TEXT,until INTEGER NOT NULL)'),
        q('CREATE INDEX IF NOT EXISTS plk399_expiry ON plk399_access(until)'),
        q('CREATE TABLE IF NOT EXISTS plk399_saved (id TEXT PRIMARY KEY,who TEXT NOT NULL,data TEXT NOT NULL,at INTEGER NOT NULL)'),
        q('CREATE INDEX IF NOT EXISTS plk399_owner ON plk399_saved(who,at)'),
      ])
      await env.DB.batch([
        q('DELETE FROM plk399_access WHERE until<=?',now),
        q('INSERT INTO plk399_access VALUES(?,?,?,?,?)',await sha(ticket),sub,challenge,String(name||'LINE').slice(0,60),now+180000)
      ])
      return redir(back+ticket)
    }
    if(req.method==='GET')return ok({service:'report399',version:1,ready:!!(env.LINE_ID&&env.LINE_SECRET&&env.DB)})
    if(req.method!=='POST'||req.headers.get('Origin')!==origin)return fail('origin',403)
    h.set('Access-Control-Allow-Origin',origin)
    h.set('Vary','Origin')
    if((req.headers.get('content-type')||'').split(';')[0]!=='text/plain'||Number(req.headers.get('content-length'))>6000)return fail('request')
    const raw=await req.text()
    if(raw.length>6000)return fail('request')
    const d=JSON.parse(raw)
    if(d.op==='exchange'&&valid(d.ticket)&&valid(d.verifier)){
      const token=rnd(),row=await q('UPDATE plk399_access SET id=?,proof=NULL,until=? WHERE id=? AND proof=? AND until>? RETURNING nick',await sha(token),now+600000,await sha(d.ticket),await sha(d.verifier),now).first()
      return row?ok({token,name:row.nick}):fail('session',401)
    }
    if(!valid(d.token))return fail('session',401)
    const sid=await sha(d.token)
    const a=await q('SELECT who FROM plk399_access WHERE id=? AND proof IS NULL AND until>?',sid,now).first()
    if(!a)return fail('session',401)
    const who=a.who
    if(d.op==='close'){await q('DELETE FROM plk399_access WHERE id=?',sid).run();return ok({})}
    if(d.op==='remove'&&/^[a-f0-9]{64}$/.test(d.id)){
      await q('DELETE FROM plk399_saved WHERE id=? AND who=?',d.id,who).run()
      return ok({})
    }
    const root=await crypto.subtle.importKey('raw',enc(env.LINE_SECRET),'HKDF',false,['deriveKey'])
    const key=await crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:enc(who),info:enc('plk399/v1')},root,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
    const alg=(iv,id)=>({name:'AES-GCM',iv,additionalData:enc(who+'|'+id)})
    if(d.op==='list'){
      const rows=await q('SELECT id,data FROM plk399_saved WHERE who=? ORDER BY at DESC LIMIT 50',who).all()
      const items=[]
      for(const {id,data} of rows.results){
        const [iv,body]=data.split('.')
        const plain=await crypto.subtle.decrypt(alg(bytes(iv),id),key,bytes(body))
        items.push({id,...JSON.parse(new TextDecoder().decode(plain))})
      }
      return ok({items})
    }
    if(d.op!=='save'||d.consent!==true||!d.item)return fail('consent')
    const {p,s,code,province,job}=d.item
    if([p,s,code,province,job].some(x=>typeof x!=='string')||!/^u\|0\d{9}\|\d{1,2}\|\d{1,2}\|\d{4}\|(?:x|\d{1,2}:\d{1,2})\|[mf]$/.test(p)||!/^\d{6}$/.test(code)||!province||province.length>60||job.length>80||s.length>512)return fail('info')
    const pk=await crypto.subtle.importKey('spki',bytes(pub),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify'])
    if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',pk,bytes(s),enc(p)))return fail('receipt')
    const id=await sha('report399|'+p),iv=crypto.getRandomValues(new Uint8Array(12))
    const buf=await crypto.subtle.encrypt(alg(iv,id),key,enc(JSON.stringify({p,s,code,province,job})))
    const v=b64(iv)+'.'+b64(buf)
    const res=await q('INSERT INTO plk399_saved(id,who,data,at) SELECT ?,?,?,? WHERE (SELECT count(*) FROM plk399_saved WHERE who=?)<50 OR EXISTS(SELECT 1 FROM plk399_saved WHERE id=? AND who=?) ON CONFLICT(id) DO UPDATE SET data=excluded.data,at=excluded.at WHERE plk399_saved.who=excluded.who',id,who,v,now,who,id,who).run()
    return res.meta.changes?ok({id}):fail('conflict',409)
  }catch(_){return login?redir(back+'error'):fail('unavailable',503)}
}
