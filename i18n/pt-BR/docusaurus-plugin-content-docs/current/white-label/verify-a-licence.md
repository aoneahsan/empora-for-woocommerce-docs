---
id: verify-a-licence
title: "Verificar uma licença do Empora"
description: "Confira uma licença white-label do Empora na página de verificação, com a chave do certificado ou o domínio em que ela roda, e entenda o que cada resposta significa."
slug: /white-label/verify-a-licence
sidebar_position: 5
last_update:
  date: 2026-11-14
keywords:
  - empora white label
  - white-label woocommerce plugin
  - verify licence key
---

# Verificar uma licença

Qualquer pessoa pode conferir uma implantação white-label na [página de verificação](https://empora.aoneahsan.com/verify-license).
A verificação é feita pelo nosso serviço de licenças.

## Pela chave {#by-key}

Digite a chave que está no certificado. A resposta é uma destas:

| Resposta | Significado |
| --- | --- |
| Licença ativa | Paga, configurada e em vigor |
| Paga, em configuração | O pagamento está confirmado; a implantação ainda não está no ar |
| Revogada | A licença foi usada fora dos termos dela e não está mais em vigor |
| Nenhuma licença tem essa chave | A chave tem o formato certo, mas é desconhecida |
| Esse não é o formato de uma chave do Empora | O texto não é uma chave |

## Pelo domínio {#by-domain}

Digite o endereço em que uma implantação roda. O nosso serviço de licenças lê
`https://<domain>/.well-known/empora-white-label-license.json` e confere a chave que o arquivo indica. A resposta diz se o
domínio tem uma licença, se indica uma licença de outro domínio, se não serve nenhum arquivo ou se não pôde ser acessado.

## O que uma verificação mostra {#what-a-check-shows}

Quem é o titular da licença, os domínios e as partes dela, quando ela foi emitida e até quando recebe atualizações. Nunca um
e-mail, um número de telefone, um preço ou uma chave privada.
