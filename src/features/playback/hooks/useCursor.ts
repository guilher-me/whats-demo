import { t } from '../../../i18n';
import { useState, type RefObject } from 'react';
import { delay } from '../../../core/async';
import { readingDuration } from '../humanTiming';
export interface CursorState {
  x: number;
  y: number;
  visible: boolean;
  pressed: boolean;
  travelMs?: number;
}
export function useCursor(phone: RefObject<HTMLDivElement | null>, wait: typeof delay = delay) {
  const [cursor, setCursor] = useState<CursorState>({ x: 0, y: 0, visible: false, pressed: false });
  const hide = () => setCursor((c) => ({ ...c, visible: false, pressed: false }));
  const press = async (
    element: HTMLElement | null,
    signal: AbortSignal,
    action: () => Promise<void>,
  ) => {
    if (!element || !phone.current) throw new Error(t('errors.cursor'));
    element.scrollIntoView?.({ block: 'nearest' });
    const bounds = phone.current.getBoundingClientRect(),
      target = element.getBoundingClientRect();
    const x = target.left - bounds.left + target.width / 2 - phone.current.clientLeft;
    const y = target.top - bounds.top + target.height / 2 - phone.current.clientTop;
    if (signal.aborted) return wait(0, signal);
    // One destination per action. First appearance fades in at its target, without flying in.
    setCursor((previous) => ({
      x,
      y,
      visible: true,
      pressed: false,
      travelMs: previous.visible ? 380 : 0,
    }));
    await wait(380, signal);
    setCursor((c) => ({ ...c, pressed: true }));
    await action();
    setCursor((c) => ({ ...c, pressed: false }));
    await wait(300, signal);
  };
  const touch = (element: HTMLElement | null, signal: AbortSignal, action?: () => void) =>
    press(element, signal, async () => {
      await wait(100, signal);
      action?.();
    });
  const type = async (
    element: HTMLElement | null,
    text: string,
    signal: AbortSignal,
    update: (value: string) => void,
    date = false,
    canContinue = () => true,
  ) => {
    await touch(element, signal, () => element?.focus());
    if (!canContinue()) return;
    update('');
    if (date) {
      await wait(250, signal);
      if (!canContinue()) return;
      update(text);
    } else {
      let value = '';
      for (const char of text) {
        await wait(75, signal);
        if (!canContinue()) return;
        value += char;
        update(value);
      }
    }
    await wait(200, signal);
  };
  // Reading is a pause for the person, not an instruction to move the mouse.
  const read = (text: string, signal: AbortSignal) => wait(readingDuration(text), signal);
  return { cursor, touch, press, type, read, hide };
}
