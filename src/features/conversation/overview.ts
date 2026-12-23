import { resolve } from '../../core/engine';
import { formatPhoneTime } from './phone-time';
import { commercePreview } from '../../core/commerce';
import {
  hasVariableReferences,
  captureMenuReply,
  isCustomerText,
  previousVariables,
  resolveVariableMessage,
  variablePath,
  type VariableValues,
} from '../../core/journey-variables';
import { captureFlowVariables, flowAnswerText } from '../flows/journey-variables';
import { automaticAnswer } from '../flows/answers';
import { automaticOption, isReplyButton } from '../../core/message-buttons';
import type {
  Attachment,
  ChatMessage,
  FlowComponent,
  FlowStep,
  Project,
  Step,
} from '../../core/types';
import { advance, createSession, getComponents } from '../flows/model';
import { stepAttachment } from '../../core/attachments';

/** Resolve only the configured path and visible fields; never animate or change application state. */
export function flowOverviewReply(step: FlowStep, variables?: VariableValues): string {
  const lines: string[] = [];
  try {
    let session = createSession(step);
    const visited = new Set<number>();
    while (visited.size < 30 && !visited.has(session.index)) {
      visited.add(session.index);
      const filled = new Set<FlowComponent>();
      // Filling one answer may reveal another field on the same screen.
      for (let fieldCount = 0; fieldCount < 200; fieldCount++) {
        const field = getComponents(session).find((c) => c.name && !filled.has(c));
        if (!field?.name) break;
        filled.add(field);
        const context = { data: session.data, form: session.form };
        const value = variables
          ? automaticAnswer(field, step.answers, context).value
          : resolve(step.answers[field.name], context);
        if (value !== undefined)
          session = { ...session, form: { ...session.form, [field.name]: value } };
      }
      for (const field of getComponents(session).filter((c) => c.name)) {
        const value = session.form[field.name!];
        if (value === undefined || value === null || value === '') continue;
        const answer = flowAnswerText(field, value, session);
        if (!answer) continue;
        const label = String(
          resolve(field.label, { data: session.data, form: session.form }) ?? field.name,
        ).replace(/[?:]+\s*$/, '');
        lines.push(`${label}: ${answer}`);
      }
      const result = advance(session);
      if (!result.session) {
        if (variables) captureFlowVariables(session, variables);
        break;
      }
      session = result.session;
    }
  } catch {
    // An incomplete editor draft can still show its configured completion and resolved answers.
  }
  return [step.completion, ...lines].filter(Boolean).join('\n');
}

function exampleReply(
  step: Step,
  attachment: Attachment | undefined,
  variables?: VariableValues,
): { reply: string; selection?: string } {
  if (step.type === 'flow') return { reply: flowOverviewReply(step, variables) };
  if (variables && isCustomerText(step))
    variables.set(variablePath('chat', step.id, 'text'), step.text.trim());
  if (variables && step.type === 'user' && attachment?.kind === 'location') {
    variables.set(variablePath('location', step.id, 'name'), attachment.name);
    variables.set(variablePath('location', step.id, 'address'), attachment.address ?? '');
  }
  if (step.type !== 'business' || !step.interactive) return { reply: '' };
  if (step.interactive.autoReplyText !== undefined) {
    const reply = step.interactive.autoReplyText.trim();
    if (variables && reply) captureMenuReply(variables, step.id, reply);
    return { reply };
  }
  const selected = automaticOption(step.interactive);
  const isReply = selected && (step.interactive.kind === 'list' || isReplyButton(selected));
  if (variables && selected && isReply) {
    captureMenuReply(variables, step.id, selected.title, selected);
  }
  return { reply: selected && isReply ? selected.title : '', selection: selected?.id };
}

export function previousVariablesWithExamples(project: Project, index: number) {
  const options = previousVariables(project, index);
  if (!options.length) return options;
  const examples: VariableValues = new Map();
  for (const step of project.steps.slice(0, index))
    exampleReply(step, stepAttachment(step), examples);
  return options.map((option) => ({ ...option, example: examples.get(option.path) }));
}

export function conversationOverviewMessages(
  project: Project,
  time = formatPhoneTime(),
  through = project.steps.length,
): ChatMessage[] {
  const variables: VariableValues = new Map();
  const capture = project.steps.slice(0, through).some(hasVariableReferences);
  return project.steps.slice(0, through).flatMap((step, index) => {
    const resolved = resolveVariableMessage(step, variables);
    const attachment = stepAttachment(step);
    const message: ChatMessage = {
      id: `overview:${index}:message`,
      direction: step.type === 'user' ? 'user' : 'business',
      text:
        step.type === 'user' && step.commerce
          ? ''
          : step.type !== 'flow' && step.media
            ? (step.media.caption ?? '')
            : step.text,
      ...resolved,
      attachment,
      commerce: commercePreview(project, index),
      time,
      ...(step.type === 'user' && step.voiceDurationSeconds !== undefined
        ? { voiceDurationMs: step.voiceDurationSeconds * 1000 }
        : {}),
      flowStep: step.type === 'flow' ? step : undefined,
      interactive: step.type === 'business' ? step.interactive : undefined,
    };
    const { reply, selection } = exampleReply(step, attachment, capture ? variables : undefined);
    if (selection !== undefined) message.selection = selection;
    return reply
      ? [message, { id: `overview:${index}:reply`, direction: 'user' as const, text: reply, time }]
      : [message];
  });
}

export function previewVariableMessage(project: Project, index: number) {
  if (index < 0 || !hasVariableReferences(project.steps[index])) return;
  const message = conversationOverviewMessages(project, '', index + 1).find(
    ({ id }) => id === 'overview:' + index + ':message',
  );
  if (message) return { text: message.text, formattedText: message.formattedText };
}
