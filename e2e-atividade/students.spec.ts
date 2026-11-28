
import type { Page } from "@playwright/test";

import {
  test,
  expect,
  INITIAL_STUDENTS,
  SUCCESS_MESSAGE,
  EMPTY_MESSAGE,
  clearStudents,
  fillStudent,
  submitButton,
  studentRows,
  studentRow,
  registerStudent,
  waitForStudents,
} from "./support";

/**
 * Auxiliar para validar cadastros bloqueados
 * pela validação do formulário.
 */
async function expectInvalidRegistration(
  page: Page,
  ra: string,
  name: string,
  field: "RA" | "Nome",
  validity:
    | "valueMissing"
    | "rangeUnderflow"
    | "rangeOverflow"
    | "stepMismatch"
    | "tooShort"
    | "customError",
): Promise<void> {
  const requests: string[] = [];

  // Monitora possíveis requisições de cadastro.
  page.on("request", (request) => {
    if (
      new URL(request.url()).pathname === "/api/students" &&
      request.method() === "POST"
    ) {
      requests.push(request.url());
    }
  });

  // Preenche os campos do formulário.
  await fillStudent(page, ra, name);

  // Tenta realizar o cadastro.
  await submitButton(page).click();

  // Localiza exatamente o campo que deve apresentar erro.
  const input = page.getByLabel(field, {
    exact: true,
  });

  // Verifica se o valor permanece preenchido.
  await expect(input).toHaveValue(
    field === "RA" ? ra : name,
  );

  // Obtém o estado da validação nativa do HTML.
  const validation = await input.evaluate(
    (element, property) => {
      const input = element as HTMLInputElement;

      return {
        valid: input.validity.valid,
        expectedError: input.validity[property],
        message: input.validationMessage,
      };
    },
    validity,
  );

  // Verifica se o campo foi considerado inválido.
  expect(validation.valid).toBe(false);

  // Verifica se o motivo da invalidação é o esperado.
  expect(validation.expectedError).toBe(true);

  // Verifica se existe uma mensagem de validação.
  expect(validation.message).not.toBe("");

  // O navegador deve direcionar o foco ao campo inválido.
  await expect(input).toBeFocused();

  // Não deve existir mensagem de cadastro bem-sucedido.
  await expect(
    page.getByTestId("form-message"),
  ).not.toHaveText(SUCCESS_MESSAGE);

  // O botão deve permanecer disponível.
  await expect(submitButton(page)).toBeEnabled();

  // Nenhuma requisição POST deve ser realizada.
  expect(requests).toHaveLength(0);

  // A quantidade de alunos deve permanecer inalterada.
  await expect(studentRows(page)).toHaveCount(
    INITIAL_STUDENTS.length,
  );

  // Recarrega a página para verificar a persistência.
  await page.reload();

  await waitForStudents(page);

  // Confirma que nenhum registro inválido foi persistido.
  await expect(studentRows(page)).toHaveCount(
    INITIAL_STUDENTS.length,
  );
}

