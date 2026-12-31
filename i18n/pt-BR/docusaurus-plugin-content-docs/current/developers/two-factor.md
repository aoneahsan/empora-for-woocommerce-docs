---
id: two-factor
title: Login com verificação em duas etapas
description: "Ative a verificação em duas etapas na sua conta do Empora, guarde dez códigos de recuperação, confie em um navegador por 30 dias e entre de novo se perder o celular dos códigos."
sidebar_position: 6
keywords:
  - empora two-factor
  - empora 2fa
  - empora recovery codes
  - lost authenticator phone
  - empora sign-in security
last_update:
  date: 2026-12-31
---

# Login com verificação em duas etapas

**A verificação em duas etapas acrescenta um código do seu celular a cada login na sua conta do Empora.** O Google prova
quem você é; o código prova que é você entrando agora. Ela fica desativada até você ativar, e está na sua conta em
**Configurações, [Segurança](https://emporacommerce.com/dashboard/settings?tab=security)**.

Depois de ativada, o Empora também pede um código antes de mostrar de novo uma [chave de acesso](./access-keys.md) ou
um [segredo de assinatura](./webhooks.md#adding-an-address), e a página para conectar um
[assistente](./assistants.md) só abre depois que o seu login tiver passado pela verificação em duas etapas. Ela protege a sua conta do Empora, não o painel do seu WordPress: o login do próprio plugin continua igual.

## Como ativar {#setting-it-up}

1. Escolha **Ativar a verificação em duas etapas**. Se o seu último login com o Google tiver mais de 10 minutos, o
   Empora pede primeiro que você confirme com o Google, porque isso muda a forma como você entra.
2. **Escaneie o QR code** com o seu aplicativo autenticador. Google Authenticator, Microsoft Authenticator, 1Password e
   Authy funcionam. Se não conseguir escanear, digite no aplicativo a chave mostrada embaixo dele.
3. **Digite os seis dígitos** que o aplicativo mostra e escolha **Conferir o código**.
4. **Salve os seus dez códigos de recuperação.** Eles aparecem quando o código for aceito. Use **Copiar todos** ou
   **Baixar**, que salva `empora-recovery-codes.txt`, e depois marque *“Salvei estes códigos em um lugar que não é o meu celular”*.

A verificação em duas etapas fica ativada a partir do momento em que o código é aceito, então salve os códigos antes de
fechar a janela. O Empora manda um e-mail avisando que ela foi ativada. A chave para escanear fica guardada por
10 minutos; depois disso, comece de novo.

## Entrar {#signing-in}

Você entra com o Google como antes. Depois, o Empora pede o código de seis dígitos que o seu aplicativo
autenticador mostra para o Empora.

Depois de cinco códigos seguidos que não batem, o Empora espera 5 minutos antes de aceitar outro código. Um código de
recuperação continua funcionando durante a espera. Um código que não bate geralmente vem de um celular com o relógio
adiantado ou atrasado: ajuste-o para o horário da rede e tente o código mais recente.

### Salvar um navegador {#remembering-a-browser}

Embaixo do campo do código, marque *“Não pedir o código neste navegador por 30 dias”* em um navegador de confiança. Esse
navegador então entra só com o Google por 30 dias; o Google continua sendo pedido toda vez.

- Um navegador só fica salvo depois de um código do seu celular, nunca depois de um código de recuperação, e nunca sem
  que você marque a caixa.
- Um navegador salvo não conta como código para mostrar chaves e segredos. O Empora continua pedindo um.
- **Navegadores salvos**, em Segurança, lista cada um com a data em que foi salvo e quando vai pedir de novo.
  Use **Esquecer** em um deles, ou **Esquecer todos**, e o próximo login ali vai pedir um código.

### Por quanto tempo você fica conectado {#staying-signed-in}

Você fica conectado até sair, no site e no aplicativo.

- **No site**, depois de duas horas sem uso, um navegador que não foi salvo pede um código de novo.
- **No aplicativo**, um código vale até você sair por lá.
- **Sair** encerra só aquele navegador ou celular. **Sair de todos os outros lugares**, na página de segurança, encerra todos os outros.

## Códigos de recuperação {#recovery-codes}

Você recebe dez. Cada um tem dez caracteres com um hífen, como `k7m2q-x9tpa`, e cada um faz o seu login uma vez se você
perder o celular. O Empora só os mostra quando são criados e guarda apenas uma impressão digital de cada um, então ele
não consegue mostrá-los de novo, e ninguém da equipe do Empora consegue.

- Ao usar um, você recebe um e-mail dizendo quantos restam. Segurança também mostra a contagem.
- **Criar novos códigos de recuperação** exige um código do seu celular. O conjunto antigo para de funcionar no momento
  em que o novo é criado.
- Guarde-os em um lugar que não seja o seu celular: um gerenciador de senhas, ou impressos e bem guardados.

## Um celular novo {#a-new-phone}

**Mudar para um celular novo** pede primeiro um código do celular que você usa agora, ou um código de recuperação se esse
celular não estiver mais com você. Depois escaneie a chave nova com o celular novo e digite o código dele. Os seus
códigos de recuperação continuam os mesmos, e os códigos do celular antigo param de funcionar.

## Desativar {#turning-it-off}

**Desativar a verificação em duas etapas** exige um código do seu celular. Depois disso:

- o login volta a ser só com o Google;
- todos os navegadores salvos são esquecidos;
- os seus códigos de recuperação param de funcionar;
- as chaves de acesso e os segredos de assinatura voltam a aparecer só com uma confirmação do Google.

O Empora manda um e-mail avisando que ela foi desativada, caso não tenha sido você. Você pode ativá-la de novo quando
quiser, com uma chave nova e um novo conjunto de códigos.

## Se você perder o celular {#losing-your-phone}

1. **Entre com um código de recuperação.** Na página do código, escolha *Usar um código de recuperação*.
2. Use **Mudar para um celular novo**, em Segurança, comprovando com um segundo código de recuperação, ou
   **Desativar a verificação em duas etapas** quando puder digitar um código de novo.
3. Use **Criar novos códigos de recuperação** quando o celular novo estiver funcionando, já que o conjunto que você tem
   agora está menor.

Sem celular e sem códigos de recuperação restantes, escreva para [aoneahsan@gmail.com](mailto:aoneahsan@gmail.com) **a
partir do endereço do Google com que você entra**. Conferimos que é você antes de redefinir qualquer coisa.

### O que o suporte pode e não pode fazer {#what-support-can-do}

O suporte pode fazer uma única coisa: desativar a verificação em duas etapas na sua conta, depois de conferir que o
pedido veio do seu endereço do Google. A redefinição exige um motivo por escrito, que o Empora guarda no registro da sua conta com o nome da
pessoa que a fez, e o Empora manda um e-mail avisando que ela aconteceu. Ela também:

- esquece todos os navegadores salvos;
- desconecta você de todos os lugares, o que também encerra as [chaves antigas](./access-keys.md#moving-from-older-keys),
  já que elas pertencem a logins;
- faz os seus códigos de recuperação pararem de funcionar.

As suas chaves de acesso `em_pat_`, os assistentes conectados e os endereços de webhook ficam como estão. Quando você
voltar a entrar, ative de novo a verificação em duas etapas com o celular novo.

O suporte não pode:

- ver os seus códigos de recuperação, porque o Empora guarda apenas uma impressão digital de cada um;
- criar um novo conjunto para você, nem passar a verificação em duas etapas para um celular novo por você; só você pode
  fazer isso, em Segurança;
- mostrar a você uma chave de acesso ou um segredo de assinatura.

O suporte não redefine a verificação em duas etapas a partir de uma mensagem que não veio do seu endereço do Google, não
importa quem ela diga ser.

## Logins recentes {#recent-sign-ins}

Segurança lista os logins recentes na sua conta: o navegador, o horário e como cada um entrou (Google, Google e um
código, Google e um código de recuperação, ou Google com um navegador salvo). Nada sobre onde você estava. Cada login e
cada código recusado fica registrado.

**Sair de todos os outros lugares** encerra de uma vez todos os outros logins da sua conta, em outros navegadores e
aplicativos. Este navegador continua conectado.
