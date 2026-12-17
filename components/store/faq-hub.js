'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { apiFetch } from '@/lib/api';

function normalizeText(value = '') {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function PorotitoAvatar({ className = 'h-12 w-12' }) {
  return (
    <span className={`relative flex shrink-0 items-center justify-center ${className}`}>
      <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-white shadow-sm ring-2 ring-white">
        <Image
          src="/images/porotito.png"
          alt="Porotito, asistente virtual de Poroto Petshop"
          width={96}
          height={96}
          className="h-full w-full object-cover"
        />
      </span>
      <span
        className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-[#28c76f]"
        aria-hidden="true"
      />
    </span>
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

function SearchIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.2-3.2" />
    </svg>
  );
}

function safeHref(href = '') {
  return /^\/(?!\/)/.test(href.trim());
}

function renderInline(text, keyPrefix) {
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

function RichAnswer({ content }) {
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
                <span>{renderInline(item, `${index}-${itemIndex}`)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p key={`line-${index}`}>{renderInline(block, String(index))}</p>
        )
      )}
    </div>
  );
}

export default function FaqHub({ groups = [], whatsappUrl = null }) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const idRef = useRef(0);

  const allFaqs = useMemo(
    () =>
      groups.flatMap((group) =>
        (group.items || []).map((item) => ({ ...item, category: group.category }))
      ),
    [groups]
  );
  const suggestedQuestions = useMemo(
    () => allFaqs.slice(0, 4).map((faq) => faq.question),
    [allFaqs]
  );

  const filteredGroups = useMemo(() => {
    const term = normalizeText(query).trim();
    return groups
      .filter((group) => activeCategory === 'Todos' || group.category === activeCategory)
      .map((group) => {
        const items = (group.items || []).filter((item) => {
          if (!term) return true;
          return normalizeText(`${item.question} ${item.answer}`).includes(term);
        });
        return { ...group, items };
      })
      .filter((group) => group.items.length);
  }, [activeCategory, groups, query]);

  const nextId = () => {
    idRef.current += 1;
    return `faq-chat-${Date.now()}-${idRef.current}`;
  };

  useEffect(() => {
    if (loading) {
      const node = listRef.current;
      if (node) node.scrollTop = node.scrollHeight;
    }
  }, [loading]);

  useEffect(() => {
    const node = listRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages]);

  const askQuestion = async (rawText) => {
    const text = String(rawText ?? input).trim();
    if (!text || loading) return;

    const history = messages
      .filter((message) => !message.isError)
      .slice(-6)
      .map(({ role, content }) => ({ role, content }));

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

  const handleAskSubmit = (event) => {
    event.preventDefault();
    askQuestion(input);
  };

  return (
    <div className="bg-brand-cream">
      <section className="container-page pb-6 pt-8 sm:pt-10 md:pb-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-brand-orange/20 bg-white/80 px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-orange-ink shadow-sm sm:text-[11px]">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-orange" aria-hidden="true" />
            Ayuda
          </p>
          <h1 className="mt-4 text-4xl font-black tracking-[-0.04em] text-brand-ink sm:text-5xl">
            Preguntas frecuentes
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-brand-ink/70 sm:text-base">
            ¿En qué te podemos ayudar? Respuestas rápidas sobre envíos, pagos, productos y
            Suscripción al Club Poroto. Si no encontrás lo que buscás, preguntale a Porotito.
          </p>
        </div>
      </section>

      <section className="container-page pb-8">
        <div className="relative overflow-hidden rounded-[2rem] border border-brand-orange/20 bg-white shadow-lift">
          <div
            className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-brand-sun/30 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-brand-coral/10 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative grid gap-6 p-5 sm:p-7 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
            <div>
              <div className="flex items-center gap-3">
                <PorotitoAvatar className="h-14 w-14" />
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-orange-ink">
                    Asistente virtual con IA
                  </p>
                  <h2 className="mt-0.5 text-2xl font-black leading-tight text-brand-ink">
                    Preguntale a Porotito
                  </h2>
                </div>
              </div>
              <p className="mt-4 max-w-xl text-sm leading-6 text-brand-ink/65">
                Contale tu duda y te responde al instante con la información real de la tienda:
                productos, precios, stock, envíos, pagos, retiro y Suscripción al Club Poroto.
              </p>

              {suggestedQuestions.length ? (
                <div className="mt-5">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-ink/70">
                    Preguntas rápidas
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {suggestedQuestions.map((question) => (
                      <button
                        key={question}
                        type="button"
                        onClick={() => askQuestion(question)}
                        disabled={loading}
                        className="rounded-full border border-brand-orange/25 bg-brand-cream/70 px-3 py-1.5 text-left text-[11px] font-bold leading-4 text-brand-ink/70 transition hover:border-brand-orange/60 hover:bg-white hover:text-brand-orange-ink disabled:opacity-50"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              <p className="mt-5 text-[11px] leading-5 text-brand-ink/70">
                Porotito usa IA y puede equivocarse. Si necesitás confirmar algo,{' '}
                {whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-extrabold text-brand-orange-ink hover:underline"
                  >
                    escribinos por WhatsApp
                  </a>
                ) : (
                  <Link href="/contacto" className="font-extrabold text-brand-orange-ink hover:underline">
                    escribinos desde Contacto
                  </Link>
                )}
                .
              </p>
            </div>

            <div className="flex min-h-[280px] flex-col overflow-hidden rounded-[1.5rem] border border-brand-ink/10 bg-[#fffaf4]">
              <div
                ref={listRef}
                role="log"
                aria-live="polite"
                aria-label="Conversación con Porotito"
                className="max-h-[330px] flex-1 space-y-3 overflow-y-auto p-4"
              >
                {!messages.length ? (
                  <div className="flex h-full min-h-[230px] flex-col items-center justify-center rounded-2xl border border-dashed border-brand-orange/25 bg-white/70 p-5 text-center">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-orange/10 text-brand-orange-ink">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-5 w-5"
                        aria-hidden="true"
                      >
                        <path d="M21 12a8 8 0 0 1-8 8H7l-4 2 1.4-4.2A8 8 0 1 1 21 12Z" />
                        <path d="M8.5 11h.01M12 11h.01M15.5 11h.01" />
                      </svg>
                    </span>
                    <p className="mt-2 text-sm font-extrabold text-brand-ink">¿Qué querés saber?</p>
                    <p className="mt-1 max-w-xs text-xs leading-5 text-brand-ink/70">
                      Escribí tu pregunta abajo o tocá una de las preguntas rápidas.
                    </p>
                  </div>
                ) : null}

                {messages.map((message) => {
                  const isUser = message.role === 'user';
                  return (
                    <div
                      key={message.id}
                      className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isUser ? (
                        <Image
                          src="/images/porotito.png"
                          alt="Porotito, asistente virtual de Poroto Petshop"
                          width={48}
                          height={48}
                          className="mb-0.5 h-7 w-7 rounded-full bg-white object-cover ring-1 ring-brand-ink/10"
                        />
                      ) : null}
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-5 shadow-sm ${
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
                          <RichAnswer content={message.content} />
                        )}
                      </div>
                    </div>
                  );
                })}

                {loading ? (
                  <div className="flex items-end gap-2">
                    <Image
                      src="/images/porotito.png"
                      alt="Porotito, asistente virtual de Poroto Petshop"
                      width={48}
                      height={48}
                      className="mb-0.5 h-7 w-7 rounded-full bg-white object-cover ring-1 ring-brand-ink/10"
                    />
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

              <form
                onSubmit={handleAskSubmit}
                className="border-t border-brand-ink/10 bg-white p-3"
              >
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
                        askQuestion(input);
                      }
                    }}
                    rows={1}
                    maxLength={800}
                    placeholder="Escribí tu pregunta..."
                    aria-label="Pregunta para Porotito"
                    className="max-h-24 min-h-[42px] flex-1 resize-none rounded-2xl border border-brand-ink/15 bg-brand-cream/35 px-3.5 py-2.5 text-sm leading-5 text-brand-ink outline-none placeholder:text-brand-ink/70 focus:border-brand-orange/60"
                  />
                  <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    aria-label="Enviar pregunta a Porotito"
                    className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-brand-orange text-brand-ink transition hover:bg-brand-orange/90 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <SendIcon />
                  </button>
                </div>
                <p className="mt-2 text-[10px] leading-4 text-brand-ink/70">
                  Respuestas generadas con IA a partir de la información de Poroto Petshop.
                </p>
              </form>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page pb-16">
        <div className="rounded-[2rem] border border-white bg-white/75 p-5 shadow-soft backdrop-blur sm:p-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-orange-ink">
                Respuestas rápidas
              </p>
              <h2 className="mt-1 text-2xl font-black tracking-[-0.03em] text-brand-ink md:text-3xl">
                Buscá tu pregunta
              </h2>
            </div>
            <div className="relative w-full lg:max-w-sm">
              <label htmlFor="faq-search" className="sr-only">
                Buscar en preguntas frecuentes
              </label>
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-ink/70" />
              <input
                id="faq-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar una pregunta..."
                className="field-input pl-10"
              />
            </div>
          </div>

          {groups.length ? (
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveCategory('Todos')}
                className={`rounded-full px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wide transition ${
                  activeCategory === 'Todos'
                    ? 'bg-brand-orange text-brand-ink shadow-sm'
                    : 'border border-brand-ink/10 bg-white text-brand-ink/70 hover:border-brand-orange/40 hover:text-brand-orange-ink'
                }`}
              >
                Todos ({allFaqs.length})
              </button>
              {groups.map((group) => (
                <button
                  key={group.category}
                  type="button"
                  onClick={() => setActiveCategory(group.category)}
                  className={`rounded-full px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wide transition ${
                    activeCategory === group.category
                      ? 'bg-brand-orange text-brand-ink shadow-sm'
                      : 'border border-brand-ink/10 bg-white text-brand-ink/70 hover:border-brand-orange/40 hover:text-brand-orange-ink'
                  }`}
                >
                  {group.category} ({group.items.length})
                </button>
              ))}
            </div>
          ) : null}

          <div className="mt-6 space-y-6">
            {filteredGroups.length ? (
              filteredGroups.map((group) => (
                <section key={group.category}>
                  <h3 className="flex items-center gap-2 text-base font-black text-brand-ink">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-orange" aria-hidden="true" />
                    {group.category}
                  </h3>
                  <div className="mt-3 space-y-2">
                    {group.items.map((faq) => (
                      <details
                        key={faq.id}
                        className="group overflow-hidden rounded-2xl border border-brand-ink/5 bg-white shadow-sm transition open:shadow-soft"
                      >
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-sm font-extrabold text-brand-ink [&::-webkit-details-marker]:hidden">
                          <span>{faq.question}</span>
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-cream text-lg font-light text-brand-ink transition group-open:rotate-45">
                            +
                          </span>
                        </summary>
                        <div className="border-t border-brand-ink/5 px-4 py-4 text-sm leading-7 text-muted">
                          {faq.answer}
                        </div>
                      </details>
                    ))}
                  </div>
                </section>
              ))
            ) : groups.length ? (
              <div className="rounded-2xl border border-dashed border-brand-orange/30 bg-brand-cream/70 p-6 text-center">
                <p className="font-bold text-brand-ink">
                  No encontramos preguntas con esa búsqueda.
                </p>
                <p className="mt-1 text-sm text-muted">
                  Probá con otra palabra o preguntale directo a Porotito arriba.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setActiveCategory('Todos');
                  }}
                  className="btn-outline mt-4 text-xs"
                >
                  Limpiar búsqueda
                </button>
              </div>
            ) : (
              <p className="surface-card p-6 text-sm text-muted">
                Todavía no hay preguntas publicadas.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
