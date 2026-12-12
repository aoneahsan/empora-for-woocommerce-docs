---
id: email-automation
title: "E-mail e automações"
description: "Personalize os templates de e-mail transacional e rode fluxos que reagem a eventos de pedido, cliente, carrinho e estoque, com regras, esperas e ações."
keywords:
  - woocommerce email templates
  - marketing automation
  - order email workflow
  - email branding
format: md
---
## Objetivo {#goal}

Oferecer aos donos de loja templates de e-mail personalizáveis e fluxos de automação para engajar os clientes, no estilo do AutomateWoo.

## Chave de liberação {#entitlement-key}

`email_automation`

## Planos disponíveis {#available-plans}

- Professional
- Business
- Enterprise

## Recursos {#features}

### Sistema de templates de e-mail {#email-template-system}

- Personalização do perfil da marca:
  - Logotipo, cores (principal, secundária, do texto, do fundo)
  - Tipografia (família da fonte, texto do rodapé)
  - Links de redes sociais (Facebook, Twitter, Instagram, LinkedIn, YouTube, Pinterest)
  - CSS personalizado
- Editor de templates:
  - Assunto, título, corpo (HTML + texto simples)
  - Marcadores dinâmicos com prévia ao vivo
  - Envio de e-mail de teste
- Substituição dos e-mails do WooCommerce:
  - Chave para usar templates personalizados nos e-mails transacionais
  - Suporte a e-mails de pedido, de cliente e do sistema

### Mecanismo de fluxos {#workflow-engine}

- Criador visual de fluxos
- Gatilhos:
  - Eventos de pedido (criado, processando, concluído, cancelado, reembolsado, aguardando)
  - Eventos de cliente (cadastro, primeiro pedido)
  - Carrinho abandonado
  - De volta ao estoque
- Condições/regras:
  - Função do cliente, total do pedido, subtotal do carrinho
  - Produto/categoria/tag no pedido
  - Moeda, país de entrega/cobrança
  - Cliente de primeira compra, número de pedidos, total gasto
  - Tipo de correspondência: ALL ou ANY
- Ações:
  - Enviar e-mail (cliente, administrador ou destinatário personalizado)
  - Acrescentar/remover tag do cliente
  - Acrescentar observação ao cliente/pedido
  - Criar cupom (desconto percentual, desconto fixo no carrinho, desconto fixo no produto)
  - Esperar (minutos, horas, dias)
  - Mudar a situação do pedido

### Recuperação de carrinhos abandonados {#abandoned-cart-recovery}

- Detecção automática de carrinhos (60 minutos ou mais de inatividade)
- Rastreamento do carrinho com sessão, usuário e e-mail
- Gatilhos de fluxos de recuperação
- Acompanhamento da situação da recuperação

### Tarefas em segundo plano {#background-jobs}

- `aiowc_ea_detect_abandoned_carts` - A cada 15 minutos
- `aiowc_ea_run_workflow_action` - Execução das ações que têm espera
- `aiowc_ea_cleanup_logs` - Limpeza diária dos registros (retenção de 30 dias)

## Tabelas do banco de dados {#database-tables}

| Tabela | Finalidade |
| --- | --- |
| `aiowc_email_brand_profile` | Configuração do visual da marca |
| `aiowc_email_templates` | Conteúdo dos templates de e-mail |
| `aiowc_workflows` | Definições dos fluxos |
| `aiowc_workflow_logs` | Histórico de execuções |
| `aiowc_abandoned_carts` | Rastreamento de carrinhos |
| `aiowc_workflow_executions` | Controle de idempotência |

## Interface de administração {#admin-ui}

### Abas {#tabs}

1. **Templates** - Editor do perfil da marca, lista e editor de templates, prévia
2. **Fluxos** - Lista de fluxos, criador visual (gatilho, regras, ações)
3. **Registros** - Histórico de execuções com filtros e visão detalhada
4. **Diagnóstico** - Verificações de saúde do sistema, ferramentas de limpeza

## Endpoints da API REST {#rest-api-endpoints}

| Método | Endpoint | Descrição |
| --- | --- | --- |
| GET | `/email-automation/overview` | Estatísticas do painel |
| GET/PUT | `/email-automation/brand-profile` | Configurações da marca |
| GET | `/email-automation/templates` | Lista os templates |
| GET/PUT | `/email-automation/templates/:id` | Um template |
| POST | `/email-automation/templates/:id/reset` | Volta ao padrão |
| GET/POST | `/email-automation/workflows` | Lista/cria fluxos |
| GET/PUT/DELETE | `/email-automation/workflows/:id` | Um fluxo |
| POST | `/email-automation/workflows/:id/toggle` | Ativa/desativa |
| POST | `/email-automation/workflows/:id/duplicate` | Duplica o fluxo |
| GET | `/email-automation/logs` | Registros paginados |
| GET | `/email-automation/logs/:id` | Detalhe de um registro |
| POST | `/email-automation/preview` | Prévia do HTML do e-mail |
| POST | `/email-automation/send-test` | Envia um e-mail de teste |
| GET | `/email-automation/diagnostics` | Verificações de saúde |
| POST | `/email-automation/cleanup` | Limpeza manual |

## Estrutura de arquivos {#file-structure}

```
includes/Modules/EmailAutomation/
├── EmailAutomationModule.php
├── Schema/DatabaseSchema.php
├── DTO/
│   ├── BrandProfile.php
│   ├── EmailTemplate.php
│   ├── Workflow.php
│   ├── WorkflowAction.php
│   ├── WorkflowRule.php
│   └── WorkflowLog.php
├── Repository/
│   ├── BrandProfileRepository.php
│   ├── EmailTemplateRepository.php
│   ├── WorkflowRepository.php
│   ├── WorkflowLogRepository.php
│   └── AbandonedCartRepository.php
├── Service/
│   ├── EmailRenderer.php
│   ├── TemplateOverrideService.php
│   ├── PlaceholderResolver.php
│   ├── TriggerRegistry.php
│   ├── RuleEvaluator.php
│   ├── ActionExecutor.php
│   ├── WorkflowEngine.php
│   ├── IdempotencyService.php
│   ├── AbandonedCartDetector.php
│   └── DiagnosticsService.php
├── Rest/EmailAutomationRest.php
├── Frontend/EmailPreviewHandler.php
└── Jobs/
    ├── AbandonedCartDetectorJob.php
    ├── WorkflowRunnerJob.php
    └── LogCleanupJob.php
```

## Eventos de observabilidade {#observability-events}

| Evento | Propriedades |
| --- | --- |
| `email_template_updated` | templateKey |
| `email_test_sent` | templateKey, recipient |
| `workflow_created` | triggerType, actionsCount |
| `workflow_toggled` | workflowId, enabled |
| `workflow_trigger_fired` | triggerType, workflowId |
| `workflow_action_executed` | actionType, success |
| `abandoned_cart_detected` | cartTotal, hasEmail |