test.describe("Cadastro de alunos — E2E", () => {
  /**
   * E2E-01
   * Listagem inicial de alunos cadastrados.
   */
  test("exibe os alunos cadastrados inicialmente", async ({
    page,
  }) => {
    await expect(
      page.getByRole("heading", {
        name: "Cadastro de alunos",
        exact: true,
      }),
    ).toBeVisible();

    await expect(
      page.getByTestId("students-table"),
    ).toBeVisible();

    await expect(studentRows(page)).toHaveCount(
      INITIAL_STUDENTS.length,
    );

    // Verifica todos os alunos existentes no seed.
    for (const student of INITIAL_STUDENTS) {
      const row = studentRow(page, student.ra);

      await expect(row).toBeVisible();

      await expect(
        row.getByRole("cell", {
          name: String(student.ra),
          exact: true,
        }),
      ).toBeVisible();

      await expect(
        row.getByRole("cell", {
          name: student.name,
          exact: true,
        }),
      ).toBeVisible();
    }
  });

  /**
   * E2E-02
   * Cadastro válido com mensagem de sucesso.
   */
  test("cadastra aluno válido e apresenta mensagem de sucesso", async ({
    page,
  }) => {
    const ra = 900001;
    const name = "Mariana Almeida";

    await registerStudent(page, ra, name);

    await expect(
      page.getByTestId("form-message"),
    ).toBeVisible();

    await expect(
      page.getByTestId("form-message"),
    ).toHaveText(SUCCESS_MESSAGE);

    await expect(
      page.getByTestId("form-message"),
    ).toHaveAttribute("data-state", "success");

    const row = studentRow(page, ra);

    await expect(row).toBeVisible();

    await expect(
      row.getByRole("cell", {
        name,
        exact: true,
      }),
    ).toBeVisible();

    await expect(studentRows(page)).toHaveCount(
      INITIAL_STUDENTS.length + 1,
    );
  });

  /**
   * E2E-03
   * Atualização da tabela sem recarregar a página.
   */
  test("atualiza a tabela sem recarregar a página", async ({
    page,
  }) => {
    const ra = 900002;
    const name = "Carlos Eduardo";

    let navigations = 0;

    // Monitora navegações realizadas na página principal.
    page.on("framenavigated", (frame) => {
      if (frame === page.mainFrame()) {
        navigations++;
      }
    });

    // Verifica o estado inicial da tabela.
    await expect(studentRows(page)).toHaveCount(
      INITIAL_STUDENTS.length,
    );

    await expect(
      studentRow(page, ra),
    ).toHaveCount(0);

    // Realiza o cadastro pela interface.
    await registerStudent(page, ra, name);

    // A tabela deve ser atualizada automaticamente.
    await expect(studentRows(page)).toHaveCount(
      INITIAL_STUDENTS.length + 1,
    );

    await expect(
      studentRow(page, ra),
    ).toBeVisible();

    await expect(
      studentRow(page, ra),
    ).toContainText(name);

    // Confirma que não houve recarregamento da página.
    expect(navigations).toBe(0);
  });

  /**
   * E2E-04
   * Limpeza dos campos após cadastro bem-sucedido.
   */
  test("limpa os campos após cadastro bem-sucedido", async ({
    page,
  }) => {
    await registerStudent(
      page,
      900003,
      "Juliana Ferreira",
    );

    const raInput = page.getByLabel("RA", {
      exact: true,
    });

    const nameInput = page.getByLabel("Nome", {
      exact: true,
    });

    // Os campos devem estar vazios.
    await expect(raInput).toHaveValue("");

    await expect(nameInput).toHaveValue("");

    // O foco deve retornar ao campo RA.
    await expect(raInput).toBeFocused();

    // O formulário deve estar disponível para outro cadastro.
    await expect(submitButton(page)).toBeEnabled();
  });

  /**
   * E2E-05
   * Persistência dos dados após recarregar a página.
   */
  test("mantém o aluno cadastrado após recarregar a página", async ({
    page,
  }) => {
    const ra = 900004;
    const name = "Lucas Oliveira";

    await registerStudent(page, ra, name);

    // Verifica se o aluno aparece antes do reload.
    await expect(
      studentRow(page, ra),
    ).toBeVisible();

    await expect(
      studentRow(page, ra),
    ).toContainText(name);

    // Recarrega a página.
    await page.reload();

    await waitForStudents(page);

    // Verifica se o aluno continua cadastrado.
    await expect(
      studentRow(page, ra),
    ).toBeVisible();

    await expect(
      studentRow(page, ra),
    ).toContainText(name);

    await expect(studentRows(page)).toHaveCount(
      INITIAL_STUDENTS.length + 1,
    );
  });

  /**
   * E2E-06
   * Validação dos campos obrigatórios.
   */
  test.describe("Campos obrigatórios", () => {
    test("impede cadastro com RA vazio", async ({
      page,
    }) => {
      await expectInvalidRegistration(
        page,
        "",
        "Aluno Teste",
        "RA",
        "valueMissing",
      );
    });

    test("impede cadastro com nome vazio", async ({
      page,
    }) => {
      await expectInvalidRegistration(
        page,
        "900005",
        "",
        "Nome",
        "valueMissing",
      );
    });

    test("impede cadastro com ambos os campos vazios", async ({
      page,
    }) => {
      await expect(
        page.getByLabel("RA", {
          exact: true,
        }),
      ).toHaveValue("");

      await expect(
        page.getByLabel("Nome", {
          exact: true,
        }),
      ).toHaveValue("");

      await expectInvalidRegistration(
        page,
        "",
        "",
        "RA",
        "valueMissing",
      );
    });
  });

  /**
   * E2E-07
   * Validação de valores inválidos para o RA.
   */
  test.describe("Validação de RA", () => {
    const invalidRAs = [
      {
        description: "RA negativo",
        value: "-1",
        validity: "rangeUnderflow",
      },
      {
        description: "RA igual a zero",
        value: "0",
        validity: "rangeUnderflow",
      },
      {
        description: "RA decimal",
        value: "123.5",
        validity: "stepMismatch",
      },
      {
        description: "RA superior ao limite máximo",
        value: "2147483648",
        validity: "rangeOverflow",
      },
    ] as const;

    // Cria um teste independente para cada RA inválido.
    for (const scenario of invalidRAs) {
      test(`impede cadastro com ${scenario.description}`, async ({
        page,
      }) => {
        await expectInvalidRegistration(
          page,
          scenario.value,
          "Aluno Teste",
          "RA",
          scenario.validity,
        );
      });
    }
  });

  /**
   * E2E-08
   * Validação de nomes com menos de três caracteres.
   */
  test.describe("Validação de nome", () => {
    const invalidNames = [
      {
        description: "nome com um caractere",
        value: "A",
        validity: "tooShort",
      },
      {
        description: "nome com dois caracteres",
        value: "AB",
        validity: "tooShort",
      },
      {
        description: "nome inválido após remover espaços",
        value: "  AB  ",
        validity: "customError",
      },
    ] as const;

    // Cria um teste independente para cada nome inválido.
    for (const scenario of invalidNames) {
      test(`impede cadastro com ${scenario.description}`, async ({
        page,
      }) => {
        await expectInvalidRegistration(
          page,
          "900006",
          scenario.value,
          "Nome",
          scenario.validity,
        );
      });
    }
  });

  /**
   * E2E-09
   * Rejeição de RA duplicado e preservação do formulário.
   */
  test("rejeita RA duplicado e mantém os campos preenchidos", async ({
    page,
  }) => {
    const duplicateRA = 258001;
    const duplicateName = "Aluno Duplicado";

    const originalStudent = INITIAL_STUDENTS.find(
      (student) => student.ra === duplicateRA,
    );

    // Confirma que o RA já existe na base inicial.
    expect(originalStudent).toBeDefined();

    await expect(
      studentRow(page, duplicateRA),
    ).toBeVisible();

    // Preenche o formulário com um RA existente.
    await fillStudent(
      page,
      duplicateRA,
      duplicateName,
    );

    // Aguarda a resposta real da API.
    const responsePromise = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname ===
          "/api/students" &&
        response.request().method() === "POST",
    );

    await submitButton(page).click();

    const response = await responsePromise;

    // A API deve rejeitar o cadastro duplicado.
    expect(response.status()).toBe(409);

    const body = await response.json();

    expect(body.message).toEqual(
      expect.any(String),
    );

    const formMessage = page.getByTestId(
      "form-message",
    );

    // Verifica a mensagem de erro exibida na interface.
    await expect(formMessage).toBeVisible();

    await expect(formMessage).toHaveAttribute(
      "data-state",
      "error",
    );

    await expect(formMessage).toHaveText(
      `Não foi possível cadastrar o aluno. ${body.message}`,
    );

    // Os campos devem permanecer preenchidos.
    await expect(
      page.getByLabel("RA", {
        exact: true,
      }),
    ).toHaveValue(String(duplicateRA));

    await expect(
      page.getByLabel("Nome", {
        exact: true,
      }),
    ).toHaveValue(duplicateName);

    // O usuário deve poder corrigir os dados e tentar novamente.
    await expect(submitButton(page)).toBeEnabled();

    // A quantidade de alunos não deve ser alterada.
    await expect(studentRows(page)).toHaveCount(
      INITIAL_STUDENTS.length,
    );

    // O aluno original deve permanecer cadastrado.
    await expect(
      studentRow(page, duplicateRA),
    ).toContainText("Ana Clara Silva");

    // O aluno duplicado não deve aparecer na tabela.
    await expect(
      studentRows(page).filter({
        hasText: duplicateName,
      }),
    ).toHaveCount(0);

    // Recarrega a página para confirmar a persistência.
    await page.reload();

    await waitForStudents(page);

    await expect(studentRows(page)).toHaveCount(
      INITIAL_STUDENTS.length,
    );

    await expect(
      studentRow(page, duplicateRA),
    ).toContainText("Ana Clara Silva");

    await expect(
      studentRows(page).filter({
        hasText: duplicateName,
      }),
    ).toHaveCount(0);
  });

  /**
   * E2E-10
   * Listagem quando não existem alunos cadastrados.
   */
  test("exibe mensagem quando não existem alunos cadastrados", async ({
    page,
  }) => {
    // Prepara o cenário com o banco de dados vazio.
    clearStudents();

    // Recarrega a interface para consultar os dados reais.
    await page.reload();

    await waitForStudents(page);

    const listMessage = page.getByTestId(
      "list-message",
    );

    // Verifica a mensagem de lista vazia.
    await expect(listMessage).toHaveText(
      EMPTY_MESSAGE,
    );

    await expect(listMessage).toBeVisible();

    await expect(listMessage).toHaveAttribute(
      "data-state",
      "success",
    );

    // Nenhuma linha de aluno deve existir.
    await expect(studentRows(page)).toHaveCount(0);

    // A tabela deve permanecer disponível.
    await expect(
      page.getByTestId("students-table"),
    ).toBeVisible();
  });
});
