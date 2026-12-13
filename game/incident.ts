const algorithm = { name: 'ECDSA', hash: 'SHA-256' };

export type Trouble = '偽物' | '前の夜' | 'よそ宛' | '二度目';

function keyPair(): Promise<CryptoKeyPair> {
  return crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
}

async function issue(authority: CryptoKeyPair, stranger: CryptoKeyPair, shift: number, first: number) {
  async function sign(number: number, options: {
    signer?: CryptoKeyPair; destination?: string; issued?: number; trouble?: Trouble; symptom?: string;
  } = {}) {
    const { signer = authority, destination = '霧の観測所', issued = shift, trouble, symptom } = options;
    const message = new TextEncoder().encode(JSON.stringify([number, issued, destination, '点灯']));
    const signature = await crypto.subtle.sign(algorithm, signer.privateKey, message);
    const sample = signer === authority ? undefined : signer.publicKey;
    return {
      number, issued, destination, trouble, symptom,
      trusted: await crypto.subtle.verify(algorithm, authority.publicKey, signature, message),
      sampled: sample ? await crypto.subtle.verify(algorithm, sample, signature, message) : false,
    };
  }
  const valid = await sign(first);
  return [
    await sign(first, { signer: stranger, trouble: '偽物', symptom: 'だれも頼んでいないのに、船が動いた！' }),
    await sign(first + 1, { issued: shift - 1, trouble: '前の夜', symptom: '消えたはずの灯りが、また点いた！' }),
    await sign(first + 2, { destination: '灯橋', trouble: 'よそ宛', symptom: '展望灯が、知らない合図で点いた！' }),
    valid, { ...valid, trouble: '二度目' as const, symptom: '船が行ったり来たりしている！' }, await sign(first + 3),
  ];
}

export async function generateIncident(shift: number, first: number) {
  return { shift, orders: await issue(await keyPair(), await keyPair(), shift, first) };
}

export type Incident = Awaited<ReturnType<typeof generateIncident>>;
