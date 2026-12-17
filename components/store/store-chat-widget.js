'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Fragment, useEffect, useRef, useState } from 'react';
import { apiFetch } from '@/lib/api';

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content:
    '¡Hola! Soy Porotito, el asistente de Poroto Petshop. Te puedo ayudar a encontrar productos, resolver dudas sobre envíos, pagos, preguntas frecuentes o suscripciones. ¿Qué necesitás?',
};

const QUICK_PROMPTS = [
  { label: 'Ver planes', message: 'Quiero ver los planes de suscripción y sus precios.' },
  { label: 'Alimento para gato', message: 'Busco alimento para mi gato.' },
  { label: 'Envíos', message: '¿Cómo funcionan los envíos?' },
  { label: 'Cómo comprar', message: '¿Cómo puedo hacer una compra?' },
];

function CloseIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

function SendIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 19V5" />
      <path d="m6 11 6-6 6 6" />
    </svg>
  );
}

function PorotitoAvatar({ className = 'h-9 w-9', showStatus = true }) {
  return (
    <span className={`relative flex shrink-0 items-center justify-center ${className}`}>
      <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-white shadow-sm ring-1 ring-brand-ink/10">
        <Image
          src="/images/porotito.png"
          alt="Porotito, asistente virtual de Poroto Petshop"
          width={96}
          height={96}
          className="h-full w-full object-cover"
        />
      </span>
      {showStatus ? (
        <span
          className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#28c76f]"
          aria-hidden="true"
        />
      ) : null}
    </span>
  );
}

function safeHref(href = '') {
  return /^\/(?!\/)/.test(href.trim());
}

function renderInline(text, keyPrefix, onNavigate) {
  const pattern = /(\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*)/g;
  const parts = [];
  let lastIndex = 0;
  let match;
  let counter = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ key: `${keyPrefix}-t-${counter++}`, node: text.slice(lastIndex, match.index) });
    }

    if (match[2] && match[3]) {
      const label = match[2];
      const href = match[3].trim();
      if (safeHref(href)) {
        parts.push({
          key: `${keyPrefix}-l-${counter++}`,
          node: (
            <Link
              href={href}
              onClick={onNavigate}
              className="font-bold text-brand-orange-ink underline decoration-brand-orange/30 underline-offset-2 transition hover:decoration-brand-orange"
            >
              {label}
            </Link>
          ),
        });
      } else {
        parts.push({ key: `${keyPrefix}-l-${counter++}`, node: label });
      }
    } else if (match[4]) {
      parts.push({
        key: `${keyPrefix}-b-${counter++}`,
        node: <strong className="font-extrabold text-brand-ink">{match[4]}</strong>,
      });
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push({ key: `${keyPrefix}-e-${counter++}`, node: text.slice(lastIndex) });
  }

  return parts.map((part) => <Fragment key={part.key}>{part.node}</Fragment>);
}

