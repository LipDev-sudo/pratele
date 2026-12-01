import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('painel da loja na demonstração: situação e preço aparecem no catálogo', async ({ page }) => {
  await page.goto('/admin');
  await expect(page.getByText(/Demonstração: as alterações valem só neste navegador/)).toBeVisible();
  await page.getByLabel('Situação de Xícara Serra').selectOption('esgotado');
  await page.getByRole('button', { name: 'Editar Prato Horizonte' }).click();
  await page.getByLabel('Preço inicial (R$)').fill('99,90');
  await page.getByRole('button', { name: 'Salvar produto' }).click();
  await page.getByRole('button', { name: 'Publicar' }).click();
  await expect(page.getByText('Publicado.')).toBeVisible();

  await page.goto('/');
  await expect(page.getByText('Esgotado', { exact: true })).toBeVisible();
  await expect(page.getByText('R$ 99,90')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Avise-me quando voltar' })).toBeVisible();
});

test('painel da loja sem violações de acessibilidade', async ({ page }) => {
  await page.goto('/admin');
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(r.violations.map((v) => v.id)).toEqual([]);
});
