import { test, expect } from '@playwright/test';

const MEU_RM   = 'COLOQUE AQUI SEU RM'
const BASE_URL = 'https://prova.carvalho.cc';

test('submissão completa da prova', async ({ browser }) => {
  const context = await browser.newContext({
    extraHTTPHeaders: { 'x-exam-student-id': MEU_RM },
  });
  const page = await context.newPage();

  await page.goto(BASE_URL);

  // Dry-run banner should NOT appear
  await expect(page.locator('#dry-run-banner')).not.toBeVisible();

  // escreva o teste a partir daqui




  

  // Confirmar envio
  // Remover o comentário quando terminar de escrever o código
  
});