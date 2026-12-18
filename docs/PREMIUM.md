# Frasuna: monetización híbrida — estado y activación

## Estado actual

Premium está preparado en **modo prueba**, pero **no cobra dinero real**:

- Página pública: `/premium/`.
- Planes previstos: 4,99 €/mes y 39,99 €/año.
- El Worker comprueba primero el host para redirigir al dominio canónico y,
  ya en el dominio canónico, atiende `/api`, `/api/*` y `/ads.txt`; el resto se
  delega en los assets estáticos.
- El checkout permanece apagado salvo que
  `PREMIUM_CHECKOUT_ENABLED=true`, exista un precio `price_...` y la clave
  sea de prueba (`sk_test_...`). Una clave `sk_live_...` se rechaza en esta
  fase aunque el flag esté activo.
- Sin secretos, la página muestra «Próximamente» y la API responde que
  Premium no está configurado.
- No hay cuentas de usuario todavía. Por tanto, el webhook verifica la firma
  de Stripe y acusa recibo, pero **no concede acceso a nadie**.

## AdSense en la versión gratuita

Modelo: curso base gratuito con publicidad limitada; Premium sin anuncios.
Hoy AdSense está **apagado**: sin configuración válida no se renderiza ningún
hueco, no se carga script de Google y `/ads.txt` responde 404.

Ubicaciones preparadas (máximo una por página):

- Portada, después de idiomas/beneficios y antes de Canta Alemán.
- Lección, después de terminar la práctica y antes de enlaces relacionados;
  nunca entre la teoría y los ejercicios ni durante un examen.

El script se carga de forma diferida cuando el bloque se acerca al viewport y
el contenedor reserva altura para limitar CLS. Mientras AdSense esté apagado,
la CSP no permite dominios publicitarios; al activarlo hay que añadir solo los
dominios concretos de Google Ads/consentimiento y probarla en el despliegue
real porque Google puede cambiar dominios.

### Activación exacta de AdSense

1. Crear/verificar la cuenta AdSense a nombre de quien cobrará y añadir el
   dominio definitivo (preferible dominio propio, no `workers.dev`).
2. Esperar aprobación del sitio. No inventar publisher ID ni `ads.txt`.
3. En AdSense > Privacidad y mensajes, publicar el mensaje para EEE/Reino
   Unido/Suiza (CMP certificado por Google) y revisar textos/idiomas.
4. Crear dos unidades display responsive: portada y lección.
5. Configurar en Cloudflare **build variables** y redeplegar:

```text
PUBLIC_ADSENSE_CLIENT_ID=ca-pub-...
PUBLIC_ADSENSE_SLOT_HOME=...
PUBLIC_ADSENSE_SLOT_LESSON=...
PUBLIC_ADSENSE_CMP_READY=true
```

6. Configurar también `PUBLIC_ADSENSE_CLIENT_ID` como variable del Worker para
   que `/ads.txt` publique la línea real. Verificar `/ads.txt`, la meta
   `google-adsense-account`, consentimiento, rechazo, CLS y que solo aparece un
   anuncio por página.
7. Antes de vender Premium, conectar el entitlement de la cuenta en servidor
   para suprimir AdSlot a suscriptores; un flag solo en navegador no basta.

Páginas legales preparadas: `/privacidad/`, `/cookies/`, `/terminos/` y
`/acerca/`. Antes de activar ingresos, completar responsable/contacto legal y
revisión fiscal/privacidad en España.

## Variables y secretos

Nunca escribas claves en el repositorio ni en el chat. En local, copia
`.dev.vars.example` como `.dev.vars` (ya está en `.gitignore`) y usa solo
claves de prueba `sk_test_...`.

En Cloudflare se configuran como secretos/variables del Worker:

```text
PREMIUM_CHECKOUT_ENABLED=false
STRIPE_SECRET_KEY=
STRIPE_PRICE_ID=
STRIPE_PRICE_ID_ANNUAL=
STRIPE_WEBHOOK_SECRET=
```

`STRIPE_PRICE_ID` es el precio mensual y `STRIPE_PRICE_ID_ANNUAL` el anual.
El Worker también acepta los alias `STRIPE_SECRET` y `STRIPE_PRICE` (los
nombres usados al guardarlos guiado por voz) para no obligar a recrearlos.
El webhook de Stripe debe apuntar a:

```text
https://TU-DOMINIO/api/stripe/webhook
```

Eventos mínimos a escuchar cuando exista backend de cuentas:

- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.paid`
- `invoice.payment_failed`

## Antes de activar cobros reales

No basta con poner claves `sk_live_...`. Antes hay que completar, en orden:

1. **Cuentas de usuario.** Añadir autenticación segura y enlazar cada usuario
   con su `stripe_customer_id`. Al crear Checkout hay que enviar
   `customer` o `customer_reference_id` con el ID interno del usuario.
2. **Base de datos.** Cloudflare D1 es la opción natural. Tablas mínimas:
   `users`, `subscriptions` y `stripe_events` (esta última con `event_id`
   único para procesar webhooks de forma idempotente).
3. **Estado Premium en servidor.** El acceso se decide por la suscripción
   guardada en D1, nunca por volver a `/premium/?checkout=success` ni por
   datos guardados solo en el navegador.
4. **Portal de cliente de Stripe** para cancelar, cambiar tarjeta y ver
   facturas sin construir esas pantallas a mano.
5. **Cuenta de Stripe verificada** a nombre de quien vaya a cobrar, con
   identidad, cuenta bancaria e información fiscal completas.
6. **Revisión fiscal y legal en España:** alta/actividad, IVA de servicios
   digitales, facturas, condiciones de contratación, desistimiento,
   privacidad y tratamiento de datos de pago por Stripe.
7. **Pruebas completas en modo test:** pago correcto, cancelación, pago
   fallido, renovación, webhook duplicado y firma inválida.
8. Solo entonces: crear precios live, guardar secretos live en Cloudflare,
   poner `PREMIUM_CHECKOUT_ENABLED=true` y verificar una compra real pequeña
   con reembolso.

## Canta Alemán by Frasuna

La portada menciona **Canta Alemán by Frasuna**, pero no envía a los
alumnos al repositorio de GitHub mientras su URL pública de Cloudflare no esté
verificada. Cuando el despliegue responda correctamente, enlazar la URL
pública definitiva desde `src/pages/index.astro`.

## Mejoras futuras priorizadas

1. Dominio propio y Search Console/Bing con sitemap enviado.
2. Cuentas + D1 + portal de cliente antes de cobrar.
3. Analítica respetuosa con la privacidad para medir conversión a Premium.
4. Más plantillas de refuerzo para que el tutor cubra más habilidades.
5. Página Premium traducida cuando exista interfaz completa en otro idioma.
