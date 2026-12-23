import { CommerceSheet } from '../../commerce/CommerceSheet';
import { useT } from '../../../i18n';
import { useEffect, useRef, type RefObject } from 'react';
import type { Contact } from '../../../core/types';
import type { Playback } from '../../playback/hooks/usePlayback';
import { usePhoneTime } from '../phone-time';
import { PhoneFrame } from './PhoneFrame';
import { ConversationStart } from './ConversationStart';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import { MessageComposer } from './MessageComposer';
import { VoiceComposer } from './VoiceComposer';
import { FlowSheet } from '../../flows/components/FlowSheet';
import { ListPicker } from './ListPicker';
import { AttachmentPicker } from './AttachmentPicker';
export function PhonePreview({
  contact,
  playback: p,
  phoneRef,
  onSend,
  onStartVoice,
  onStartAttachment,
  composerDisabled = false,
}: {
  contact: Contact;
  playback: Playback;
  phoneRef: RefObject<HTMLDivElement | null>;
  onSend?: () => void;
  onStartVoice?: () => void;
  onStartAttachment?: () => void;
  composerDisabled?: boolean;
}) {
  const t = useT();
  const time = usePhoneTime();

  const body = useRef<HTMLDivElement>(null);
  const commerce = p.commerce.session;
  const commerceLocked = p.automatic || p.paused;
  const attach = p.media.session || (!p.running && onStartAttachment);
  useEffect(() => {
    if (body.current) body.current.scrollTop = body.current.scrollHeight;
  }, [p.messages, p.typing]);
  useEffect(() => {
    if (!p.paused) return;
    const animations =
      phoneRef.current
        ?.getAnimations?.({ subtree: true })
        .filter((a) => a.playState === 'running') ?? [];
    animations.forEach((animation) => animation.pause());
    return () => animations.forEach((animation) => animation.play());
  }, [p.paused, phoneRef]);
  return (
    <PhoneFrame
      time={time}
      contact={contact}
      paused={p.paused}
      phoneRef={phoneRef}
      pixCopied={p.commerce.pixCopied}
    >
      <div className="chat-body" ref={body}>
        <ConversationStart phoneRef={phoneRef} />
        <div
          className="messages"
          role="log"
          aria-label={t('phone.log')}
          aria-live="polite"
          aria-relevant="additions text"
          aria-atomic="false"
        >
          {p.messages.map((message) => {
            const content = message.commerce;
            const active = commerce?.messageId === message.id;
            const canOpen = !commerceLocked && (active || (!p.running && !commerce));
            return (
              <MessageBubble
                key={message.id}
                message={message}
                running={p.running}
                onOpen={p.openFlow}
                pendingId={p.interaction.pendingId}
                onReply={p.interaction.reply}
                onList={p.interaction.open}
                phoneRef={phoneRef}
                cartCount={
                  active && commerce.kind === 'shopping'
                    ? commerce.items.reduce((total, item) => total + item.quantity, 0)
                    : undefined
                }
                commercePlaybackLocked={content?.kind === 'pix' ? p.paused : commerceLocked}
                onCommerce={
                  canOpen && content?.kind === 'offer'
                    ? () => p.commerce.openOffer(message.id, content, !p.running)
                    : !p.paused && content?.kind === 'pix'
                      ? () => p.commerce.copyPix(message.id)
                      : undefined
                }
                attachmentDisabled={
                  p.automatic || (!!p.media.session && p.media.session.view !== 'closed')
                }
              />
            );
          })}
          {p.typing && <TypingIndicator />}
        </div>
      </div>
      {p.voiceComposer || (!p.running && onStartVoice) ? (
        <VoiceComposer
          recording={p.recordingVoice}
          elapsed={p.voiceElapsed}
          paused={p.paused}
          disabled={composerDisabled || p.automatic || p.paused}
          onBegin={() => {
            if (!p.running) onStartVoice?.();
            return p.beginVoice();
          }}
          onSend={p.sendVoice}
          onCancel={p.cancelVoice}
        />
      ) : (
        <MessageComposer
          value={attach ? '' : p.draft}
          followText={p.automatic}
          onChange={p.setDraft}
          onSend={onSend ?? p.send}
          disabled={
            !!attach ||
            !!commerce ||
            composerDisabled ||
            p.automatic ||
            p.paused ||
            (!!p.interaction.pendingId && !p.interaction.acceptsText)
          }
          attachmentDisabled={composerDisabled || p.automatic || p.paused}
          onAttach={
            attach
              ? () => {
                  if (!p.running) onStartAttachment?.();
                  p.media.open();
                }
              : undefined
          }
        />
      )}
      <CommerceSheet
        controls={p.commerce}
        container={phoneRef.current}
        locked={commerceLocked}
        returnFocus={(messageId) =>
          Array.from(body.current?.querySelectorAll<HTMLElement>('[data-message-id]') ?? [])
            .find((message) => message.dataset.messageId === messageId)
            ?.querySelector<HTMLElement>('[data-commerce-action]')
            ?.focus()
        }
      />
      <AttachmentPicker
        media={p.media}
        container={phoneRef.current}
        disabled={p.automatic || p.paused}
        onSend={p.sendAttachment}
        onSendLocation={p.sendLocation}
      />
      {p.flow && (
        <FlowSheet
          contact={contact}
          session={p.flow}
          error={p.flowError}
          onChange={p.changeFlow}
          onBack={p.backFlow}
          onClose={p.closeFlow}
          onNext={p.nextFlow}
        />
      )}
      {p.interaction.list && (
        <ListPicker
          message={p.interaction.list.message}
          selected={p.interaction.selection}
          container={phoneRef.current}
          onSelect={p.interaction.select}
          onConfirm={p.interaction.confirm}
          onClose={p.interaction.close}
        />
      )}
      <div
        data-recording-cursor
        className={`touch-cursor ${p.cursor.pressed ? 'pressed' : ''}`}
        style={{
          left: p.cursor.x,
          top: p.cursor.y,
          opacity: p.cursor.visible ? 1 : 0,
          transition:
            p.cursor.travelMs === undefined
              ? undefined
              : `left calc(${p.cursor.travelMs}ms / var(--cursor-speed, 1)) cubic-bezier(.4,0,.2,1), top calc(${p.cursor.travelMs}ms / var(--cursor-speed, 1)) cubic-bezier(.4,0,.2,1), opacity 0.15s`,
        }}
        aria-hidden="true"
      />
    </PhoneFrame>
  );
}
