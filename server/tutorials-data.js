// Biblioteca completa de tutoriais, atalhos e checklist de blindagem
// Conteúdo 100% prático, baseado em funções nativas oficiais do WhatsApp, Android e iOS.

export const TUTORIAL_CATEGORIES = [
  { id: 'all', label: 'Todos' },
  { id: 'fantasma', label: 'Modo Fantasma' },
  { id: 'mensagens', label: 'Mensagens & Áudios' },
  { id: 'ocultos', label: 'Funções Ocultas' },
  { id: 'seguranca', label: 'Blindagem' },
  { id: 'desempenho', label: 'Celular Rápido' },
];

export const TUTORIALS = [
  {
    id: 'mensagens-apagadas-android',
    number: 1,
    title: 'Como ler mensagens apagadas no Android',
    subtitle: 'Use o Histórico de Notificações nativo do próprio sistema — sem instalar apps duvidosos.',
    category: 'mensagens',
    platform: 'android',
    duration: '3 min',
    level: 'Essencial',
    featured: true,
    mockupType: 'android-notif-history',
    summary:
      'O Android 11 ou superior já traz um cofre oculto chamado Histórico de Notificações. Quando alguém envia uma mensagem no WhatsApp e apaga em seguida ("Mensagem apagada"), o texto original continua salvo ali por 24 horas.',
    steps: [
      {
        title: 'Abra as Configurações do celular',
        detail: 'Arraste a tela inicial para baixo ou toque no ícone de engrenagem (Configurações / Ajustes).',
      },
      {
        title: 'Acesse Notificações > Configurações avançadas',
        detail: 'Em celulares Samsung One UI fica em "Notificações → Configurações avançadas". Em Motorola, Xiaomi e Pixel, busque diretamente por "Histórico de notificações".',
        tip: 'Se não aparecer na busca, seu aparelho pode usar MIUI/HyperOS — veja o atalho alternativo logo abaixo.',
      },
      {
        title: 'Ative "Histórico de notificações"',
        detail: 'Ligue a chave principal. A partir desse instante, toda mensagem exibida na barra superior será registrada localmente no aparelho.',
      },
      {
        title: 'Leia o texto mesmo depois de apagado',
        detail: 'Quando vir "Esta mensagem foi apagada", volte em Histórico de notificações, expanda o card do WhatsApp e leia o conteúdo original com horário exato.',
      },
    ],
    warnings: [
      'Funciona apenas para mensagens que chegaram enquanto as notificações do WhatsApp estavam ligadas e a conversa não estava aberta na tela.',
      'Imagens, figurinhas e áudios apagados não ficam salvos no histórico de texto — apenas mensagens escritas e prévias.',
    ],
    shortcut: {
      label: 'Busca rápida nas Configurações',
      value: 'Histórico de notificações',
      hint: 'Copie e cole na lupa das Configurações do Android',
    },
  },
  {
    id: 'mensagens-apagadas-ios',
    number: 2,
    title: 'Mensagens apagadas no iPhone (iOS)',
    subtitle: 'Configure a Central de Notificações para capturar o texto antes de ser apagado.',
    category: 'mensagens',
    platform: 'ios',
    duration: '3 min',
    level: 'Essencial',
    featured: false,
    mockupType: 'ios-notif-preview',
    summary:
      'O iOS não possui um histórico de 24h como o Android, mas existe um truque nativo poderoso: mantendo a pré-visualização ativa e o agrupamento por conversa, você consegue ler mensagens apagadas antes de desbloquear o celular.',
    steps: [
      {
        title: 'Ative a pré-visualização persistente',
        detail: 'Vá em Ajustes → Notificações → WhatsApp → Pré-visualizações → selecione "Sempre" (ou "Quando desbloqueado" para maior discrição).',
      },
      {
        title: 'Deixe as notificações salvas na Central',
        detail: 'Ainda em Ajustes → Notificações → WhatsApp, marque as três caixas: Tela Bloqueada, Central de Notificações e Banners.',
      },
      {
        title: 'Evite tocar na notificação imediatamente',
        detail: 'Se a pessoa apagar a mensagem, puxe a Central de Notificações (deslize do topo esquerdo). Muitas vezes o texto permanece visível no cartão agrupado até você abrir o app.',
      },
      {
        title: 'Dica extra: Backup iCloud recente',
        detail: 'Mensagens apagadas antes do backup diário automático somem do backup seguinte. Para mensagens críticas, faça uma captura de tela rápida da Central de Notificações.',
      },
    ],
    warnings: [
      'Se você abrir a conversa diretamente após a mensagem ser apagada, o iOS substitui o aviso da Central imediatamente.',
    ],
    shortcut: {
      label: 'Caminho exato no iPhone',
      value: 'Ajustes > Notificações > WhatsApp > Pré-visualizações',
      hint: 'Use este caminho para ativar em segundos',
    },
  },
  {
    id: 'quem-te-silenciou',
    number: 3,
    title: 'Como saber se alguém te silenciou ou bloqueou',
    subtitle: 'Os 5 sinais técnicos reais (sem cair em apps falsos que prometem mágica).',
    category: 'fantasma',
    platform: 'both',
    duration: '4 min',
    level: 'Popular',
    featured: true,
    mockupType: 'whatsapp-signals',
    summary:
      'Nenhum aplicativo oficial mostra uma lista de "quem te silenciou". Porém, combinando 5 sinais técnicos do próprio WhatsApp, você consegue distinguir com altíssima precisão entre alguém ocupado, alguém que te silenciou, ocultou status ou bloqueou seu número.',
    steps: [
      {
        title: '1. Teste de Lista de Transmissão (o mais certeiro)',
        detail: 'Crie uma Lista de Transmissão com 2 pessoas: o contato suspeito + um amigo de confiança. Envie "Oi, tudo bem?". Se o seu amigo receber 2 tiques cinza e o contato ficar eternamente com 1 tique cinza, ele provavelmente não tem mais seu número salvo ou te bloqueou.',
      },
      {
        title: '2. Desaparecimento súbito de foto e recado',
        detail: 'Se você via a foto de perfil, o recado e o "Visto por último" ontem, e hoje tudo ficou em branco (sem bonequinho novo), é um forte indício de bloqueio ou exclusão do seu contato.',
      },
      {
        title: '3. Status que nunca mais aparecem',
        detail: 'Quando alguém oculta você dos Status (ou te silencia na privacidade), você continua vendo foto e enviando mensagem normalmente, mas os Status dessa pessoa somem — peça para um amigo em comum confirmar se ela postou algo hoje.',
      },
      {
        title: '4. Chamada de voz no WhatsApp',
        detail: 'Ao ligar para alguém que te bloqueou, a chamada fica indefinidamente em "Chamando..." (nunca muda para "Chamando" com toque ou "Recusada" no aparelho dela).',
      },
      {
        title: '5. Teste de adição em grupo',
        detail: 'Tente adicionar o contato em um grupo de teste vazio. Se aparecer "Não foi possível adicionar este contato", há bloqueio ativo ou restrição de privacidade para grupos.',
      },
    ],
    warnings: [
      'Cuidado: sites e APKs que prometem "ver quem visitou seu perfil" ou "quem te silenciou" são golpes para roubar sua conta. Use apenas esses sinais nativos.',
    ],
  },
  {
    id: 'modo-fantasma-leitura',
    number: 4,
    title: 'Modo Fantasma: ler sem tique azul e sem "Online"',
    subtitle: 'Fique 100% invisível ao abrir conversas, ver perfis e checar mensagens.',
    category: 'fantasma',
    platform: 'both',
    duration: '3 min',
    level: 'Essencial',
    featured: true,
    mockupType: 'whatsapp-privacy',
    summary:
      'Combine 4 ajustes oficiais do WhatsApp para ler mensagens com calma, entrar no aplicativo sem ser vigiado e sumir do radar "Online".',
    steps: [
      {
        title: 'Oculte "Visto por último" e "Online"',
        detail: 'Vá em Configurações → Privacidade → Visto por último e online. Em cima marque "Ninguém" e embaixo marque "Mesmo que \'Visto por último\'".',
      },
      {
        title: 'Desative a Confirmação de Leitura',
        detail: 'Em Configurações → Privacidade, desligue a chave "Confirmações de leitura". Assim os tiques ficam sempre cinza em conversas individuais.',
      },
      {
        title: 'Use a prévia da barra de pesquisa',
        detail: 'Quer ler uma mensagem recente sem nem abrir a conversa (funciona inclusive em grupos)? Toque na lupa de busca no topo e digite o nome da pessoa — você vê os últimos trechos enviados sem registrar leitura.',
      },
      {
        title: 'Atalho Widget no Android (leitura total invisível)',
        detail: 'Segure na tela inicial do Android → Widgets → WhatsApp (4×2). Esse bloco exibe mensagens inteiras fora do app, sem ficar online e sem disparar tique azul.',
      },
    ],
    warnings: [
      'Ao desligar "Confirmações de leitura", você também deixa de ver quem leu as suas mensagens em chats privados (em grupos, o tique azul continua ativo após todos lerem).',
    ],
    shortcut: {
      label: 'Ajuste principal',
      value: 'Configurações > Privacidade > Visto por último e online',
      hint: 'Marque "Ninguém" + "Mesmo que Visto por último"',
    },
  },
  {
    id: 'audio-modo-fantasma',
    number: 5,
    title: 'Ouvir áudios sem ficar com microfone azul',
    subtitle: 'O truque do encaminhamento que funciona mesmo com tique azul ligado.',
    category: 'mensagens',
    platform: 'both',
    duration: '2 min',
    level: 'Rápido',
    featured: false,
    mockupType: 'audio-stealth',
    summary:
      'Recebeu um áudio longo ou delicado e não quer que a outra pessoa saiba que você já escutou? Você não precisa desligar o tique azul para ouvir em segredo.',
    steps: [
      {
        title: 'Abra sua conversa consigo mesmo',
        detail: 'No WhatsApp, toque em "Nova conversa" e selecione seu próprio número (aparece no topo como "Você"). Fixe essa conversa para usar sempre.',
      },
      {
        title: 'Encaminhe o áudio recebido',
        detail: 'Segure o dedo sobre o áudio que quer ouvir em segredo → Encaminhar → envie para a conversa "Você".',
      },
      {
        title: 'Ouça em paz (até em 2x)',
        detail: 'Dê play na cópia dentro do chat "Você". O áudio original na conversa da pessoa continuará com o microfone verde/cinza como "não reproduzido"!',
      },
      {
        title: 'Alternativa: Transcrição nativa',
        detail: 'Em Configurações → Conversas → Transcrição de mensagens de voz, ative o português. Você pode ler o que foi dito em silêncio no trabalho ou em público.',
      },
    ],
  },
  {
    id: 'codigo-secreto-conversas',
    number: 6,
    title: 'Esconder conversas com Código Secreto',
    subtitle: 'Faça chats sumirem da tela principal e aparecerem só ao digitar uma senha na busca.',
    category: 'ocultos',
    platform: 'both',
    duration: '3 min',
    level: 'Oculto',
    featured: true,
    mockupType: 'chat-lock-code',
    summary:
      'A maioria das pessoas só sabe "arquivar" conversas. Com o Trancar Conversa + Código Secreto, o chat desaparece completamente — nem a pasta "Conversas trancadas" fica visível.',
    steps: [
      {
        title: 'Tranque a conversa desejada',
        detail: 'Toque no nome do contato/grupo no topo → role até "Trancar conversa" → ative com biometria ou Face ID.',
      },
      {
        title: 'Abra a pasta "Conversas trancadas"',
        detail: 'Puxe a tela principal de conversas para baixo. A pasta oculta surgirá no topo.',
      },
      {
        title: 'Configure o Código Secreto',
        detail: 'Dentro da pasta, toque nos 3 pontos (ou Configurações) → Código secreto → crie uma palavra ou emoji fácil de lembrar.',
      },
      {
        title: 'Oculte a própria pasta',
        detail: 'Ative "Ocultar conversas trancadas". Agora, ninguém que pegue seu celular verá a pasta. Para abri-la, basta digitar seu código secreto na lupa de busca do WhatsApp.',
      },
    ],
    warnings: [
      'Se esquecer o código secreto, você poderá limpar e desbloquear a pasta em Configurações → Privacidade → Trancar conversa → Desbloquear e limpar (isso apaga as mensagens trancadas).',
    ],
  },
  {
    id: 'status-anonimo',
    number: 7,
    title: 'Ver Status de qualquer pessoa sem aparecer na lista',
    subtitle: 'Técnica limpa para checar stories no WhatsApp de forma anônima.',
    category: 'fantasma',
    platform: 'both',
    duration: '2 min',
    level: 'Rápido',
    featured: false,
    mockupType: 'status-stealth',
    summary:
      'Ao desligar as confirmações de leitura, o WhatsApp também remove seu nome da lista de visualizações de Status de todo mundo.',
    steps: [
      {
        title: 'Desative Confirmações de leitura antes de abrir',
        detail: 'Configurações → Privacidade → desligue "Confirmações de leitura".',
      },
      {
        title: 'Veja o Status normalmente',
        detail: 'Vá na aba Atualizações e assista aos vídeos ou fotos desejados.',
      },
      {
        title: 'Atenção à regra das 24 horas',
        detail: 'NÃO religue a confirmação de leitura antes do Status expirar (24h). Se você religar enquanto o Status ainda estiver no ar, seu nome aparecerá na lista retroativamente.',
      },
    ],
    warnings: [
      'Aguardar as 24h do Status expirar é o detalhe que 90% das pessoas erram.',
    ],
  },
  {
    id: 'impedir-grupos',
    number: 8,
    title: 'Impedir que desconhecidos te coloquem em grupos',
    subtitle: 'Bloqueie spam, grupos de apostas e golpes em 20 segundos.',
    category: 'seguranca',
    platform: 'both',
    duration: '1 min',
    level: 'Essencial',
    featured: false,
    mockupType: 'whatsapp-privacy',
    summary:
      'Um dos maiores vetores de golpe no Brasil é ser adicionado sem permissão em grupos falsos de investimento ou sorteios.',
    steps: [
      {
        title: 'Acesse Privacidade → Grupos',
        detail: 'No WhatsApp, toque em Configurações → Privacidade → Grupos.',
      },
      {
        title: 'Selecione "Meus contatos, exceto..."',
        detail: 'Se quiser aprovação manual até de contatos que você não confia totalmente, escolha "Meus contatos" ou exclua quem costuma criar grupos sem avisar.',
      },
      {
        title: 'Como funciona após ativar',
        detail: 'Quem não tiver permissão precisará te enviar um convite privado com validade de 3 dias — você decide se entra ou ignora.',
      },
    ],
  },
  {
    id: 'espaco-oculto-whatsapp',
    number: 9,
    title: 'Liberar gigas ocultos do WhatsApp sem apagar conversas',
    subtitle: 'Remova vídeos encaminhados 50 vezes e cópias pesadas em 2 minutos.',
    category: 'desempenho',
    platform: 'both',
    duration: '3 min',
    level: 'Essencial',
    featured: true,
    mockupType: 'storage-cleaner',
    summary:
      'O celular fica lento e sem espaço porque o WhatsApp guarda memes repetidos, vídeos de bom dia em grupos e PDFs gigantes em dezenas de cópias.',
    steps: [
      {
        title: 'Abra o Gerenciador de Armazenamento',
        detail: 'Vá em Configurações → Armazenamento e dados → Gerenciar armazenamento.',
      },
      {
        title: 'Limpe "Encaminhados com frequência"',
        detail: 'Toque nessa seção no topo. Tudo ali são vídeos e memes virais que você provavelmente não precisa guardar. Selecione e apague com segurança.',
      },
      {
        title: 'Revise arquivos maiores que 5 MB',
        detail: 'Na seção "Maiores que 5 MB", apague apenas vídeos antigos ou duplicados — seu histórico de mensagens de texto permanece intacto!',
      },
      {
        title: 'Desative o download automático',
        detail: 'Volte em Armazenamento e dados → "Ao usar dados móveis" e desmarque Vídeos e Documentos. Seu celular e sua franquia de internet agradecem.',
      },
    ],
  },
  {
    id: 'blindagem-anti-clonagem',
    number: 10,
    title: 'Blindagem Anti-Clonagem (2FA + Passkey)',
    subtitle: 'Impeça que qualquer pessoa roube seu WhatsApp mesmo com o código SMS.',
    category: 'seguranca',
    platform: 'both',
    duration: '3 min',
    level: 'Crítico',
    featured: false,
    mockupType: 'security-2fa',
    summary:
      'O golpe mais comum é clonar o número via SMS ou engenharia social. Ativando a Confirmação em Duas Etapas e a Chave de Acesso (Passkey), sua conta fica trancada mesmo que alguém intercepte o SMS.',
    steps: [
      {
        title: 'Ative a Confirmação em Duas Etapas',
        detail: 'Configurações → Conta → Confirmação em duas etapas → Ativar. Crie um PIN de 6 dígitos (evite data de nascimento ou 123456).',
      },
      {
        title: 'Cadastre um e-mail de recuperação',
        detail: 'Sem o e-mail, se você esquecer o PIN pode ficar 7 dias bloqueado. Use um e-mail seguro com senha forte.',
      },
      {
        title: 'Ative a Chave de Acesso (Passkey)',
        detail: 'Em Configurações → Conta → Chaves de acesso, vincule à biometria/Face ID do aparelho. Login mais rápido e imune a phishing.',
      },
      {
        title: 'Silencie chamadas de desconhecidos',
        detail: 'Em Privacidade → Chamadas → ative "Silenciar números desconhecidos" para bloquear ligações de golpe automaticamente.',
      },
    ],
  },
  {
    id: 'proteger-ip-chamadas',
    number: 11,
    title: 'Esconder seu endereço IP e localização em ligações',
    subtitle: 'Função oculta de segurança avançada que pouca gente conhece.',
    category: 'seguranca',
    platform: 'both',
    duration: '2 min',
    level: 'Oculto',
    featured: false,
    mockupType: 'security-2fa',
    summary:
      'Em ligações diretas no WhatsApp, o sistema conecta seu aparelho ao da outra pessoa (P2P), o que pode revelar seu IP aproximado. Existe uma chave escondida para bloquear isso.',
    steps: [
      {
        title: 'Acesse Configurações → Privacidade → Avançado',
        detail: 'Role até o final da tela de Privacidade e entre em "Avançado".',
      },
      {
        title: 'Ative "Proteger endereço IP nas ligações"',
        detail: 'Todas as suas chamadas passarão a ser retransmitidas pelos servidores seguros do WhatsApp.',
      },
      {
        title: 'Bônus: Desative prévia de links',
        detail: 'Logo abaixo, ative "Desativar prévias de links" para impedir que sites maliciosos detectem seu IP ao você colar um link em uma conversa.',
      },
    ],
  },
  {
    id: 'fotos-qualidade-maxima',
    number: 12,
    title: 'Enviar fotos e vídeos em HD por padrão',
    subtitle: 'Chega de foto borrada ou comprimida no WhatsApp.',
    category: 'ocultos',
    platform: 'both',
    duration: '1 min',
    level: 'Oculto',
    featured: false,
    mockupType: 'storage-cleaner',
    summary:
      'Em vez de tocar em "HD" toda vez que manda uma foto, você pode configurar o WhatsApp para sempre enviar em alta definição.',
    steps: [
      {
        title: 'Abra Armazenamento e dados',
        detail: 'Vá em Configurações → Armazenamento e dados → Qualidade de upload de mídia.',
      },
      {
        title: 'Selecione "Qualidade HD"',
        detail: 'Confirme. Agora todas as fotos e vídeos saem com nitidez muito superior sem precisar lembrar de clicar no ícone HD.',
      },
    ],
  },
  {
    id: 'indicadores-camera-microfone',
    number: 13,
    title: 'Detectar se algum app está espionando câmera ou microfone',
    subtitle: 'Como ler o ponto verde/laranja oculto no topo da tela e revogar permissões.',
    category: 'seguranca',
    platform: 'both',
    duration: '2 min',
    level: 'Essencial',
    featured: false,
    mockupType: 'privacy-dots',
    summary:
      'Tanto o Android quanto o iPhone exibem um indicador físico luminoso no canto superior toda vez que um aplicativo acessa sua câmera ou microfone em tempo real.',
    steps: [
      {
        title: 'Observe o ponto colorido no topo',
        detail: 'No iPhone: ponto laranja = microfone ativo; ponto verde = câmera ativa. No Android: ícone/ponto verde indica microfone, câmera ou localização em uso.',
      },
      {
        title: 'Descubra qual app está usando agora',
        detail: 'Puxe a Central de Controle (iPhone) ou barra de notificações (Android). O nome do app culpado aparece escrito em destaque no topo.',
      },
      {
        title: 'Revogue permissões suspeitas',
        detail: 'Vá em Configurações → Privacidade → Gerenciador de permissões (Android) ou Ajustes → Privacidade e Segurança (iOS) e remova acesso à câmera/microfone de apps que não precisam disso.',
      },
    ],
  },
  {
    id: 'acelerar-celular-animacoes',
    number: 14,
    title: 'Deixar o celular 2× mais rápido sem formatar',
    subtitle: 'Ajuste oculto nas Opções do Desenvolvedor que elimina engasgos imediatamente.',
    category: 'desempenho',
    platform: 'android',
    duration: '3 min',
    level: 'Avançado',
    featured: false,
    mockupType: 'android-speed',
    summary:
      'Parte da sensação de "celular lento" vem das animações lentas de abertura de janelas. Reduzindo-as pela metade (0,5x), o aparelho parece novo na hora.',
    steps: [
      {
        title: 'Ative o menu oculto de desenvolvedor',
        detail: 'Configurações → Sobre o telefone → Informações do software → toque 7 vezes seguidas em "Número da compilação" até aparecer "Você agora é um desenvolvedor".',
      },
      {
        title: 'Ajuste as 3 escalas de animação',
        detail: 'Volte em Configurações → Opções do desenvolvedor e procure por: Escala de animação da janela, Escala de animação de transição e Escala de duração do animator.',
      },
      {
        title: 'Mude todas de 1x para 0,5x',
        detail: 'Não desligue totalmente para manter fluidez natural — em 0,5x tudo abre com o dobro da velocidade e gasta menos GPU.',
      },
    ],
    warnings: [
      'Não altere outras opções desconhecidas dentro do menu de desenvolvedor.',
    ],
  },
];

