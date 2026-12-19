'use client';

import { Payment, initMercadoPago } from '@mercadopago/sdk-react';
import { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '@/lib/api';
import Spinner from '@/components/ui/spinner';

const BRICK_ID = 'poroto-mercadopago-card-brick';
let initializedKey = '';

function rejectionMessage(statusDetail = '') {
  switch (statusDetail) {
    case 'cc_rejected_insufficient_amount':
      return 'La tarjeta no tiene fondos suficientes. Probá con otra tarjeta.';
    case 'cc_rejected_bad_filled_security_code':
      return 'Revisá el código de seguridad de la tarjeta.';
    case 'cc_rejected_bad_filled_date':
      return 'Revisá la fecha de vencimiento de la tarjeta.';
    case 'cc_rejected_bad_filled_card_number':
      return 'Revisá el número de la tarjeta.';
    case 'cc_rejected_call_for_authorize':
      return 'Tu banco necesita que autorices el pago. Probá nuevamente o usá otra tarjeta.';
    default:
      return 'El pago fue rechazado. Probá con otra tarjeta o elegí otro medio de pago.';
  }
}

export default function MercadoPagoPaymentBrick({
  publicKey,
  orderNumber,
  amount,
  email,
  customer = {},
  onApproved,
  onPending,
}) {
  const [sdkReady, setSdkReady] = useState(false);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!publicKey) {
      setError('Mercado Pago no está configurado para pagos con tarjeta.');
      return;
    }
    try {
      if (initializedKey !== publicKey) {
        initMercadoPago(publicKey, { locale: 'es-AR' });
        initializedKey = publicKey;
      }
      setSdkReady(true);
    } catch (initError) {
      setError('No pudimos iniciar el formulario de pago seguro.');
    }
  }, [publicKey]);

  const initialization = useMemo(() => {
    const dni = String(customer.dni || '').replace(/\D/g, '');
    return {
      amount: Number(amount) || 0,
      payer: {
        email: email || '',
        ...(customer.firstName ? { firstName: customer.firstName } : {}),
        ...(customer.lastName ? { lastName: customer.lastName } : {}),
        ...(dni ? { identification: { type: 'DNI', number: dni } } : {}),
      },
    };
  }, [amount, customer.dni, customer.firstName, customer.lastName, email]);

  const customization = useMemo(
    () => ({
      paymentMethods: {
        creditCard: 'all',
        debitCard: 'all',
        prepaidCard: 'all',
      },
      visual: {
        hideFormTitle: true,
        style: {
          theme: 'default',
          customVariables: {
            formBackgroundColor: '#ffffff',
            inputBackgroundColor: '#ffffff',
            textPrimaryColor: '#17212b',
            textSecondaryColor: '#4b5563',
            baseColor: '#fcaf31',
            buttonTextColor: '#17212b',
            borderRadiusLarge: '16px',
            borderRadiusMedium: '12px',
            borderRadiusSmall: '10px',
            borderRadiusFull: '999px',
          },
        },
      },
    }),
    []
  );

  const handleSubmit = async ({ formData }) => {
    setError('');
    try {
      const result = await apiFetch(
        `/api/storefront/orders/${encodeURIComponent(orderNumber)}/payment`,
        {
          method: 'POST',
          body: {
            email: email || '',
            payment: formData,
          },
        }
      );

      if (result?.status === 'approved') {
        onApproved?.(result.order || result);
        return result;
      }
      if (result?.status === 'pending') {
        onPending?.(result.order || result);
        return result;
      }

      const message = rejectionMessage(result?.statusDetail);
      setError(message);
      throw new Error(message);
    } catch (submitError) {
      const message =
        submitError?.message && !/^HTTP \d+$/i.test(submitError.message)
          ? submitError.message
          : 'No pudimos procesar el pago. Intentá nuevamente.';
      setError(message);
      throw submitError;
    }
  };

  if (!sdkReady) {
    return (
      <div className="flex min-h-40 items-center justify-center gap-2.5 rounded-base border border-dashed border-border bg-surface p-6 text-sm font-semibold text-muted">
        <Spinner className="h-4 w-4" />
        {error || 'Cargando formulario de pago seguro…'}
      </div>
    );
  }

  return (
    <div>
      {!ready ? (
        <p className="mb-3 flex items-center gap-2 text-xs font-semibold text-muted" role="status">
          <Spinner className="h-3.5 w-3.5" />
          Cargando formulario de pago seguro…
        </p>
      ) : null}
      <Payment
        id={BRICK_ID}
        locale="es-AR"
        initialization={initialization}
        customization={customization}
        onSubmit={handleSubmit}
        onReady={() => setReady(true)}
        onError={(brickError) => {
          console.error('[mercadopago] error del Payment Brick:', brickError);
          setError(
            'No pudimos cargar el formulario de pago. Revisá tu conexión e intentá nuevamente.'
          );
        }}
      />
      {error ? (
        <div
          role="alert"
          className="mt-4 rounded-base border border-error/30 bg-error/5 px-4 py-3 text-sm font-semibold text-error"
        >
          {error}
        </div>
      ) : null}
    </div>
  );
}