function RichMessage({ content, onNavigate }) {
  const lines = String(content || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const blocks = [];
  let list = null;

  for (const line of lines) {
    const bullet = line.match(/^[-•*]\s+(.*)$/) || line.match(/^\d+[.)]\s+(.*)$/);
    if (bullet) {
      if (!list) {
        list = [];
        blocks.push(list);
      }
      list.push(bullet[1]);
    } else {
      list = null;
      blocks.push(line);
    }
  }

  return (
    <div className="space-y-1.5 break-words">
      {blocks.map((block, index) =>
        Array.isArray(block) ? (
          <ul key={`list-${index}`} className="space-y-1">
            {block.map((item, itemIndex) => (
              <li key={`item-${index}-${itemIndex}`} className="flex gap-1.5">
                <span className="mt-px shrink-0 text-brand-orange-ink">•</span>
                <span>{renderInline(item, `${index}-${itemIndex}`, onNavigate)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p key={`line-${index}`}>{renderInline(block, String(index), onNavigate)}</p>
        )
      )}
    </div>
  );
}

export default function StoreChatWidget({ whatsappUrl = null }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const idRef = useRef(0);

  const nextId = () => {
    idRef.current += 1;
    return `chat-${Date.now()}-${idRef.current}`;
  };

  useEffect(() => {
    if (!open) return;
    const node = listRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, loading, open]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.clearTimeout(timer);
    };
  }, [open]);

  const sendMessage = async (rawText) => {
    const text = String(rawText ?? input).trim();
    if (!text || loading) return;

    const history = messages
      .filter((message) => message.id !== 'welcome' && !message.isError)
      .slice(-10)
      .map((message) => ({ role: message.role, content: message.content }));

    setMessages((current) => [...current, { id: nextId(), role: 'user', content: text }]);
    setInput('');
    if (inputRef.current) inputRef.current.style.height = '42px';
    setLoading(true);

    try {
      const data = await apiFetch('/api/storefront/chat', {
        method: 'POST',
        body: { message: text, history },
      });
      const reply = String(data?.reply || '').trim();
      setMessages((current) => [
        ...current,
        {
          id: nextId(),
          role: 'assistant',
          content:
            reply ||
            'No pude obtener una respuesta. Probá de nuevo o escribinos por WhatsApp.',
        },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          id: nextId(),
          role: 'assistant',
          isError: true,
          content:
            error?.message ||
            'No pude responder en este momento. Probá de nuevo o escribinos por WhatsApp.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  if (!open) {
    return (
      <div className="porotito-launcher fixed bottom-4 left-3 z-40 sm:bottom-6 sm:left-6">
        <span
          className="porotito-launcher-glow pointer-events-none absolute -inset-1.5 rounded-full bg-brand-orange/35 blur-md"
          aria-hidden="true"
        />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          className="porotito-launcher-float group relative inline-flex h-14 items-center gap-2.5 rounded-full border-2 border-white/80 bg-brand-orange pl-1.5 pr-4 text-brand-ink shadow-lift transition-colors duration-200 hover:bg-brand-orange/95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/50 focus-visible:ring-offset-2"
        >
          <span className="sr-only">Abrir chat: </span>
          <span aria-hidden="true">
            <PorotitoAvatar className="h-11 w-11" />
          </span>
          <span className="text-left leading-tight">
            <span className="block text-sm font-black tracking-[-0.01em]">Porotito</span>
            <span className="block text-[9px] font-extrabold uppercase tracking-[0.12em] text-brand-ink/80">
              Asistente
            </span>
          </span>
        </button>
      </div>
    );
  }

  return (
    <section
      id="store-chat-panel"
      role="dialog"
      aria-label="Chat de Porotito, asistente de Poroto Petshop"
      className="fixed bottom-4 left-3 right-3 z-50 flex h-[min(600px,calc(100dvh-2rem))] flex-col overflow-hidden rounded-[1.5rem] border border-brand-ink/10 bg-white shadow-2xl sm:bottom-6 sm:left-6 sm:right-auto sm:w-[390px]"
    >
      <header className="flex items-center justify-between gap-3 border-b border-brand-ink/10 bg-brand-cream/70 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <PorotitoAvatar className="h-10 w-10" />
          <div className="min-w-0">
            <p className="truncate text-sm font-black leading-tight text-brand-ink">Porotito</p>
            <p className="truncate text-[10px] font-semibold text-brand-ink/70">
              Asistente virtual de Poroto Petshop
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Cerrar chat de Porotito"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-brand-ink/70 transition hover:text-brand-ink"
        >
          <CloseIcon />
        </button>
      </header>

      <div
        ref={listRef}
        role="log"
        aria-live="polite"
        aria-label="Conversación con Porotito"
        className="flex-1 space-y-3 overflow-y-auto bg-[#fffaf4] px-4 py-3"
      >
        {messages.map((message) => {
          const isUser = message.role === 'user';
          return (
            <div
              key={message.id}
              className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser ? <PorotitoAvatar className="mb-0.5 h-7 w-7" showStatus={false} /> : null}
              <div
                className={`max-w-[84%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-5 shadow-sm ${
                  isUser
                    ? 'rounded-br-md bg-brand-ink text-white'
                    : `rounded-bl-md border bg-white text-brand-ink ${
                        message.isError ? 'border-brand-orange/35' : 'border-brand-ink/10'
                      }`
                }`}
              >
                {isUser ? (
                  <p className="whitespace-pre-wrap break-words">{message.content}</p>
                ) : (
                  <RichMessage content={message.content} onNavigate={() => setOpen(false)} />
                )}
              </div>
            </div>
          );
        })}

        {messages.length === 1 && !loading ? (
          <div className="flex flex-wrap gap-1.5 pl-9">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt.label}
                type="button"
                onClick={() => sendMessage(prompt.message)}
                className="rounded-full border border-brand-orange/25 bg-white px-2.5 py-1.5 text-[11px] font-bold text-brand-ink/70 transition hover:border-brand-orange/60 hover:text-brand-orange-ink"
              >
                {prompt.label}
              </button>
            ))}
          </div>
        ) : null}

        {loading ? (
          <div className="flex items-end gap-2">
            <PorotitoAvatar className="mb-0.5 h-7 w-7" showStatus={false} />
            <div
              className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-brand-ink/10 bg-white px-3.5 py-3 shadow-sm"
              aria-label="Porotito está escribiendo"
            >
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-orange [animation-delay:-0.2s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-orange [animation-delay:-0.1s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-orange" />
            </div>
          </div>
        ) : null}
      </div>

      <form onSubmit={handleSubmit} className="border-t border-brand-ink/10 bg-white px-3 pb-2.5 pt-2.5">
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              event.target.style.height = 'auto';
              event.target.style.height = `${Math.min(event.target.scrollHeight, 96)}px`;
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                sendMessage(input);
              }
            }}
            rows={1}
            maxLength={800}
            placeholder="Escribile a Porotito..."
            aria-label="Mensaje para Porotito"
            className="max-h-24 min-h-[42px] flex-1 resize-none rounded-2xl border border-brand-ink/15 bg-brand-cream/35 px-3.5 py-2.5 text-sm leading-5 text-brand-ink outline-none placeholder:text-brand-ink/70 focus:border-brand-orange/60"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Enviar mensaje a Porotito"
            className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-brand-orange text-brand-ink transition hover:bg-brand-orange/90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <SendIcon />
          </button>
        </div>
        <div className="mt-2 flex items-center justify-between gap-2 text-[10px] leading-4 text-brand-ink/70">
          <span>Porotito usa IA · puede equivocarse</span>
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 font-extrabold text-brand-orange-ink hover:underline"
            >
              Escribinos por WhatsApp
            </a>
          ) : null}
        </div>
      </form>
    </section>
  );
}
