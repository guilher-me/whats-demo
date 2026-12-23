// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from '../src/app/App';
import { createLumaProject } from './fixtures/luma-project';
import { createInteractive } from '../src/core/interactive';
import { STORAGE_KEY } from '../src/core/project';
import type { BusinessInteractive } from '../src/core/types';
beforeEach(() => {
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
    configurable: true,
    value: vi.fn(),
  });
  localStorage.clear();
  history.replaceState(null, '', '/');
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
});
async function tick(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}
async function start(
  kind: BusinessInteractive['kind'],
  config: Pick<BusinessInteractive, 'allowFreeText' | 'autoReplyText' | 'autoReplyId'> = {},
  nextText = 'Resposta recebida.',
) {
  const project = createLumaProject();

  const interactive = { ...createInteractive(kind), autoReplyId: 'option-2', ...config };
  project.steps = [
    {
      id: 'interactive',
      type: 'business',
      text: 'Qual atendimento você precisa?',
      delay: 0,
      interactive,
    },
    { id: 'done', type: 'business', text: nextText, delay: 0 },
  ];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
  render(<App />);
  await act(async () => {});
}
it('permite criar e editar botões pelo painel sem JSON e bloqueia opções inválidas', async () => {
  await start('buttons');
  expect(screen.getAllByLabelText('Texto do botão')).toHaveLength(2);
  fireEvent.click(screen.getByRole('button', { name: '＋ Adicionar botão' }));
  expect(screen.getAllByLabelText('Texto do botão')).toHaveLength(3);
  expect(screen.getByRole('button', { name: '＋ Adicionar botão' })).toBeDisabled();
  fireEvent.change(screen.getAllByLabelText('Texto do botão')[0], { target: { value: '' } });
  expect(screen.getByRole('button', { name: 'Iniciar manual' })).toBeDisabled();
  fireEvent.change(screen.getAllByLabelText('Texto do botão')[0], {
    target: { value: 'Novo botão' },
  });
  expect(screen.getByRole('button', { name: 'Iniciar manual' })).toBeEnabled();
});
it.each(['buttons', 'list'] as const)(
  'aceita uma mensagem digitada no menu %s e registra a resposta como texto',
  async (kind) => {
    await start(
      kind,
      {},
      'Recebi: {{chat.interactive.text}} ({{choice.interactive.id ?? "texto"}})',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar manual' }));
    await tick(1);
    const input = screen.getByLabelText('Mensagem');
    expect(input).toBeEnabled();
    if (kind === 'list') {
      fireEvent.click(screen.getByRole('button', { name: 'Ver opções' }));
      fireEvent.click(screen.getByRole('button', { name: 'Fechar lista' }));
    }
    fireEvent.change(input, { target: { value: '  Vocês abrem sábado?  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mensagem' }));
    await tick(10);
    const state = window.whatsDemo!.getState();
    expect(state.messages.filter((m) => m.direction === 'user').map((m) => m.text)).toEqual([
      'Vocês abrem sábado?',
    ]);
    expect(state.messages[0].selection).toBeUndefined();
    expect(state.messages.at(-1)?.text).toBe('Recebi: Vocês abrem sábado? (texto)');
    expect(state.pendingMessageId).toBeNull();
  },
);
it.each(['buttons', 'list'] as const)(
  'mantém a escolha obrigatória de %s salvos sem a configuração nova',
  async (kind) => {
    await start(kind, { allowFreeText: undefined }, 'Recebi: {{chat.interactive.text}}');
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar manual' }));
    await tick(1);
    expect(screen.getByLabelText('Mensagem')).toBeDisabled();
    if (kind === 'buttons') fireEvent.click(screen.getByRole('button', { name: 'Agendamento' }));
    else {
      fireEvent.click(screen.getByRole('button', { name: 'Ver opções' }));
      fireEvent.click(screen.getByRole('radio', { name: 'Agendamento' }));
      fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    }
    await tick(10);
    expect(window.whatsDemo!.getState().messages.at(-1)?.text).toBe('Recebi: Agendamento');
  },
);
it.each(['buttons', 'list'] as const)(
  'configura e anima texto livre para %s pelo editor',
  async (kind) => {
    await start(kind, { allowFreeText: undefined }, 'Recebi: {{chat.interactive.text}}');
    const allowed = screen.getByRole('combobox', { name: 'Respostas permitidas' });
    expect(allowed).toHaveTextContent('Somente opções do menu');
    fireEvent.keyDown(allowed, { key: 'ArrowDown' });
    await act(async () => {});
    fireEvent.click(screen.getByRole('option', { name: 'Opção do menu ou texto livre' }));
    fireEvent.click(screen.getByText('Cabeçalho, rodapé e resposta automática'));
    fireEvent.keyDown(screen.getByRole('combobox', { name: 'Resposta no modo automático' }), {
      key: 'ArrowDown',
    });
    await act(async () => {});
    fireEvent.click(screen.getByRole('option', { name: 'Digitar texto livre' }));
    expect(screen.getByRole('button', { name: 'Iniciar manual' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Reproduzir automaticamente' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Texto da resposta automática'), {
      target: { value: 'Tem vaga amanhã?' },
    });
    expect(window.whatsDemo!.getProject().steps[0]).toMatchObject({
      interactive: { allowFreeText: true, autoReplyText: 'Tem vaga amanhã?' },
    });
    await tick(700);
    expect(screen.getByRole('button', { name: 'Reproduzir automaticamente' })).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: 'Reproduzir automaticamente' }));
    expect(window.whatsDemo!.getState().running).toBe(true);
    for (let i = 0; i < 14; i++) await tick(1000);
    const state = window.whatsDemo!.getState();
    expect(state.status).toBe('Conversa concluída.');
    expect(state.messages.filter((m) => m.direction === 'user').map((m) => m.text)).toEqual([
      'Tem vaga amanhã?',
    ]);
    expect(state.messages[0].selection).toBeUndefined();
    expect(state.messages.at(-1)?.text).toBe('Recebi: Tem vaga amanhã?');
    expect(state.running).toBe(false);
  },
);
it('cancela a digitação automática quando uma opção é escolhida durante a animação', async () => {
  await start(
    'buttons',
    { autoReplyId: undefined, autoReplyText: 'Texto que demora para digitar.' },
    'Recebi: {{chat.interactive.text}}',
  );
  fireEvent.click(screen.getByRole('button', { name: 'Reproduzir automaticamente' }));
  for (let i = 0; i < 30 && !screen.getByLabelText('Mensagem').getAttribute('value'); i++)
    await tick(200);
  expect(screen.getByLabelText('Mensagem')).not.toHaveValue('');
  fireEvent.click(screen.getByRole('button', { name: 'Agendamento' }));
  await tick(10000);
  const state = window.whatsDemo!.getState();
  expect(state.messages.filter((m) => m.direction === 'user').map((m) => m.text)).toEqual([
    'Agendamento',
  ]);
  expect(screen.getByLabelText('Mensagem')).toHaveValue('');
  expect(state.messages.at(-1)?.text).toBe('Recebi: Agendamento');
});
it('preserva o rascunho incompleto ao recarregar sem liberar a reprodução', async () => {
  await start('buttons');
  fireEvent.change(screen.getAllByLabelText('Texto do botão')[0], { target: { value: '' } });
  cleanup();
  render(<App />);
  await act(async () => {});
  expect(screen.getAllByLabelText('Texto do botão')[0]).toHaveValue('');
  expect(screen.getByRole('button', { name: 'Iniciar manual' })).toBeDisabled();
  expect(screen.getByText('2 etapas')).toBeInTheDocument();
});
it('aguarda a escolha manual e registra uma única resposta do cliente', async () => {
  await start('buttons');
  fireEvent.click(screen.getByRole('button', { name: 'Iniciar manual' }));
  await tick(1);
  expect(document.querySelector('.messages')).not.toHaveTextContent('Resposta recebida.');
  const button = within(document.querySelector('.messages') as HTMLElement).getByRole('button', {
    name: 'Agendamento',
  });
  fireEvent.click(button);
  fireEvent.click(button);
  await tick(1);
  expect(document.querySelectorAll('.bubble.user')).toHaveLength(1);
  expect(document.querySelector('.bubble.user')).toHaveTextContent('Agendamento');
  expect(document.querySelector('.messages')).toHaveTextContent('Resposta recebida.');
});
it('abre, fecha e confirma uma lista sem avançar antes da confirmação', async () => {
  await start('list');
  fireEvent.click(screen.getByRole('button', { name: 'Iniciar manual' }));
  await tick(1);
  fireEvent.click(screen.getByRole('button', { name: /Ver opções/ }));
  expect(screen.getByRole('dialog', { name: 'Ver opções' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Fechar lista' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /Ver opções/ }));
  const picker = screen.getByRole('dialog', { name: 'Ver opções' });
  expect(within(picker).getByRole('button', { name: 'Enviar' })).toBeDisabled();
  fireEvent.click(within(picker).getByRole('radio', { name: 'Falar com atendente' }));
  expect(document.querySelector('.messages')).not.toHaveTextContent('Resposta recebida.');
  fireEvent.click(within(picker).getByRole('button', { name: 'Enviar' }));
  await tick(1);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(document.querySelector('.bubble.user')).toHaveTextContent('Falar com atendente');
  expect(document.querySelector('.messages')).toHaveTextContent('Resposta recebida.');
});
it.each(['buttons', 'list'] as const)(
  'anima %s e usa a resposta automática configurada',
  async (kind) => {
    await start(kind);
    fireEvent.click(screen.getByRole('button', { name: 'Reproduzir automaticamente' }));
    for (let i = 0; i < 8; i++) await tick(1000);
    expect(document.querySelector('.play-status')).toHaveTextContent('Conversa concluída.');
    expect(document.querySelector('.bubble.user')).toHaveTextContent('Falar com atendente');
  },
);
it.each(['buttons', 'list'] as const)(
  'libera %s assim que a mensagem aparece, inclusive durante a leitura automática',
  async (kind) => {
    await start(kind);
    fireEvent.click(screen.getByRole('button', { name: 'Reproduzir automaticamente' }));
    await tick(1);

    const button = screen.getByRole('button', {
      name: kind === 'list' ? 'Ver opções' : 'Agendamento',
    });
    expect(button).toBeEnabled();
    expect(document.querySelectorAll('.bubble.user')).toHaveLength(0);
    fireEvent.click(button);
    if (kind === 'list') {
      const picker = screen.getByRole('dialog', { name: 'Ver opções' });
      fireEvent.click(within(picker).getByRole('radio', { name: 'Agendamento' }));
      fireEvent.click(within(picker).getByRole('button', { name: 'Enviar' }));
    }

    await tick(1);
    expect(document.querySelector('.messages')).toHaveTextContent('Resposta recebida.');
    await tick(8000);
    expect(document.querySelector('.play-status')).toHaveTextContent('Conversa concluída.');
    expect(document.querySelectorAll('.bubble.user')).toHaveLength(1);
    expect(document.querySelector('.bubble.user')).toHaveTextContent('Agendamento');
  },
);
it('pauses and resumes with an open list without losing the selected option', async () => {
  await start('list');
  fireEvent.click(screen.getByRole('button', { name: 'Iniciar manual' }));
  await tick(1);
  fireEvent.click(screen.getByRole('button', { name: /Ver opções/ }));
  const choice = screen.getByRole('radio', { name: /Falar com atendente/ });
  fireEvent.click(choice);
  const before = window.whatsDemo!.getState().messages;
  fireEvent.click(screen.getByRole('button', { name: 'Pausar reprodução' }));
  await tick(10000);
  expect(choice).toBeChecked();
  expect(document.querySelector('[role="dialog"]')).not.toBeNull();
  expect(window.whatsDemo!.getState().messages).toEqual(before);
  fireEvent.click(screen.getByRole('button', { name: 'Continuar reprodução' }));
  expect(screen.getByRole('radio', { name: /Falar com atendente/ })).toBeChecked();
  fireEvent.click(screen.getByRole('button', { name: /^Enviar$/ }));
  await tick(1000);
  expect(
    window.whatsDemo!.getState().messages.filter((m) => m.text === 'Falar com atendente'),
  ).toHaveLength(1);
});
it('parar fecha a lista, cancela a espera e permite uma nova reprodução', async () => {
  await start('list');
  fireEvent.click(screen.getByRole('button', { name: 'Iniciar manual' }));
  await tick(1);
  fireEvent.click(screen.getByRole('button', { name: /Ver opções/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Fechar lista' }));
  fireEvent.click(screen.getByRole('button', { name: 'Reiniciar prévia' }));
  await tick(5000);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(document.querySelector('.messages')).not.toHaveTextContent('Resposta recebida.');
  fireEvent.click(screen.getByRole('button', { name: 'Reproduzir automaticamente' }));
  await tick(8000);
  expect(document.querySelector('.play-status')).toHaveTextContent('Conversa concluída.');
});
