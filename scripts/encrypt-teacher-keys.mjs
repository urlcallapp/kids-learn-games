// Encrypts the teacher answer-key PDFs with a key derived from the answer to the gate question.
// Usage: node scripts/encrypt-teacher-keys.mjs <answer> <in-a.pdf> <in-b.pdf>
// The plain PDFs are never stored in the repo. File format: salt(16) | iv(12) | AES-GCM ciphertext.
import {webcrypto as c} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
export const ITER=600000;
export async function deriveKey(answer,salt){const base=await c.subtle.importKey('raw',new TextEncoder().encode(answer),'PBKDF2',false,['deriveKey']);return c.subtle.deriveKey({name:'PBKDF2',salt,iterations:ITER,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
if(process.argv[1].endsWith('encrypt-teacher-keys.mjs')){
 const [answer,a,b]=process.argv.slice(2);
 for(const [src,dst] of [[a,'assets/teacher/midyear-key-a.bin'],[b,'assets/teacher/midyear-key-b.bin']]){
  const salt=c.getRandomValues(new Uint8Array(16)),iv=c.getRandomValues(new Uint8Array(12));
  const ct=new Uint8Array(await c.subtle.encrypt({name:'AES-GCM',iv},await deriveKey(answer,salt),readFileSync(src)));
  writeFileSync(dst,Buffer.concat([salt,iv,ct]));console.log(dst,ct.length);
 }
}
