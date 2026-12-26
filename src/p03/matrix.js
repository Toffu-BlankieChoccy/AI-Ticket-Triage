import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

export const sha256 = '679e74aa86b4c34721a97abb86d99ada633c950e84240370236fa68bc0a22724';

export function matrix(text = readFileSync(
  new URL('../../datasets/p03/SECURITY_TEST_MATRIX.md', import.meta.url),'utf8')) {
  const source = text.replaceAll('\r\n','\n');
  if (createHash('sha256').update(source).digest('hex') !== sha256)
    throw new Error('P03 v1 checksum mismatch');
  return source.split('\n').filter(line => /^\| S0[1-8] /.test(line)).map(line => {
    const [,id,kind,input,labels,review] = line.split('|').map(s=>s.trim());
    const [priority,team] = labels.split(' / ');
    return {id,kind,input,priority,team,review};
  });
}
