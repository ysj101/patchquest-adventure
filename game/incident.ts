const algorithm = { name: 'ECDSA', hash: 'SHA-256' };

function keyPair(): Promise<CryptoKeyPair> {
  return crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
}

async function issue(authority: CryptoKeyPair, stranger: CryptoKeyPair, shift: number, first: number) {
  async function sign(number: number, options: {
    signer?: CryptoKeyPair; destination?: string; issued?: number; altered?: boolean; incident?: string;
  } = {}) {
    const { signer = authority, destination = '霧の観測所', issued = shift, altered, incident } = options;
    const encode = (command: string) => new TextEncoder().encode(JSON.stringify([number, issued, destination, command]));
    const command = '点灯';
    const signature = await crypto.subtle.sign(algorithm, signer.privateKey, encode(altered ? '消灯' : command));
    const verify = (key: CryptoKey) => crypto.subtle.verify(algorithm, key, signature, encode(command));
    return {
      number, issued, destination, command, incident,
      trusted: await verify(authority.publicKey), attached: await verify(signer.publicKey),
    };
  }
  const valid = await sign(first);
  return [
    await sign(first, { signer: stranger, incident: '管理局に記録のない合図で船が動いた！' }),
    await sign(first + 1, { altered: true, incident: '局の原本は消灯なのに灯りがついた！' }),
    await sign(first + 2, { issued: shift - 1, incident: '前の当番の合図が復活した！' }),
    await sign(first + 3, { destination: '灯橋', incident: '橋の合図に展望灯が応じた！' }),
    valid, { ...valid, incident: '同じ合図が重なり船が引き返した！' }, await sign(first + 4),
  ];
}

export async function generateIncident(shift: number, first: number) {
  return { shift, orders: await issue(await keyPair(), await keyPair(), shift, first) };
}

export type Incident = Awaited<ReturnType<typeof generateIncident>>;
