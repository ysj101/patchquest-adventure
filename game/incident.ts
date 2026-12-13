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
    await sign(first, { signer: stranger, incident: '局が出していない合図で、船が動いた！' }),
    await sign(first + 1, { altered: true, incident: '局は「消灯」と書いたのに、灯りがついた！' }),
    await sign(first + 2, { issued: shift - 1, incident: '前の夜の合図で、灯りがついた！' }),
    await sign(first + 3, { destination: '灯橋', incident: '灯橋あての合図で、展望灯がついた！' }),
    valid, { ...valid, incident: '同じ合図が2回届いて、船が引き返した！' }, await sign(first + 4),
  ];
}

export async function generateIncident(shift: number, first: number) {
  return { shift, orders: await issue(await keyPair(), await keyPair(), shift, first) };
}

export type Incident = Awaited<ReturnType<typeof generateIncident>>;