export const SHORTCUTS = [
  {
    id: 'sc-notif-history',
    platform: 'android',
    category: 'Mensagens Apagadas',
    title: 'Histórico de Notificações (Android)',
    code: 'Histórico de notificações',
    description: 'Pesquise exatamente essa frase na lupa das Configurações do Android para ativar o registro de 24h.',
  },
  {
    id: 'sc-whatsapp-self',
    platform: 'both',
    category: 'Áudio Fantasma',
    title: 'Abrir chat com você mesmo',
    code: 'https://wa.me/55SEUNUMERO',
    description: 'Troque SEUNUMERO por DDD + número (só dígitos) e abra no navegador para criar seu cofre de áudios e notas.',
  },
  {
    id: 'sc-privacy-wa',
    platform: 'both',
    category: 'Privacidade',
    title: 'Caminho rápido de Privacidade WA',
    code: 'Configurações > Privacidade > Avançado',
    description: 'Acesso direto às chaves ocultas: Proteger IP nas ligações e Desativar prévias de links.',
  },
  {
    id: 'sc-ios-backtap',
    platform: 'ios',
    category: 'Atalho iOS',
    title: 'Print ou bloqueio com 2 toques atrás',
    code: 'Ajustes > Acessibilidade > Toque > Tocar Atrás',
    description: 'Configure tocar duas vezes na traseira do iPhone para tirar print instantâneo de mensagens suspeitas.',
  },
  {
    id: 'sc-bold-wa',
    platform: 'both',
    category: 'Texto Secreto',
    title: 'Formatações ocultas no WhatsApp',
    code: '*negrito*  _itálico_  ~tachado~  ```monoespaçado```',
    description: 'Envie mensagens destacadas ou com visual de código sem precisar de apps de fonte.',
  },
  {
    id: 'sc-quote-wa',
    platform: 'both',
    category: 'Texto Secreto',
    title: 'Bloco de citação e lista',
    code: '> texto citado\n- item 1\n- item 2',
    description: 'Recursos novos do WhatsApp para organizar mensagens e destacar trechos importantes.',
  },
  {
    id: 'sc-android-comp',
    platform: 'android',
    category: 'Desempenho',
    title: 'Acesso ao modo de velocidade 0,5x',
    code: 'Sobre o telefone > Número da compilação (7x)',
    description: 'Libera o menu Opções do Desenvolvedor para acelerar as animações do sistema.',
  },
  {
    id: 'sc-whatsapp-storage',
    platform: 'both',
    category: 'Espaço Oculto',
    title: 'Limpeza segura do WhatsApp',
    code: 'Configurações > Armazenamento e dados > Gerenciar armazenamento',
    description: 'Apague vídeos repetidos e encaminhados sem perder uma única mensagem de texto.',
  },
];

