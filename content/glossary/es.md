---
title: Glosario cripto — definiciones precisas en lenguaje claro
description: Más de 30 definiciones cortas y precisas de términos cripto clave: frase semilla, DEX, pool de liquidez, deslizamiento, rug pull, stablecoin, capitalización de mercado y más.
slug: es/glossary
type: glossary
lang: es
date: 2026-12-16
---
Definiciones cortas, escritas con precisión. Cada término lleva a la guía de Sarraff que lo profundiza donde existe.

## Dirección (Address)

Cadena pública que identifica una billetera o contrato en una blockchain. Compartir una dirección es seguro: otros pueden enviarle activos y ver su saldo público. Nunca autoriza gastos.

## AMM (creador de mercado automatizado)

Fórmula de precios de contrato inteligente usada por los DEX. En lugar de un libro de órdenes, un AMM pone precio a las operaciones desde la proporción de tokens en un pool de liquidez, así que el precio se mueve mecánicamente al cambiar las reservas. Consulta [¿Qué es un DEX?](/es/learn/what-is-a-dex/).

## Aprobación (Approval / Allowance)

Permiso que das a un contrato inteligente para gastar un token especificado de tu billetera. Las aprobaciones siguen vigentes hasta que se revocan, por lo que las aprobaciones ilimitadas viejas son peligrosas. Consulta [Aprobaciones de tokens](/learn/token-approvals-silent-drain/).

## Explorador de blockchain (Block Explorer)

Sitio público para inspeccionar datos de blockchain: transacciones, direcciones, contratos y holders de tokens. Ejemplos: BscScan (BNB Chain) y Etherscan (Ethereum). Un explorador nunca necesita tu frase semilla.

## Blockchain

Registro replicado en muchas computadoras (nodos) al que solo se añaden registros. Las transacciones se agrupan en bloques, cada bloque referencia al anterior, así que editar el historial en silencio rompería todos los bloques posteriores.

## Billetera fría (Cold Wallet)

Billetera cuyas claves permanecen fuera de línea, normalmente un dispositivo físico. Se usa para ahorros y tenencias a largo plazo porque el malware en un dispositivo conectado no puede alcanzar las claves.

## Consenso (Consensus)

Las reglas con las que los nodos de una blockchain acuerdan el siguiente bloque sin una autoridad central. Prueba de trabajo (minería) y prueba de participación (validadores con stake) son las dos familias principales.

## Dirección de contrato (Contract Address)

Dirección única de un token o contrato inteligente en una red. Es la única identidad confiable de un token — nombres y logos se copian en minutos. Verifícala siempre en fuentes oficiales.

## Custodia (Custody)

Quién controla las claves de los activos. Autocustodia significa que tú tienes las claves; los servicios de custodia las guardan por ti. «Sin tus claves, no son tus monedas» resume el compromiso.

## DEX (exchange descentralizado)

Mercado construido como contratos inteligentes. Los usuarios intercambian desde sus propias billeteras contra pools de liquidez; ninguna empresa toma los activos en custodia. Consulta [¿Qué es un DEX?](/es/learn/what-is-a-dex/).

## Gas (Gas Fee)

Comisión de red pagada a los validadores o mineros de la blockchain por procesar una transacción. El gas paga cómputo, varía con la congestión y normalmente se cobra aunque la transacción falle.

## Billetera física (Hardware Wallet)

Dispositivo físico que guarda las claves fuera de línea y firma transacciones internamente, para que la frase semilla nunca toque una computadora conectada. La herramienta estándar de almacenamiento en frío.

## Honeypot

Token fraudulento diseñado para que las víctimas puedan comprar pero no vender, por ejemplo mediante una restricción de transferencia oculta. Comprobar la vendibilidad y las funciones del contrato es parte de [La comprobación de tokens en 60 segundos](/es/learn/60-second-token-check/).

## Billetera caliente (Hot Wallet)

Billetera en un dispositivo conectado a internet (app de teléfono o extensión de navegador). Conveniente para montos diarios, expuesta a malware y phishing. Trátala como efectivo en el bolsillo, no como una caja fuerte.

## Jetton

El estándar de tokens de TON (TEP-74). A diferencia de los tokens de un solo contrato, un jetton consiste en un maestro de jetton más contratos de billetera de jetton separados por holder. Consulta [Cómo funcionan los swaps en TON](/es/learn/ton-swaps-jettons-pools/).

## Maestro de jetton (Jetton Master)

El contrato de identidad de un jetton: guarda la oferta total, los metadatos y las reglas de acuñación. Existe exactamente uno por token, y su dirección es la única identidad confiable — nombres y logos se copian, una dirección de maestro no.

## Billetera de jetton (Jetton Wallet)

El contrato pequeño que guarda el saldo de un dueño de un jetton. Tu billetera de TON controla contratos de billetera de jetton; enviar un jetton es un mensaje entre las billeteras de jetton del remitente y el destinatario.

## Liquidez (Liquidity)

