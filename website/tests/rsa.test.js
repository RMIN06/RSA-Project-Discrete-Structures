import test from 'node:test';
import assert from 'node:assert/strict';
import {multiplyMod,powerMod,inverse,buildKey,encode,encrypt,decrypt,assignmentIntercept} from '../src/rsa.js';
import {parseIntercept,recoverFactors} from '../src/intercept.js';

test('modular multiplication agrees with independent BigInt products',()=>{
  const m=1000036000099n;
  for(let a=123456789012n;a<123456789032n;a++) assert.equal(multiplyMod(a,987654321098n,m),(a*987654321098n)%m);
  assert.throws(()=>multiplyMod(1n,2n,0n));
  assert.throws(()=>powerMod(2n,-1n,7n));
  assert.throws(()=>inverse(2n,6n));
});
test('user-selected keys and messages round trip including exact padding',()=>{
  for(const [p,q,e] of [[43n,59n,13n],[61n,53n,17n],[11n,13n,7n],[2n,17n,3n]]) {
    const key=buildKey({p,q,e});
    for(const text of ['abc','Meet me at nine!','ZZZ','Attack at dawn','A']) {
      const encoded=encode(text,key),c=encrypt(encoded.values,key),plain=decrypt(c,key);
      assert.equal(plain.message,encoded.cleaned+'X'.repeat(encoded.padding));
      assert.ok(c.split(' ').every(block=>block.length===String(key.n).length));
    }
  }
  assert.throws(()=>buildKey({p:42n,q:59n,e:13n}));
  assert.throws(()=>encode('123!',buildKey({p:43n,q:59n,e:13n})));
});
test('required B10 fixture is solved by trial division, not stored factors',async()=>{
  const input=parseIntercept(Object.fromEntries(Object.entries(assignmentIntercept).map(([k,v])=>[k,String(v)])));
  assert.equal('factors' in assignmentIntercept,false);
  const [p,q]=await recoverFactors(input.n);
  const key=buildKey({p,q,e:input.e});
  assert.deepEqual([p,q],[1000003n,1000033n]);
  assert.equal(decrypt(input.ciphertext,key).message,'NUMBERTHEORYISFUNX');
});
test('a different intercept is recovered from its entered public information',async()=>{
  const original=buildKey({p:11n,q:13n,e:7n});
  const c=encrypt(encode('secret',original).values,original);
  const input=parseIntercept({n:'143',e:'7',ciphertext:c});
  const [p,q]=await recoverFactors(input.n);
  assert.equal(decrypt(input.ciphertext,buildKey({p,q,e:input.e})).message,'SECRET');
});
test('bad and cancelled intercepts do not fabricate evidence',async()=>{
  assert.throws(()=>parseIntercept({n:'27x',e:'3',ciphertext:'1'}));
  assert.throws(()=>parseIntercept({n:'143',e:'7',ciphertext:'143'}));
  await assert.rejects(recoverFactors(101n),/prime/);
  await assert.rejects(recoverFactors(49n),/different/);
  await assert.rejects(recoverFactors(45n),/prime/);
  const stop=new AbortController();stop.abort();
  await assert.rejects(recoverFactors(3233n,stop.signal),{name:'AbortError'});
});
