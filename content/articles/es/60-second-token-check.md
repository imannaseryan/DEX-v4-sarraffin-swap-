---
title: La comprobación de tokens en 60 segundos — evalúa cualquier token en un minuto
description: Una rutina cronometrada de cinco pasos para verificar un token cripto antes de comprar: contrato oficial, profundidad de liquidez, concentración de holders, vendibilidad y tokenómica publicada.
slug: es/learn/60-second-token-check
type: article
lang: es
category: Inteligencia de mercado
date: 2026-12-16
og_image: /assets/og/60-second-token-check.jpg

---
Un minuto de verificación evita la mayoría de los desastres con tokens. Esta rutina comprueba las cinco cosas que deciden si un token merece tu dinero en absoluto — autenticidad del contrato, liquidez, concentración de holders, vendibilidad y tokenómica publicada — en el orden que falla más rápido. Ejecútala en cada token nuevo, cada vez, incluidos los que ya te gustan. Especialmente esos.

## Segundos 0–10: el contrato, desde la fuente oficial

Abre el sitio oficial del proyecto — escrito por ti o desde tus marcadores, no enlazado desde un comentario — y copia la dirección del contrato desde allí. Pégala en un explorador de blockchain (BscScan para BNB Chain, Etherscan para Ethereum) y confirma que la página del token coincide: nombre, símbolo y oferta total como se publicó. Compara la dirección completa, no solo los primeros y últimos caracteres; los estafadores fabrican parecidos con finales coincidentes.

Para KRNT la fuente oficial es [krnt.in](https://www.krnt.in) y su whitepaper; el contrato BEP-20 es `0xA0dcd9f952842E2e2e5E5441CC50007d169AcE5B`. Si una dirección llegó por mensaje directo, anuncio o respuesta en comentarios, por definición falló este paso. Detén el reloj; la comprobación terminó.

## Segundos 10–25: liquidez — ¿puedes salir?

Encuentra el par de trading principal del token en una página de analíticas DEX o en la página del token en el explorador. Lee tres números: liquidez total del pool, volumen de 24 horas y si la liquidez está bloqueada o quemada (muchas páginas de analíticas marcan el estado de bloqueo; el contrato de bloqueo es verificable en el explorador). Reglas prácticas que protegen al principiante: liquidez muy por debajo del tamaño de tu operación prevista significa que tu propia compra mueve el precio y tu salida puede no existir; volumen que es una fracción pequeña de la capitalización significa que el precio cotizado es mayormente teórico; liquidez sin bloquear controlada por una billetera significa que la salida existe por misericordia de esa billetera.

## Segundos 25–40: holders — ¿quién puede vender sobre ti?

Abre la pestaña de holders. Mira la parte combinada de las 10 mayores billeteras y si los grandes holders son contratos identificables (pool, puente, bloqueo) o billeteras comunes. Una distribución sana muestra el pool y muchos holders ordinarios; una peligrosa muestra unas pocas billeteras con la mayor parte de la oferta, libres de vender dentro de tu compra. Observa también la tendencia del número de holders si se muestra: crecimiento por un pico de marketing que se revierte de inmediato es distribución, no adopción.

## Segundos 40–50: vendibilidad — la prueba honeypot

Busca transacciones de venta recientes de billeteras ordinarias. Un token con compras pero sin ventas es un honeypot hasta que se demuestre lo contrario. Revisa el contrato en busca de privilegios importantes del propietario: una función mint que puede inflar la oferta, una función de lista negra o pausa, impuestos ajustables. La pestaña de lectura de contrato del explorador los muestra; los escáneres automáticos de tokens los resumen, pero trata la puntuación del escáner como pista, no veredicto — lee tú mismo las funciones marcadas. Si el contrato no está verificado (código fuente no publicado), eso solo es una señal de alto para un principiante.

## Segundos 50–60: afirmaciones — ¿publicado o prometido?

Por último, el rastro en papel. ¿La tokenómica está publicada — oferta total, asignaciones, condiciones de bloqueo y vesting — en el sitio oficial o el whitepaper, donde el proyecto puede ser responsabilizado después? ¿O solo existe en un chat y publicaciones de influencers? Aplica el mismo estándar a auditorías (una real nombra la firma, el alcance y la fecha y enlaza el informe), asociaciones (confirmadas por ambas partes) y listados (anunciados por el exchange). No publicado significa no verificado, y no verificado significa que tu dinero espera.

## Puntuar el minuto

Pasa las cinco y el token es *elegible* para investigación más profunda — no aprobado, no seguro, elegible. Falla cualquiera y la respuesta es no por ahora; información nueva puede reabrir el caso, la urgencia no. Anota el resultado con la fecha y la dirección del contrato. Sesenta segundos, cinco comprobaciones, una línea escrita: ese hábito, repetido, vale más que cualquier grupo de señales.

## Fuentes y lectura adicional

El flujo de trabajo en el explorador sigue la documentación de páginas de tokens de BscScan y Etherscan; los hechos del contrato KRNT provienen de la base de conocimiento de KARNET verificada contra el whitepaper 2.0 (consultado el 2026-12-16). Combina esta rutina con [Detectar estafas y rug pulls](/es/learn/spotting-scams-rug-pulls/) para el lado de ingeniería social, [Aprobaciones de tokens](/learn/token-approvals-silent-drain/) para la higiene tras la compra y la guía de la primera operación para la secuencia completa de ejecución.

**Términos clave:** [Dirección de contrato](/es/glossary/#term-contract-address) · [Rug Pull](/es/glossary/#term-rug-pull). **Sigue leyendo:** [Desbloqueos de tokens — cómo leer un calendario de desbloqueos antes de comprar](/es/learn/token-unlocks-calendar-guide/).
