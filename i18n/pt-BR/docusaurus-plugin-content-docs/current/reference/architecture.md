---
id: architecture
title: "Como o Empora é feito: plugin, app e servidor"
sidebar_label: "Arquitetura"
description: "Como as partes do Empora se encaixam: o plugin de WordPress com seu registro de módulos e administração em React, o painel na web e o servidor Laravel de licenças e cobrança."
keywords:
  - empora architecture
  - woocommerce plugin architecture
  - module registry
  - laravel license backend
sidebar_position: 2
---

# Arquitetura

O Empora é um pequeno ecossistema. Esta página explica como as partes se encaixam, para que desenvolvedores e lojistas com perfil técnico saibam o que roda onde.

## As três partes {#the-three-surfaces}

```mermaid
flowchart LR
  subgraph Store["Seu site WooCommerce"]
    Plugin["Plugin Empora\n(núcleo gratuito + módulos premium)\nAdministração em React"]
  end
  subgraph Cloud["Hospedado pelo Empora"]
    Web["Site e painel\nempora.aoneahsan.com"]
    API["API de backend\nLaravel + Nova\nlicenças + cobrança"]
  end
  Plugin -- "ativar / validar licença (HTTPS)" --> API
  Plugin -- "verificar atualizações premium (HTTPS)" --> API
  Web -- "login, pagamento, gestão de licenças" --> API
  User["Lojista"] --> Plugin
  User --> Web
```

Você instala só o **plugin**. O **aplicativo web** e a **API** são serviços hospedados.

## 1. O plugin do WordPress {#1-the-wordpress-plugin}

O plugin (`empora-for-woocommerce`) é organizado em torno de um **registro de módulos**:

- Cada recurso fica no próprio diretório de módulo, em `includes/Modules/` (82 módulos).
- Um módulo implementa uma interface comum (`ModuleInterface` / `AbstractModule`) e é registrado no `ModuleRegistry`.
- Ativar um módulo (na grade de Módulos) registra os hooks, as rotas REST e o comportamento na loja dele; desativá-lo cancela esses registros de forma limpa, sem apagar dados.
- As configurações de todos os módulos ficam guardadas em uma única opção (`aiowc_module_settings`).
- Uma **camada REST** (namespace `aiowc/v1`) expõe endpoints por módulo, que a administração em React chama.
- Um **Painel** com verificador de configuração mostra os itens de configuração pendentes (`ok` / `todo`).
- Um cliente de **Licença** ativa e valida a licença no backend e só libera cada módulo premium quando o plano dá direito a ele.
- Um **Atualizador** premium consulta o backend em busca de atualizações da versão premium.

A interface de administração é um aplicativo **React** (feito com Vite) embutido no painel do WordPress, que se comunica com os endpoints REST do plugin.

## 2. O aplicativo web de marketing e painel {#2-the-marketing--dashboard-web-app}

Um aplicativo **React 19 + Vite + TanStack Router** (`empora.aoneahsan.com`) que serve:

- As páginas de marketing (início, recursos, preços, registro de mudanças).
- As páginas de documentação e as páginas legais.
- Um **painel**, com login, para gerenciar a sua licença e as suas lojas conectadas.
- Uma página de ferramentas com links para os utilitários gratuitos do ZTools.

Um invólucro **Capacitor** empacota essa mesma versão web em um app Android (o projeto Android está no repositório; o app é um invólucro fino em volta da experiência web).

Dois pacotes nossos trabalham ali dentro: o [Strata Storage](/ecosystem/strata-storage) guarda o que o app mantém no navegador e no celular, e o [Capacitor Auth Manager](/ecosystem/capacitor-auth-manager) põe o botão de login com o Google atrás de uma única chamada, na web e no app para Android.

## 3. A API do backend {#3-the-backend-api}

Um aplicativo **Laravel 12 + Nova 5** que oferece:

- **Autenticação** (login apenas com Google, mantido como sessão ou token Sanctum).
- **Licenças**: emissão, ativação, validação e desativação.
- Estado da **assinatura e dos módulos liberados**: em que plano uma licença está e, portanto, quais módulos ela libera.
- Verificações de **atualização** para a versão premium do plugin.
- Endpoints de **verificação de saúde** para monitoramento.

Veja as referências da [API REST](/reference/rest-api) e da [API de licenças](/reference/license-api) para os endpoints concretos.

## Pacotes compartilhados {#shared-packages}

O monorepo também contém pacotes TypeScript compartilhados (componentes básicos de interface, auxiliares de autenticação, observabilidade, upload de arquivos e tipos compartilhados), reutilizados pelo aplicativo web e pela administração do plugin, para que as duas partes se comportem do mesmo jeito sem duplicar código.

## Por que um registro de módulos {#why-a-module-registry}

O padrão de registro é o que permite ao Empora ser “tudo em um” sem ser um monólito: as lojas ativam só o que precisam, cada módulo pode ser testado de forma independente, e a divisão entre gratuito e premium é aplicada em um só lugar (os módulos liberados pelo plano), em vez de ficar espalhada pelo código.

## Veja também {#related}

- [API REST](/reference/rest-api)
- [API de licenças](/reference/license-api)
