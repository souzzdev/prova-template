import { test, expect } from '@playwright/test';

const MEU_RM   = '241149 - 241505';
const MEU_NOME = 'Guilherme Souza - Ricky Abreu';
const MEU_REPOSITORIO = 'https://github.com/souzzdev/prova-template';
const BASE_URL = 'https://prova.carvalho.cc';

const MAPEAMENTO: Array<{ palavraChave: string; alternativa: string }> = [
  { palavraChave: 'maior número de testes', alternativa: 'Testes unitários' },
  { palavraChave: 'sem roteiro definido', alternativa: 'Teste exploratório' },
  { palavraChave: 'validateCoupon', alternativa: 'Porque o teste fixa a data e o resultado não muda com o dia' },
  { palavraChave: 'FRE-02', alternativa: 'O código tem um bug: cobra frete em R$ 200,00 exatos' },
  { palavraChave: 'caixa-preta', alternativa: 'Testar pelo comportamento, sem olhar o código por dentro' },
  { palavraChave: 'padrão AAA', alternativa: 'Executa a função que está sendo testada' },
  { palavraChave: 'corrigir o bug do frete', alternativa: 'Teste de regressão' },
  { palavraChave: 'checkout', alternativa: 'Teste de integração' },
  { palavraChave: 'hierarquia de tecnologia', alternativa: 'CTO' },
  { palavraChave: 'TDD', alternativa: 'Escrever o teste antes do código que vai fazê-lo passar' },
  { palavraChave: 'plano de testes', alternativa: 'Escopo dos testes, critérios de sucesso, dependências e riscos' },
  { palavraChave: 'teste unitário', alternativa: 'Testa um trecho de lógica isolado, sem dependências externas' },
  { palavraChave: 'CI e CD', alternativa: 'Porque toda mudança passa pelos testes antes de chegar à produção' },
  { palavraChave: 'CI/CD', alternativa: 'Porque toda mudança passa pelos testes antes de chegar à produção' },
  { palavraChave: 'page.getByRole', alternativa: 'Porque acha o botão pelo papel e nome, que não mudam com o CSS' },
  { palavraChave: 'Devs e QA', alternativa: 'Os dois escrevem código, planejam o software e testam' },
  { palavraChave: 'toBeVisible', alternativa: 'Porque o expect repete a checagem até passar ou o tempo acabar' },
  { palavraChave: 'suíte de testes', alternativa: 'Um conjunto de casos de teste' },
  { palavraChave: 'Pirâmide de testes', alternativa: 'O custo e o tempo de cada teste' },
];

async function textoPerguntaAtual(page: any): Promise<string> {
  const heading = page.locator('h2').first();
  await heading.waitFor({ state: 'visible', timeout: 15000 });
  return (await heading.innerText()).trim();
}

async function alternativaParaPergunta(page: any): Promise<string | null> {
  const pergunta = await textoPerguntaAtual(page);

  for (const { palavraChave, alternativa } of MAPEAMENTO) {
    if (pergunta.toLowerCase().includes(palavraChave.toLowerCase())) {
      return alternativa;
    }
  }

  console.warn(`Não foi encontrada alternativa para: ${pergunta}`);
  return null;
}

async function clicarAlternativa(page: any, textoAlternativa: string) {
  const fallbacks = [
    textoAlternativa,
    textoAlternativa.split(': ').pop() ?? textoAlternativa,
    '200,00',
    'cobra frete',
  ];

  let radio: any = null;

  for (const fb of fallbacks) {
    const r = page.getByRole('radio', { name: new RegExp(fb, 'i') }).first();
    if ((await r.count()) > 0) {
      radio = r;
      break;
    }
  }

  if (!radio) {
    throw new Error(`Não foi possível clicar na alternativa: ${textoAlternativa}`);
  }

  await radio.waitFor({ state: 'visible', timeout: 10000 });
  await radio.click();
}

test('submissão completa da prova', async ({ page }) => {
  await page.context().setExtraHTTPHeaders({ 'x-exam-student-id': MEU_RM });

  await page.goto(BASE_URL);
  await expect(page.locator('#dry-run-banner')).not.toBeVisible();

  await page.getByLabel(/Número de Matrícula/i).fill(MEU_RM);
  await page.getByLabel(/Nome Completo/i).fill(MEU_NOME);
  await page.getByLabel(/URL do Repositório/i).fill(MEU_REPOSITORIO);

  await page.getByRole('button', { name: /Iniciar Prova/i }).click();

  await page.locator('h2').first().waitFor({ state: 'visible', timeout: 15000 });

  let respondidas = 0;
  const max = 20;

  while (respondidas < max) {
    const alternativa = await alternativaParaPergunta(page);

    if (!alternativa) {

      const primeiroRadio = page.getByRole('radio').first();
      if ((await primeiroRadio.count()) > 0) {
        await primeiroRadio.waitFor({ state: 'visible', timeout: 10000 });
        await primeiroRadio.click();
      }
      respondidas++;

      const proximo = page.getByRole('button', { name: /próxima|próximo|next|avançar/i }).first();
      if ((await proximo.count()) === 0 || !(await proximo.isVisible())) {
        break;
      }
      await proximo.click();
      continue;
    }

    console.log(`[${respondidas + 1}] Respondendo: ${alternativa}`);
    await clicarAlternativa(page, alternativa);
    respondidas++;

    const proximo = page.getByRole('button', { name: /próxima|próximo|next|avançar/i }).first();
    if ((await proximo.count()) === 0 || !(await proximo.isVisible())) {
      break;
    }

    await proximo.click();
    await page.locator('h2').first().waitFor({ state: 'visible', timeout: 15000 });
  }

  await page.getByRole('button', { name: 'Enviar' }).click();

  

  // Confirmar envio
  // Remover o comentário quando terminar de escrever o código
   await expect(page.getByRole('heading', { name: 'Prova enviada!' })).toBeVisible();

});

