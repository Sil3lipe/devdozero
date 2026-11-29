import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: "Política de Privacidade (LGPD) — devdozero" },
      { name: "description", content: "Como o devdozero coleta, usa e protege seus dados, conforme a LGPD." },
      { property: "og:title", content: "Política de Privacidade — devdozero" },
      { property: "og:description", content: "Seus dados, seus direitos." },
    ],
  }),
  component: Privacidade,
});

const secoes: [string, string][] = [
  ["Quais dados coletamos", "Somente o necessário: nome, telefone e e-mail (informados opcionalmente no cadastro), seu progresso de estudo e um registro de acessos (tipo de navegador, sistema e horário) para proteger sua conta. Não coletamos CPF/RG, endereço residencial, localização precisa nem dados sensíveis."],
  ["Para que usamos", "Para salvar e sincronizar seu progresso entre aparelhos e detectar acessos suspeitos. Base legal: execução do serviço que você solicitou e legítimo interesse em segurança (LGPD, art. 7º, V e IX)."],
  ["Compartilhamento", "Não vendemos nem compartilhamos seus dados. Eles ficam em infraestrutura de nuvem com criptografia em trânsito (HTTPS/TLS) e em repouso. O tira-dúvidas envia apenas o texto da sua pergunta ao Stack Overflow."],
  ["Cookies e armazenamento", "Usamos apenas armazenamento essencial do navegador para manter você conectado e guardar seu progresso. Não usamos cookies de publicidade ou rastreamento de terceiros."],
  ["Seus direitos", "Você pode, a qualquer momento, acessar e baixar seus dados, corrigi-los ou excluir sua conta definitivamente na página Minha conta (LGPD, art. 18)."],
  ["Retenção", "Os dados são mantidos enquanto a conta existir. Ao excluir a conta, tudo é apagado imediatamente."],
  ["Segurança", "Conexão sempre criptografada, senhas protegidas e checadas contra vazamentos conhecidos, limite de tentativas de login, proteção contra sites falsos que tentem embutir o nosso, e alertas de acesso por aparelho novo."],
  ["Contato do encarregado (DPO)", "Para dúvidas sobre privacidade, escreva para o responsável pelo site."],
];

function Privacidade() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-4xl font-bold">Política de Privacidade</h1>
      <p className="mt-2 text-sm text-muted-foreground">Em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018). Atualizada em novembro de 2026.</p>
      {secoes.map(([t, d]) => (
        <section key={t} className="mt-8">
          <h2 className="text-xl font-bold">{t}</h2>
          <p className="mt-2 leading-relaxed">{d}</p>
        </section>
      ))}
    </main>
  );
}
