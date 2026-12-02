// Catálogo padrão do site R. Tateishi (dono: design-catalogo). Formato em docs/pages/CONTRATO.md.
// O painel publica alterações gravando o array inteiro em localStorage['rt-catalogo']; este é só o padrão.
// ponytail: fotos de simulação (assets/fotos/CREDITOS.md); trocar pelas fotos próprias de cada peça.
window.RT_CATALOGO_PADRAO = [
  {
    id: 'gyuto-kiri-210', nome: 'Gyuto Kiri 210mm', tipo: 'Gyuto',
    aco: 'Aço 52100', comprimento: 210, hrc: 61, cabo: 'Ébano e búfalo',
    preco: 1480, status: 'disponivel', publicado: true, destaque: true, portfolio: false,
    descricao: 'Faca do chef de perfil japonês, leve e fina atrás do fio. Corta proteína, legumes e ervas com a mesma precisão. Acabamento kurouchi perto da lombada e lâmina polida à mão.',
    historia: '', ano: 2026,
    fotos: ['../assets/fotos/gyuto.jpg', '../assets/fotos/tabua.jpg', '../assets/fotos/ervas.jpg'],
    detalhes: { peso: 178, espessura: 2.4, chanfro: '50/50', saya: true }
  },
  {
    id: 'santoku-mori-170', nome: 'Santoku Mori 170mm', tipo: 'Santoku',
    aco: 'VG-10 damasco', comprimento: 170, hrc: 60, cabo: 'Nogueira e latão',
    preco: 1290, status: 'disponivel', publicado: true, destaque: true, portfolio: false,
    descricao: 'A faca das três virtudes: carne, peixe e legumes. Damasco de 67 camadas com núcleo VG-10 inoxidável, fácil de manter no dia a dia.',
    historia: '', ano: 2026,
    fotos: ['../assets/fotos/santoku.jpg', '../assets/fotos/hero.jpg'],
    detalhes: { peso: 165, espessura: 2.2, chanfro: '50/50', saya: false }
  },
  {
    id: 'yanagiba-ryu-270', nome: 'Yanagiba Ryu 270mm', tipo: 'Yanagiba',
    aco: 'Aço 1095', comprimento: 270, hrc: 62, cabo: 'Magnólia e chifre',
    preco: 1690, status: 'disponivel', publicado: true, destaque: true, portfolio: false,
    descricao: 'Lâmina longa de fio único para sashimi: um só movimento, sem serrar. Costas côncavas (urasuki) feitas à mão na pedra.',
    historia: '', ano: 2025,
    fotos: ['../assets/fotos/yanagiba.jpg', '../assets/fotos/tabua.jpg'],
    detalhes: { peso: 190, espessura: 3.5, chanfro: 'Fio único (destro)', saya: true }
  },
  {
    id: 'pampa-200', nome: 'Pampa 8" 200mm', tipo: 'Churrasco',
    aco: 'Aço 5160', comprimento: 200, hrc: 58, cabo: 'Ipê e couro',
    preco: 890, status: 'disponivel', publicado: true, destaque: true, portfolio: false,
    descricao: 'Faca de churrasco robusta, com ponta para desossar e barriga para fatiar. Aço de mola que aguenta o tranco da churrasqueira. Acompanha bainha de couro.',
    historia: '', ano: 2026,
    fotos: ['../assets/fotos/churrasco.jpg', '../assets/fotos/corte-churrasco.jpg', '../assets/fotos/brisket.jpg'],
    detalhes: { peso: 240, espessura: 4, chanfro: '50/50', saya: false }
  },
  {
    id: 'petty-ko-135', nome: 'Petty Ko 135mm', tipo: 'Petty',
    aco: 'AEB-L inox', comprimento: 135, hrc: 61, cabo: 'Micarta preta',
    preco: 640, status: 'disponivel', publicado: true, destaque: false, portfolio: false,
    descricao: 'Pequena e ágil para frutas, ervas e acabamentos. Inox de grão fino que pega fio fácil e não mancha.',
    historia: '', ano: 2025,
    fotos: ['../assets/fotos/petty.jpg', '../assets/fotos/ervas.jpg'],
    detalhes: { peso: 82, espessura: 1.8, chanfro: '50/50', saya: false }
  },
  {
    id: 'campo-damasco-130', nome: 'Campo Damasco 130mm', tipo: 'Campo',
    aco: 'Damasco 1095/15N20', comprimento: 130, hrc: 59, cabo: 'Osso de girafa estabilizado',
    preco: 1350, status: 'disponivel', publicado: true, destaque: false, portfolio: false,
    descricao: 'Faca de campo com espiga inteira, para acampamento e uso pesado. Damasco forjado na oficina, padrão escada. Peça única.',
    historia: '', ano: 2025,
    fotos: ['../assets/fotos/campo-damasco.jpg', '../assets/fotos/forja.jpg'],
    detalhes: { peso: 210, espessura: 4.5, chanfro: 'Escandinavo', saya: false }
  },
  {
    id: 'gyuto-sumi-240', nome: 'Gyuto Sumi 240mm', tipo: 'Gyuto',
    aco: 'Aogami Super', comprimento: 240, hrc: 63, cabo: 'Wa octogonal em ébano',
    preco: 2400, status: 'disponivel', publicado: true, destaque: false, portfolio: false,
    descricao: 'Gyuto longo para cozinha profissional. Aogami Super laminado em ferro macio, fio que dura e cabo octogonal japonês.',
    historia: '', ano: 2026,
    fotos: ['../assets/fotos/hero.jpg', '../assets/fotos/gyuto.jpg'],
    detalhes: { peso: 205, espessura: 2.6, chanfro: '60/40', saya: true }
  },
  {
    id: 'petty-kumo-120', nome: 'Petty Kumo 120mm', tipo: 'Petty',
    aco: 'Aço 52100', comprimento: 120, hrc: 60, cabo: 'Cedro e resina',
    preco: 590, status: 'disponivel', publicado: true, destaque: false, portfolio: false,
    descricao: 'Petty curta de carbono, boa companheira da gyuto. Desenvolve pátina com o uso.',
    historia: '', ano: 2026,
    fotos: ['../assets/fotos/petty.jpg'],
    detalhes: { peso: 74, espessura: 1.7, chanfro: '50/50', saya: false }
  },
  {
    id: 'nakiri-hana-165', nome: 'Nakiri Hana 165mm', tipo: 'Nakiri',
    aco: 'Aogami #2', comprimento: 165, hrc: 61, cabo: 'Wa em magnólia',
    preco: null, status: 'encomenda', publicado: true, destaque: false, portfolio: false,
    descricao: 'Lâmina reta e alta para legumes: o fio toca a tábua inteiro, sem balanço. Feita sob encomenda, com cabo e acabamento à escolha.',
    historia: '', ano: 2025,
    fotos: ['../assets/fotos/santoku.jpg', '../assets/fotos/ervas.jpg'],
    detalhes: { peso: 160, espessura: 2.2, chanfro: '50/50', saya: true }
  },
  {
    id: 'bunka-kaze-180', nome: 'Bunka Kaze 180mm', tipo: 'Bunka',
    aco: 'Aço 26C3', comprimento: 180, hrc: 62, cabo: 'Pau-ferro e latão',
    preco: 1350, status: 'encomenda', publicado: true, destaque: false, portfolio: false,
    descricao: 'Ponta k-tip agressiva para trabalho fino e lâmina versátil como a santoku. Prazo de produção de 30 a 45 dias.',
    historia: '', ano: 2026,
    fotos: ['../assets/fotos/gyuto.jpg', '../assets/fotos/tabua.jpg'],
    detalhes: { peso: 170, espessura: 2.3, chanfro: '50/50', saya: false }
  },
  {
    id: 'kiritsuke-yoru-240', nome: 'Kiritsuke Yoru 240mm', tipo: 'Kiritsuke',
    aco: 'Shirogami #1', comprimento: 240, hrc: 63, cabo: 'Ébano e chifre',
    preco: null, status: 'encomenda', publicado: true, destaque: false, portfolio: false,
    descricao: 'A faca do chefe da cozinha japonesa: ponta em espada, fatia e pica. Aço branco de alto carbono, exige cuidado e recompensa com o melhor fio.',
    historia: '', ano: 2026,
    fotos: ['../assets/fotos/yanagiba.jpg', '../assets/fotos/hero.jpg'],
    detalhes: { peso: 195, espessura: 2.8, chanfro: '70/30', saya: true }
  },
  {
    id: 'churrasco-fogo-250', nome: 'Fogo de Chão 250mm', tipo: 'Churrasco',
    aco: 'Aço 1070', comprimento: 250, hrc: 57, cabo: 'Chifre de boi',
    preco: 980, status: 'encomenda', publicado: true, destaque: false, portfolio: false,
    descricao: 'Lâmina longa para fatiar peças grandes na tábua. Gravação personalizada na lâmina, sob encomenda.',
    historia: '', ano: 2025,
    fotos: ['../assets/fotos/corte-churrasco.jpg', '../assets/fotos/churrasco.jpg'],
    detalhes: { peso: 260, espessura: 4, chanfro: '50/50', saya: false }
  },
  {
    id: 'gyuto-ishi-210', nome: 'Gyuto Ishi 210mm', tipo: 'Gyuto',
    aco: 'Aogami #2', comprimento: 210, hrc: 62, cabo: 'Wa em jacarandá',
    preco: 1650, status: 'vendida', publicado: true, destaque: false, portfolio: true,
    descricao: 'Gyuto laminada com acabamento nashiji e cabo de jacarandá de demolição.',
    historia: 'Feita para um chef de São Paulo que queria uma gyuto com madeira da casa da avó. O jacarandá veio de uma porta antiga e virou cabo octogonal.',
    ano: 2025,
    fotos: ['../assets/fotos/gyuto.jpg', '../assets/fotos/oficina.jpg'],
    detalhes: { peso: 180, espessura: 2.5, chanfro: '50/50', saya: true }
  },
  {
    id: 'santoku-aki-165', nome: 'Santoku Aki 165mm', tipo: 'Santoku',
    aco: 'Damasco 1084/15N20', comprimento: 165, hrc: 60, cabo: 'Nogueira',
    preco: 1450, status: 'vendida', publicado: true, destaque: false, portfolio: true,
    descricao: 'Santoku em damasco padrão "gotas de chuva", com cabo ocidental de nogueira.',
    historia: 'Presente de casamento: o padrão do damasco foi escolhido pelo casal e as iniciais dos dois estão gravadas perto do cabo.',
    ano: 2024,
    fotos: ['../assets/fotos/santoku.jpg', '../assets/fotos/bigorna.jpg'],
    detalhes: { peso: 168, espessura: 2.3, chanfro: '50/50', saya: false }
  },
  {
    id: 'campo-serra-110', nome: 'Campo Serra 110mm', tipo: 'Campo',
    aco: 'Aço O1', comprimento: 110, hrc: 59, cabo: 'Micarta verde',
    preco: 780, status: 'vendida', publicado: true, destaque: false, portfolio: true,
    descricao: 'Faca de bushcraft com chanfro escandinavo e bainha de couro com pederneira.',
    historia: 'Encomendada para uma travessia na Serra da Mantiqueira. Voltou para a oficina só para afiar, com a bainha cheia de histórias.',
    ano: 2024,
    fotos: ['../assets/fotos/campo-damasco.jpg', '../assets/fotos/forja.jpg'],
    detalhes: { peso: 150, espessura: 3.8, chanfro: 'Escandinavo', saya: false }
  }
];
