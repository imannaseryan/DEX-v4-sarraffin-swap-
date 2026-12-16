---
title: Aprobaciones de tokens — el vaciado silencioso de tu billetera
description: Una aprobación de token permite a un contrato gastar tus tokens más tarde, sin volver a preguntar. Cómo se abusan y la rutina de revocación que te protege.
slug: es/learn/token-approvals-silent-drain
type: article
lang: es
category: Educación cripto
date: 2026-12-16
og_image: /assets/og/token-approvals-silent-drain.jpg

---
La transacción más peligrosa en cripto no mueve ningún dinero. Una **aprobación de token** concede a un contrato inteligente permiso para gastar un token de tu billetera: ahora o en cualquier momento futuro, sin volver a preguntar. Las aprobaciones son una parte normal y necesaria de usar un DEX. También son el mecanismo detrás de gran parte de los vaciados silenciosos de billeteras, porque un permiso concedido en un clic descuidado sigue funcionando mucho después de que lo olvidas.

## Cómo funcionan las aprobaciones

Los tokens estilo ERC-20 (y sus equivalentes en otras cadenas) separan *tener* de *permitir gastar*. Cuando operas en un DEX, el contrato enrutador necesita tomar tu token de entrada, así que tu billetera firma primero una transacción `approve` que nombra al contrato gastador y una cantidad. Muchas interfaces ponen esa cantidad por defecto en **ilimitada** —efectivamente infinita— para ahorrarte futuras comisiones de aprobación.

Desde ese momento, el gastador puede transferir hasta la cantidad aprobada cuando su código lo decida. Para un enrutador legítimo, eso significa ejecutar tus swaps. Para un contrato malicioso o comprometido más tarde, significa vaciar ese saldo de token a las 3 de la madrugada mientras duermes. Tu billetera no mostrará ningún aviso, porque ya dijiste que sí. El [glosario explica la aprobación (allowance)](/es/glossary/#term-approval-(token-allowance)) con precisión si quieres la definición corta antes de seguir.

## Cómo se abusan las aprobaciones

Tres rutas concentran la mayoría de las pérdidas. **Aprobaciones de phishing:** un sitio falso que imita un DEX, un airdrop o un «validador de billetera» presenta una aprobación como un paso de conexión inofensivo; el gastador es el contrato del atacante. **Firmas de permiso (permit):** algunos tokens admiten aprobaciones sin gas mediante firma (permits EIP-2612), así que el vaciado empieza con un mensaje de aspecto inocente de «firma para verificar» que no cuesta gas y no deja ninguna transacción de aprobación que notar. **Contratos legítimos comprometidos:** un protocolo que aprobaste hace meses es explotado o le roban las claves, y cada aprobación vigente se convierte en un derecho de retiro para el atacante.

Fíjate en lo que comparten las tres: la frase semilla de la víctima nunca fue robada. La billetera no fue «hackeada». Un permiso hizo exactamente lo que hacen los permisos. Por eso la higiene de aprobaciones es una disciplina separada de la seguridad de la frase semilla: necesitas ambas, y por eso [Seguridad de la billetera y frases semilla](/es/learn/wallet-safety-seed-phrases/) y esta guía se complementan.

## La rutina de aprobaciones

1. **Aprueba cantidades exactas.** Donde la interfaz ofrezca un campo de cantidad, pon la cantidad que piensas operar, no ilimitada. La transacción de aprobación extra la próxima vez es más barata que un vaciado.
2. **Lee quién es el gastador.** Antes de firmar, confirma que el contrato gastador es el enrutador o el contrato del protocolo real según la documentación oficial, no un imitador presentado por un sitio al que llegaste por un anuncio o un mensaje directo.
3. **Trata las firmas como transacciones.** Una solicitud de firma que menciona gasto, permisos o allowances merece el mismo escrutinio que una transferencia. Si no puedes explicar qué autoriza una firma, recházala.
4. **Revoca con calendario.** Cada mes, revisa las aprobaciones de tu billetera en el comprobador de aprobaciones de un explorador de bloques (BscScan y Etherscan ofrecen uno) y revoca todo lo que ya no uses activamente. Revocar cuesta una pequeña comisión de gas por aprobación; agrupa las revocaciones cuando el gas esté barato.
5. **Segmenta las billeteras.** Mantén las aprobaciones de trading en una billetera caliente con fondos limitados; guarda los ahorros en una billetera fría que no aprueba nada. La segmentación convierte un vaciado de catastrófico en molesto.

## Señales de que ya podrías estar expuesto

Movimientos de tokens inexplicables que no iniciaste, aprobaciones a contratos que no reconoces o un saldo de token que bajó sin una operación que recuerdes. Si ves alguna de estas señales: mueve primero los activos restantes a una billetera nueva (necesitarás la moneda nativa de la cadena para el gas), luego revoca las aprobaciones de la billetera vieja y después investiga. Rescata antes de diagnosticar, siempre. Revisar lo ocurrido es trabajo del [explorador de bloques](/es/glossary/#term-block-explorer): ahí quedan registradas las transferencias y las aprobaciones que las permitieron.

## Una nota sobre las aprobaciones legítimas

Nada de esto significa evitar los DEX. Cada swap en la [página de intercambio de Sarraff](/es/swap/) empieza con la misma mecánica de aprobación descrita aquí, y usada con deliberación es segura: gastador conocido, cantidad exacta, revocación periódica. El peligro no es el mecanismo; es el permiso ilimitado y olvidado. Haz que las aprobaciones sean pequeñas, conocidas y temporales, y el vaciado silencioso pierde su silencio —y su acceso.

## Fuentes y lectura adicional

La mecánica de aprobaciones y permits sigue el estándar ERC-20 y EIP-2612 (extensión permit); los comprobadores de aprobaciones de los exploradores están documentados por Etherscan y BscScan (consultado el 2026-12-16). Continúa con [Detectar estafas y rug pulls](/es/learn/spotting-scams-rug-pulls/) para los fraudes que entregan aprobaciones maliciosas, con [¿Qué es un DEX?](/es/learn/what-is-a-dex/) para el contexto donde nacen estas aprobaciones, y con el [glosario](/es/glossary/) para definiciones precisas de allowance, gastador y revocación.

Educación, no asesoramiento financiero.
