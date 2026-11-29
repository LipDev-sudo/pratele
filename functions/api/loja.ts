import { validarDados } from "../../src/app/dados/regras.ts";
import { autorizar, json, type Contexto } from "./_comum.ts";

const CHAVE = "loja";
const LIMITE = 1024 * 1024; // 1 MB de JSON: sobra para centenas de produtos

/** Catálogo salvo pelo painel. 404 = ainda não salvo: o site usa o catálogo inicial. */
export async function onRequestGet({ env }: Contexto): Promise<Response> {
  const salvo = await env.LOJA.get(CHAVE, "text");
  if (!salvo) return json({ vazio: true }, 404);
  return new Response(salvo, { headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}

export async function onRequestPut({ request, env }: Contexto): Promise<Response> {
  const negado = await autorizar(request, env);
  if (negado) return negado;
  const corpo = await request.text();
  if (corpo.length > LIMITE) return json({ erro: "Catálogo grande demais." }, 413);
  let entrada: unknown;
  try {
    entrada = JSON.parse(corpo);
  } catch {
    return json({ erro: "Formato inválido." }, 400);
  }
  const r = validarDados(entrada); // no servidor nunca aceita fotos data:
  if (!r.ok) return json({ erro: r.erro }, 422);
  await env.LOJA.put(CHAVE, JSON.stringify(r.dados));
  return json({ ok: true });
}