Qué tan fácil se negocia un activo sin mover mucho su precio. Liquidez profunda significa que órdenes grandes se ejecutan cerca de la cotización; liquidez fina significa que operaciones pequeñas mueven el precio y la salida puede desaparecer.

## Pool de liquidez (Liquidity Pool)

Contrato inteligente con reservas de dos tokens contra las que operan los usuarios. Los proveedores de liquidez depositan ambos lados y ganan una parte de las comisiones de trading, asumiendo riesgos como la pérdida impermanente.

## Capitalización de mercado (Market Cap)

Precio de un token multiplicado por su oferta en circulación. La capitalización, no el precio por unidad, mide el valor total de mercado de un token. Un token «barato» con oferta enorme puede ser mucho más caro en conjunto que uno «caro».

## Minero / Minería (Miner / Mining)

En sistemas de prueba de trabajo, los mineros compiten por producir el siguiente bloque con trabajo computacional y ganan recompensas y comisiones. La minería asegura redes como Bitcoin.

## Nodo (Node)

Computadora que ejecuta software de blockchain, guarda el registro y verifica transacciones y bloques. Miles de nodos independientes hacen una blockchain difícil de censurar o reescribir.

## Sin custodia (Non-Custodial)

Diseño de producto en el que el proveedor nunca guarda las claves ni los activos del usuario. Los DEX y las billeteras de autocustodia son sin custodia; cada movimiento de fondos lo firma el usuario.

## Phishing

Estafa que suplanta una marca confiable, un agente de soporte o un sitio web para extraer una frase semilla, una firma de transacción maliciosa o un envío de fondos. La urgencia y el secreto son sus herramientas favoritas.

## Impacto en el precio (Price Impact)

Cuánto peor es tu ejecución promedio que el precio cotizado de un pool porque tu propia operación mueve la proporción del pool. El impacto en el precio crece con el tamaño de la operación frente al pool; en pools finos puede consumir la mayor parte de una operación. Consulta [Cómo funcionan los swaps en TON](/es/learn/ton-swaps-jettons-pools/).

## Clave privada (Private Key)

Número secreto que autoriza gastos desde una dirección. Quien tiene la clave privada controla los activos. Nunca debe compartirse, introducirse en sitios web ni guardarse en fotos o notas en la nube.

## Rug Pull

Estafa de salida: los promotores atraen compradores a un token y luego retiran la liquidez o venden sus tenencias, colapsando el precio. Señales: equipos anónimos, liquidez sin bloquear y oferta concentrada. Consulta [Detectar estafas y rug pulls](/es/learn/spotting-scams-rug-pulls/).

## Frase semilla (Seed Phrase)

Secuencia de 12 o 24 palabras (estándar BIP39, 2013) que codifica la clave maestra de una billetera. Restaura control total en cualquier billetera compatible, lo que la convierte en la copia de seguridad definitiva y el objetivo principal a la vez. Consulta [Seguridad de la billetera y frases semilla](/es/learn/wallet-safety-seed-phrases/).

## Deslizamiento (Slippage)

Diferencia entre el precio cotizado de una operación y su precio de ejecución. En un DEX proviene de la mecánica del pool y de operaciones intermedias. La tolerancia al deslizamiento es la mayor diferencia que aceptas.

## Contrato inteligente (Smart Contract)

Programa desplegado en una blockchain que se ejecuta determinísticamente al ser llamado. DEX, mercados de préstamos y estándares de tokens son contratos inteligentes; su código impone las reglas, no la promesa de una empresa.

## Stablecoin

Token diseñado para mantener una paridad, normalmente con el dólar estadounidense. Los diseños de reserva fiduciaria, colateral cripto y algorítmico conllevan riesgos distintos; la paridad es un mecanismo, no una garantía. Consulta [¿Qué es una stablecoin?](/learn/what-is-a-stablecoin/).

## Staking

Bloquear tokens para asegurar una red de prueba de participación o un protocolo, normalmente por recompensas. Las recompensas compensan riesgo e iliquidez, nunca son un rendimiento garantizado.

## Tokenómica (Tokenomics)

Diseño de oferta de un token: oferta total y en circulación, calendario de emisión, asignaciones, bloqueos y utilidad. Una evaluación seria lee la tokenómica antes que los gráficos de precio. Tokenómica no publicada es una señal de alarma, no un misterio para adivinar.

## Validador (Validator)

Participante de prueba de participación que propone y atestigua bloques y pone un stake que puede ser recortado (slashing) por mala conducta. Los validadores reemplazan a los mineros como proveedores de seguridad de la red.

## Volatilidad (Volatility)

Qué tan bruscamente y con qué frecuencia se mueve un precio. Volatilidad alta significa que oscilaciones de dos dígitos son normales; el tamaño de la posición debe asumirlas, no sorprenderse con ellas.

## Billetera (Wallet)

Software o hardware que guarda claves y firma transacciones. Una billetera no contiene monedas — las monedas viven en la red; la billetera prueba la propiedad y autoriza el movimiento. Consulta [Seguridad de la billetera y frases semilla](/es/learn/wallet-safety-seed-phrases/).
