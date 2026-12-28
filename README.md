# Modo Fantasma — PWA Mobile-Native

Aplicativo PWA com foco em experiência nativa mobile, nav bar inferior, login em 2 etapas (sem cadastro público), isolamento total de contas, Web Push real (VAPID + cron 3×/dia), tutorial interativo, webhook de checkout e painel administrativo completo.

## Principais Recursos

- **PWA instalável e obrigatório**: bloqueia a tela de login até que o app seja instalado e aberto em modo `standalone` (iOS e Android).
- **Ícone monocromático Android (96×96 PNG32)**: `public/icon-badge-96.png` — silhueta branca em fundo transparente para não virar quadrado branco na barra de status.
- **Logo 1:1 comprimida na raiz**: `logo.webp`.
- **Login em 2 etapas**:
  1. Usuário informa o e-mail.
  2. Se for primeiro acesso (criado via webhook sem senha), pede para criar e confirmar a senha. Se já tiver senha, pede a senha. Cadastro público desativado.
- **Isolamento estrito entre contas**: sessões `HttpOnly` com token aleatório hasheado em SQLite (`sessions`), sem tokens em `localStorage`/`sessionStorage`, `/api/*` com `Cache-Control: no-store` e excluído do cache do Service Worker.
- **Webhook de checkout**: `POST /api/webhook/checkout` (alias `POST /api/webhook`) com vencimento no mesmo dia do mês (`monthly`, `quarterly`, `annual`, `lifetime`). Se o período não vier no JSON, cadastra como **vitalício**.
- **Web Push real (VAPID) + Cron 3×/dia**: `09:00`, `14:00` e `19:00` (`America/Sao_Paulo`) avisando planos vencidos/a vencer e enviando dicas diárias para assinantes ativos.
- **Tutorial Interativo**: exibido automaticamente no primeiro login de uma conta nova e disponível para teste no Painel Admin e no Perfil.
- **Painel Admin**: lista, busca, filtros, edição de usuários/planos/status, reset de senha, criação manual, disparo de Web Push, execução manual do cron e log de webhooks.
- **Banco SQLite nativo** (`node:sqlite` do Node 22+) — zero compilação nativa e imagem Docker super leve.

## Deploy no Easypanel

1. Configure o serviço apontando para este repositório usando o **Dockerfile**.
2. A porta interna já é **`80`** (`EXPOSE 80` e `PORT=80`).
3. Configure as variáveis de ambiente (use `.env.example` como referência):
   - `PORT=80`
   - `DB_PATH=/app/data/database.sqlite`
   - `ADMIN_EMAIL=seu@email.com`
   - `ADMIN_PASSWORD=sua-senha-forte`
   - `VAPID_PUBLIC_KEY=...` (opcional — se vazio, o app gera e persiste automaticamente no SQLite)
   - `VAPID_PRIVATE_KEY=...`
   - `VAPID_SUBJECT=mailto:suporte@modofantasma.app`
   - `WEBHOOK_SECRET=...` (opcional)
   - `TZ=America/Sao_Paulo`
4. Monte um volume persistente em `/app/data` para preservar o banco SQLite entre deploys.

## Webhook de Checkout

Envie `POST` para `https://seu-dominio/api/webhook/checkout` com o JSON do pedido:

```json
{
  "event": "order.paid",
  "timestamp": "2026-12-21 09:50:00",
  "id": 1245,
  "status": "paid",
  "subscription_period": "monthly",
  "subscription": {
    "period": "monthly",
    "period_label": "Mensal",
    "is_renewal": false,
    "current_period_start": "2026-12-21 09:50:00"
  },
  "customer": {
    "name": "João da Silva",
    "email": "joao@exemplo.com",
    "phone": "5511999998888"
  }
}
```
