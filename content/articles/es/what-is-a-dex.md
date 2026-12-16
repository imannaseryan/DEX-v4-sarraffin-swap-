---
title: ¿Qué es un DEX? Exchanges descentralizados en lenguaje claro
description: Un DEX te permite intercambiar criptomonedas desde tu propia billetera mediante contratos inteligentes y pools de liquidez, no una cuenta de empresa. Cómo funcionan AMM, comisiones y deslizamiento.
slug: es/learn/what-is-a-dex
type: article
lang: es
category: Educación cripto
date: 2026-12-16
og_image: /assets/og/what-is-a-dex.jpg

---
Un exchange descentralizado (DEX) es un conjunto de contratos inteligentes que te permite intercambiar un token por otro directamente desde tu billetera. Sin registro, sin depósito y sin una empresa que retenga tus monedas entre operaciones. Firmas una transacción, el contrato ejecuta el swap y el resultado aterriza en tu billetera — todo dentro de un bloque de blockchain.

## DEX contra exchange centralizado

Un exchange centralizado (CEX) es una empresa que opera una base de datos interna. Depositas monedas en sus billeteras y operas asientos en su base de datos; la empresa puede congelar retiros, ser hackeada o quebrar con tus activos dentro. Un DEX elimina al intermediario de la custodia: el contrato ejecuta el swap pero nunca posee tus fondos más allá de la transacción misma.

El compromiso es la responsabilidad. En un DEX no hay restablecimiento de contraseña, ni reembolso por transferencia errónea, ni soporte que revierta una operación. Tú verificas la dirección del contrato, tú eliges los ajustes de deslizamiento, tú guardas las claves. Sarraff existe en parte para hacer esa responsabilidad aprendible: empieza con [Seguridad de la billetera](/es/learn/wallet-safety-seed-phrases/), luego opera.

## Cómo ponen precio los pools de liquidez

La mayoría de los DEX usan un creador de mercado automatizado (AMM) en lugar de un libro de órdenes. Cada par de trading corresponde a un **pool de liquidez** — un contrato con reservas de dos tokens. Una fórmula pone precio a tu operación desde la proporción del pool: compra un token y su reserva cae, la otra sube y el precio se mueve contra ti a medida que la operación crece. Uniswap v2 (2020) popularizó la fórmula clásica de producto constante; los diseños más nuevos concentran la liquidez alrededor del precio actual, pero el principio es el mismo.

Dos hechos prácticos se siguen de este mecanismo:

- **El tamaño de la operación frente al pool decide tu precio.** Una operación de $100 en un pool de $10 millones se ejecuta cerca de la cotización; una de $50,000 en un pool de $80,000 no.
- **El precio en pantalla es una estimación.** Entre la cotización y la ejecución, otras operaciones mueven el pool. La diferencia se llama deslizamiento.

## Comisiones: tres capas separadas

1. **Comisión del pool** — un porcentaje del swap pagado a los proveedores de liquidez que financian el pool. Es el precio de la liquidez instantánea.
2. **Comisión de red (gas)** — se paga a los validadores de la blockchain, no al DEX. El gas varía con la congestión de la red y se cobra aunque la transacción falle.
3. **Deslizamiento** — no es una comisión sino un resultado de ejecución: recibes un poco menos que la cotización cuando el pool se mueve. La tolerancia al deslizamiento limita la peor ejecución que aceptas.

Entender las tres capas evita la decepción más común del principiante: «el precio decía una cosa y recibí menos». Normalmente son impacto en el precio y deslizamiento, no una comisión oculta.

## Anatomía de un swap

1. Conecta tu billetera. Conectar solo comparte la dirección pública; no puede mover fondos.
2. Elige el par y el monto; la interfaz cotiza el resultado esperado.
3. En tu primera operación con un token, firma una aprobación de gasto. Concede montos exactos cuando puedas — las aprobaciones ilimitadas son el riesgo que cubre la [guía de aprobaciones de tokens](/learn/token-approvals-silent-drain/).
4. Confirma el swap y verifica el resultado en un explorador: entró la entrada, llegó la salida, un solo hash de transacción.

La [página de intercambio de Sarraff](/es/swap/) recorre la misma secuencia y marca dónde se integra el widget en vivo.

## Riesgos específicos de DEX

- **Tokens falsos.** Cualquiera puede crear un token con el nombre y logo del real. La dirección del contrato es la única identidad; verifícala en una fuente oficial.
- **Liquidez fina.** Un token puede negociarse pero no tener salida: un pool pequeño convierte la venta en un colapso. Revisa la liquidez antes de comprar, no después.
- **Honeypots y contratos maliciosos.** Algunos tokens permiten comprar pero bloquean vender. Ejecuta [La comprobación de tokens en 60 segundos](/es/learn/60-second-token-check/) antes de cada primera compra.
- **Interfaces de phishing.** Las copias de sitios DEX piden aprobaciones que vacían billeteras. Los marcadores y enlaces oficiales son las únicas puertas seguras.

## Fuentes y lectura adicional

La mecánica de AMM y pools sigue la documentación de Uniswap v2 (2020) y las especificaciones públicas de DEX; los detalles de aprobación siguen el estándar ERC-20 (consultado el 2026-12-16). Después: [Detectar estafas y rug pulls](/es/learn/spotting-scams-rug-pulls/) y la guía paso a paso de la primera operación, y comprueba cualquier término en el [glosario](/es/glossary/).

**Términos clave:** [AMM](/es/glossary/#term-amm-(automated-market-maker)) · [Pool de liquidez](/es/glossary/#term-liquidity-pool).
