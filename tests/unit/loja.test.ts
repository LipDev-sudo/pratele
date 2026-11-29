import { describe, expect, it } from 'vitest';
import { onRequestGet, onRequestPut } from '../../functions/api/loja.ts';
import { onRequestPost as login } from '../../functions/api/login.ts';
import { onRequestPost as enviarImagem } from '../../functions/api/imagens/index.ts';
import { onRequestGet as lerImagem } from '../../functions/api/imagens/[id].ts';
import type { Env, KV } from '../../functions/api/_comum.ts';
import { generateWhatsAppLink } from '../../src/app/data/catalog';
import { dadosIniciais } from '../../src/app/dados/padrao';
import { novoId, validarDados } from '../../src/app/dados/regras';

function kvFalso(): KV {
  const dados = new Map<string, { valor: string | ArrayBuffer; metadata?: unknown }>();
  return {
    async get(chave) { const v = dados.get(chave)?.valor; return typeof v === 'string' ? v : null; },
    async getWithMetadata<M>(chave: string) { const v = dados.get(chave); return { value: (v?.valor as ArrayBuffer) ?? null, metadata: (v?.metadata as M) ?? null }; },
    async put(chave, valor, opcoes) { dados.set(chave, { valor, metadata: opcoes?.metadata }); },
  };
}
const ambiente = (): Env => ({ LOJA: kvFalso(), ADMIN_SENHA: 'senha-certa-longa' } as unknown as Env);
const pedido = (metodo: string, senha: string, corpo?: BodyInit, tipo = 'application/json') =>
  new Request('https://exemplo/api', { method: metodo, headers: { Authorization: `Bearer ${senha}`, 'Content-Type': tipo }, body: corpo });
const copia = () => structuredClone(dadosIniciais);

describe('regras da loja', () => {
  it('aceita o catálogo inicial', () => expect(validarDados(dadosIniciais).ok).toBe(true));
  it('recusa situação desconhecida, WhatsApp inválido e imagem javascript:', () => {
    const a = copia(); (a.produtos[0] as { situacao?: string }).situacao = 'promocao';
    const b = copia(); b.loja.whatsapp = '81 9999';
    const c = copia(); c.vitrine.imagens[0].src = 'javascript:alert(1)';
    expect([validarDados(a).ok, validarDados(b).ok, validarDados(c).ok]).toEqual([false, false, false]);
  });
  it('só aceita foto data: no navegador da demonstração', () => {
    const d = copia(); d.produtos[0].image = 'data:image/webp;base64,AAAA';
    expect(validarDados(d).ok).toBe(false);
    expect(validarDados(d, { fotosNoNavegador: true }).ok).toBe(true);
  });
  it('mensagem do WhatsApp muda conforme a situação', () => {
    const p = { ...dadosIniciais.produtos[0], situacao: 'esgotado' as const };
    expect(new URL(generateWhatsAppLink(p, dadosIniciais)).searchParams.get('text')).toContain('Quero saber quando volta.');
  });
  it('gera identificador sem acento e sem repetir', () => expect(novoId('Xícara Ônix', ['xicara-onix'])).toBe('xicara-onix-2'));
});

describe('API da loja', () => {
  it('responde 404 sem catálogo salvo e só grava com a senha certa', async () => {
    const env = ambiente();
    expect((await onRequestGet({ request: new Request('https://exemplo'), env, params: {} } as never)).status).toBe(404);
    expect((await onRequestPut({ request: pedido('PUT', 'errada', JSON.stringify(dadosIniciais)), env, params: {} } as never)).status).toBe(401);
    expect((await onRequestPut({ request: pedido('PUT', 'senha-certa-longa', JSON.stringify(dadosIniciais)), env, params: {} } as never)).status).toBe(200);
    const lido = await onRequestGet({ request: new Request('https://exemplo'), env, params: {} } as never);
    expect(((await lido.json()) as typeof dadosIniciais).loja.negocio).toBe(dadosIniciais.loja.negocio);
  });
  it('recusa foto data: no servidor e fica fechado sem senha configurada', async () => {
    const ruim = copia(); ruim.produtos[0].image = 'data:image/webp;base64,AAAA';
    expect((await onRequestPut({ request: pedido('PUT', 'senha-certa-longa', JSON.stringify(ruim)), env: ambiente(), params: {} } as never)).status).toBe(422);
    expect((await login({ request: pedido('POST', 'x'), env: { LOJA: kvFalso() }, params: {} } as never)).status).toBe(503);
  });
  it('guarda foto válida, recusa arquivo falso e serve com cache longo', async () => {
    const env = ambiente();
    const webp = new Uint8Array([...new TextEncoder().encode('RIFF'), 0, 0, 0, 0, ...new TextEncoder().encode('WEBPVP8 '), 1]);
    const r = await enviarImagem({ request: pedido('POST', 'senha-certa-longa', webp, 'image/webp'), env, params: {} } as never);
    const { url } = (await r.json()) as { url: string };
    const lida = await lerImagem({ request: new Request('https://exemplo'), env, params: { id: url.split('/').pop() } } as never);
    expect(lida.headers.get('Cache-Control')).toContain('immutable');
    const falsa = await enviarImagem({ request: pedido('POST', 'senha-certa-longa', new TextEncoder().encode('<x>'), 'image/png'), env, params: {} } as never);
    expect(falsa.status).toBe(415);
  });
});

describe('proteção da senha', () => {
  const pedidoIp = (senha: string) =>
    new Request('https://exemplo/api', { method: 'POST', headers: { Authorization: `Bearer ${senha}`, 'CF-Connecting-IP': '203.0.113.9' } });
  it('bloqueia o IP depois de 5 senhas erradas, mesmo que a sexta esteja certa', async () => {
    const env = ambiente();
    for (let n = 0; n < 5; n++) expect((await login({ request: pedidoIp('errada'), env, params: {} } as never)).status).toBe(401);
    const bloqueado = await login({ request: pedidoIp('senha-certa-longa'), env, params: {} } as never);
    expect([bloqueado.status, bloqueado.headers.get('Retry-After')]).toEqual([429, '900']);
  });
  it('recusa senha configurada com menos de 12 caracteres e manda cabeçalhos de segurança', async () => {
    expect((await login({ request: pedidoIp('curta'), env: { LOJA: kvFalso(), ADMIN_SENHA: 'curta' }, params: {} } as never)).status).toBe(503);
    const r = await login({ request: pedidoIp('errada'), env: ambiente(), params: {} } as never);
    expect(r.headers.get('X-Content-Type-Options')).toBe('nosniff');
  });
});