export const CHECKLIST_ITEMS = [
  {
    id: 'chk-1',
    group: 'Modo Fantasma',
    title: 'Ativar Histórico de Notificações (ou pré-visualizações no iOS)',
    desc: 'Para conseguir ler mensagens mesmo após serem apagadas.',
  },
  {
    id: 'chk-2',
    group: 'Modo Fantasma',
    title: 'Ocultar "Visto por último" e status "Online"',
    desc: 'Marque "Ninguém" e "Mesmo que Visto por último".',
  },
  {
    id: 'chk-3',
    group: 'Modo Fantasma',
    title: 'Criar conversa "Você" para ouvir áudios em segredo',
    desc: 'Fixe o chat no topo para encaminhar áudios sensíveis.',
  },
  {
    id: 'chk-4',
    group: 'Privacidade Avançada',
    title: 'Trancar conversas importantes com Código Secreto',
    desc: 'Esconda a pasta para ela só aparecer digitando o código na busca.',
  },
  {
    id: 'chk-5',
    group: 'Privacidade Avançada',
    title: 'Restringir quem pode me adicionar em grupos',
    desc: 'Mude para "Meus contatos" ou "Meus contatos, exceto...".',
  },
  {
    id: 'chk-6',
    group: 'Privacidade Avançada',
    title: 'Ativar "Proteger endereço IP nas ligações"',
    desc: 'Em Configurações → Privacidade → Avançado.',
  },
  {
    id: 'chk-7',
    group: 'Blindagem Total',
    title: 'Ativar Confirmação em Duas Etapas (PIN + e-mail)',
    desc: 'Proteção essencial contra clonagem de conta.',
  },
  {
    id: 'chk-8',
    group: 'Blindagem Total',
    title: 'Ativar "Silenciar números desconhecidos"',
    desc: 'Bloqueia ligações automáticas e tentativas de golpe.',
  },
  {
    id: 'chk-9',
    group: 'Blindagem Total',
    title: 'Revisar permissões de Câmera e Microfone',
    desc: 'Remova acesso de jogos e apps que não precisam disso.',
  },
  {
    id: 'chk-10',
    group: 'Desempenho',
    title: 'Limpar vídeos "Encaminhados com frequência"',
    desc: 'Libere gigas sem perder suas conversas.',
  },
  {
    id: 'chk-11',
    group: 'Desempenho',
    title: 'Desativar download automático de vídeos nos dados móveis',
    desc: 'Mais bateria, mais espaço e menos lixo no celular.',
  },
  {
    id: 'chk-12',
    group: 'Desempenho',
    title: 'Ativar envio de mídia em Qualidade HD por padrão',
    desc: 'Fotos e vídeos sempre nítidos automaticamente.',
  },
];
