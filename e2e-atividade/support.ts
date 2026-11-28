import {
  test as base,
  expect,
  type Page,
} from "@playwright/test";

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

export const INITIAL_STUDENTS = [
  {
    ra: 258001,
    name: "Ana Clara Silva",
  },
  {
    ra: 258002,
    name: "Bruno Henrique Santos",
  },
  {
    ra: 258003,
    name: "Camila Oliveira Souza",
  },
];

export const SUCCESS_MESSAGE =
  "Aluno cadastrado com sucesso.";

export const EMPTY_MESSAGE =
  "Nenhum aluno cadastrado.";

export const INVALID_NAME_MESSAGE =
  "Informe um nome com pelo menos 3 caracteres.";

const compose = [
  "compose",
  "-f",
  "compose.e2e.atividade.yml",
  "-p",
  "aula4-e2e-atividade",
];

/**
 * Executa comandos SQL exclusivamente
 * no banco de dados dos testes da atividade.
 */
export function executeSQL(sql: string): void {
  const result = spawnSync(
    "docker",
    [
      ...compose,
      "exec",
      "-T",
      "database",
      "psql",
      "-U",
      "postgres",
      "-d",
      "aula4_e2e_atividade",
      "-v",
      "ON_ERROR_STOP=1",
    ],
    {
      cwd: resolve(__dirname, ".."),
      encoding: "utf8",
      input: sql,
    },
  );

  if (result.error || result.status !== 0) {
    throw new Error(
      `Falha ao executar SQL: ${
        result.error?.message ?? result.stderr
      }`,
    );
  }
}

/**
 * Remove os registros existentes
 * e restaura os dados iniciais.
 */
export function resetDatabase(): void {
  const seed = readFileSync(
    resolve(__dirname, "../database/seed.sql"),
    "utf8",
  );

  executeSQL(
    "TRUNCATE enrollments, courses, students " +
      "RESTART IDENTITY CASCADE;\n" +
      seed,
  );
}

/**
 * Remove os alunos e seus relacionamentos.
 * Utilizado no cenário de lista vazia.
 */
export function clearStudents(): void {
  executeSQL(
    "TRUNCATE enrollments, students " +
      "RESTART IDENTITY CASCADE;",
  );
}

/**
 * Fixture responsável por restaurar o banco
 * antes de cada teste.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    resetDatabase();

    await page.goto("/");

    await waitForStudents(page);

    await use(page);
  },
});

export { expect };

/**
 * Aguarda a conclusão do carregamento da lista.
 */
export async function waitForStudents(
  page: Page,
): Promise<void> {
  await expect(
    page.getByTestId("list-message"),
  ).toHaveAttribute("data-state", "success");

  await expect(
    page.getByRole("region", {
      name: "Alunos cadastrados",
    }),
  ).toHaveAttribute("aria-busy", "false");
}

/**
 * Preenche os campos utilizando
 * os seletores acessíveis.
 */
export async function fillStudent(
  page: Page,
  ra: string | number,
  name: string,
): Promise<void> {
  await page
    .getByLabel("RA", { exact: true })
    .fill(String(ra));

  await page
    .getByLabel("Nome", { exact: true })
    .fill(name);
}

/**
 * Localiza o botão de cadastro.
 */
export function submitButton(page: Page) {
  return page.getByRole("button", {
    name: "Cadastrar aluno",
  });
}

/**
 * Localiza as linhas da tabela.
 */
export function studentRows(page: Page) {
  return page.getByTestId("student-row");
}

/**
 * Localiza um aluno pelo RA exato.
 */
export function studentRow(
  page: Page,
  ra: string | number,
) {
  return studentRows(page).filter({
    has: page.getByRole("cell", {
      name: String(ra),
      exact: true,
    }),
  });
}

/**
 * Realiza um cadastro válido pela interface.
 */
export async function registerStudent(
  page: Page,
  ra: number,
  name: string,
): Promise<void> {
  await fillStudent(page, ra, name);

  const responsePromise = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname ===
        "/api/students" &&
      response.request().method() === "POST",
  );

  await submitButton(page).click();

  const response = await responsePromise;

  expect(response.status()).toBe(201);

  await expect(
    page.getByTestId("form-message"),
  ).toHaveText(SUCCESS_MESSAGE);

  await expect(
    page.getByTestId("form-message"),
  ).toHaveAttribute("data-state", "success");

  await expect(
    submitButton(page),
  ).toBeEnabled();

  await waitForStudents(page);
}