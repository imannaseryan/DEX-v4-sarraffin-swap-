---
title: Cómo funcionan los swaps en TON — jettons, pools e impacto en el precio
description: Los tokens de TON son jettons con un contrato maestro y contratos de billetera separados. Cómo funcionan los swaps de jettons en AMM como STON.fi, cómo el impacto en el precio castiga los pools finos y cómo verificar un maestro de jetton — con el jetton KRNT como ejemplo.
slug: es/learn/ton-swaps-jettons-pools
type: article
lang: es
category: FinTech e innovación
date: 2026-12-16
og_image: /assets/og/ton-swaps-jettons-pools.jpg

---
Intercambiar en TON se siente como en cualquier lugar — conectar, cotizar, confirmar — pero la maquinaria difiere en un punto clave para la seguridad: un token de TON no es un contrato. Es un **maestro de jetton** más un **contrato de billetera de jetton separado por holder**. Entender esa división te permite verificar el token real, leer un pool con honestidad y ver por qué un pool de $1 no puede absorber una operación de $50.

## Maestro de jetton contra billetera de jetton

El estándar TEP-74 divide un token en dos contratos:

- El **maestro de jetton** es la identidad del token: guarda la oferta total, los metadatos (nombre, símbolo, decimales, imagen) y las reglas de acuñación. Hay exactamente un maestro por token, y su dirección es la única identidad confiable — nombres y logos se copian en minutos.
- Una **billetera de jetton** es un contrato pequeño con el saldo de un dueño de ese token. Tu billetera de TON no «contiene» jettons; controla contratos de billetera de jetton que sí. Enviar un jetton es un mensaje entre billeteras de jetton; el maestro solo participa en acuñar y quemar.

Dos consecuencias prácticas: **verifica el maestro, no el nombre** — un token falso puede reutilizar nombre y logo reales, pero no la dirección del maestro real. Y tu primera interacción con un jetton despliega tu billetera de jetton, por eso las primeras transferencias a veces llevan una pequeña comisión extra: es despliegue, no estafa, mientras el maestro sea el verificado.

## Ejecución de un swap

Los DEX de TON como STON.fi ejecutan el modelo de creador de mercado automatizado (AMM) explicado en [¿Qué es un DEX?](/es/learn/what-is-a-dex/): los pools guardan reservas de dos activos — normalmente TON (también cotizado como GRAM) y un jetton — y una fórmula pone precio a tu operación desde la proporción del pool. Un swap es una cadena de mensajes: tu billetera instruye a tu billetera de jetton (o envía TON), el contrato del pool aplica la fórmula y su comisión, y la salida aterriza en tu billetera de jetton del otro activo. Si un tramo falla, la cadena rebota y los fondos vuelven — el diseño asíncrono de TON hace visible la ejecución parcial en la traza, inspeccionable en Tonviewer.

## Impacto en el precio: el número que ocultan los pools finos

El precio AMM significa que tu propia operación mueve el precio. El **impacto en el precio** es cuánto peor es tu ejecución promedio que la cotización del pool, y crece con el tamaño de tu operación frente al pool. En un pool profundo, $100 mueve el precio una fracción de porcentaje. En un pool con ~$1 de liquidez, una operación de $10 no es una operación — es una donación a la fórmula: el pool no guarda suficiente del otro lado para pagarte cerca de la cotización.

Aquí importa el ejemplo. KRNT existe en TON como jetton, acuñado en noviembre de 2026 para Telegram, con maestro `EQCxjVmStoNp6wNIjMFkUDcR29ujLkRvRrTKmsI-f5G8r_M-` ([explorador](https://tonviewer.com/EQCxjVmStoNp6wNIjMFkUDcR29ujLkRvRrTKmsI-f5G8r_M-)). Su pool STON.fi contra GRAM está vivo pero mínimo: unos 39.99 KRNT y 1.00 GRAM, cerca de $1 de liquidez y cero operaciones al 2026-12-16 ([pool](https://tonviewer.com/EQDjr9Mw58WBe8-aiSvNzvpgLWvUt92xW2gF_512YQZS-6JI), [DexScreener](https://dexscreener.com/ton/eqdjr9mw58wbe8-aisvnzvpglwvut92xw2gf_512yqzs-6ji)). Es un marcador de presencia y referencia de precio, no un mercado: cotizar un «precio» desde él es aritméticamente posible y económicamente sin sentido, y cualquier swap significativo sufriría un impacto extremo. El KRNT canónico sigue siendo el BEP-20 en BNB Chain; la ficha completa está en la [página del token de KARNET](https://www.krnt.in/token/) y la lógica TON en [KRNT on TON](https://www.krnt.in/insights/krnt-on-ton/).

## Riesgo DEX real: el exploit de STON.fi

En diciembre de 2026 STON.fi reveló un exploit que vació siete pools pequeños de unos 20,000 GRAM; se reabrieron el 15–16 de diciembre con reemplazos financiados por la tesorería, y el pool de KRNT no fue vaciado. La lección: los contratos de pool son tan seguros como su código y claves, los pools pequeños son objetivos más blandos, y «el DEX lo repondrá» es una esperanza, no una garantía — los reemplazos fueron una decisión de tesorería, no una ley de la naturaleza. Antes de operar tamaño en cualquier DEX, lee su historial de exploits, revisa si los pools están bloqueados o son actualizables y dimensiona posiciones para que un fallo de pool sea sobrevivible. Nuestra [guía de estafas y rug pulls](/es/learn/spotting-scams-rug-pulls/) cubre el lado de estafa de salida de esta familia de riesgo.

## Verifica un jetton antes de intercambiar

1. **Dirección del maestro desde una fuente oficial.** Cópiala del sitio del proyecto — para KRNT, [krnt.in](https://www.krnt.in) — nunca de un comentario, anuncio o mensaje directo.
2. **Coincidencia de metadatos.** En Tonviewer, confirma que nombre, símbolo y decimales coinciden con el listado oficial y que la dirección coincide carácter por carácter.
3. **Profundidad del pool.** ¿Cuánto de cada lado hay en el pool y cuál es el volumen de 24 horas? Si tu operación es una fracción grande del pool, el impacto en el precio se la comerá — aléjate u opera solo pruebas de polvo.
4. **Operaciones recientes de otros.** Un pool con cero operaciones no tiene precio de mercado, solo una salida de fórmula: trata sus cotizaciones como marcadores.
5. **Prueba pequeño, verifica la traza.** Intercambia un monto trivial y confirma en Tonviewer que el jetton de salida llegó a tu billetera de jetton antes de operar algo significativo.

## Encaje

TON es el hogar de la cripto nativa de Telegram y del lado Telegram de KARNET — por eso KRNT tiene un jetton. La [página de intercambio de Sarraff](/es/swap/) cubre la secuencia DEX general; esta guía es la capa TON. Educación, no asesoramiento financiero: nada aquí recomienda comprar KRNT ni ningún jetton, y el pool mínimo anterior es razón de cautela, no de emoción.

## Fuentes y lectura adicional

La mecánica sigue TEP-74; las cifras del pool y el exploit se comprobaron el 2026-12-16 en Tonviewer, DexScreener y STON.fi. Continúa con [¿Qué es un DEX?](/es/learn/what-is-a-dex/) y [La comprobación de tokens en 60 segundos](/es/learn/60-second-token-check/).

**Términos clave:** [Jetton](/es/glossary/#term-jetton) · [Pool de liquidez](/es/glossary/#term-liquidity-pool).
