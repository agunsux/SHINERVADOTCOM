export const platforms = [
  {
    id: 'shinerva-id', name: 'Shinerva.id', domain: 'shinerva.id', jump: 'Shinerva.id',
    category: ['AI Voice', 'Suara AI'],
    description: [
      'Expressive, natural Indonesian AI voice synthesis built for creators, affiliates, and commercial storytelling.',
      'Sintesis suara AI berbahasa Indonesia yang natural dan ekspresif untuk kreator konten, afiliator, dan narasi bisnis.',
    ],
  },
  {
    id: 'tikum', name: 'Tikum', domain: 'tikum.app', jump: 'Tikum.app',
    category: ['Connected Mobility', 'Mobilitas Terhubung'],
    description: [
      'Real-time group ride coordination, turn-by-turn navigation, live road reports, and rider safety tools.',
      'Koordinasi perjalanan kelompok real-time, navigasi belokan demi belokan, laporan kondisi jalan, dan fitur keselamatan berkendara.',
    ],
  },
  {
    id: 'salmo', name: 'Salmo', domain: 'salmo.dev', jump: 'Salmo.dev',
    category: ['Quantitative Sports', 'Olahraga Kuantitatif'],
    description: [
      'Sharp-anchored football market analytics, multi-book line shopping, and a SHA-256 tamper-evident public ledger.',
      'Analitik pasar sepak bola berbasis probabilitas tajam, perbandingan harga multi-bandar, dan public ledger tersegel SHA-256.',
    ],
  },
  {
    id: 'selidiki-id', name: 'Selidiki.id', domain: 'selidiki.id', jump: 'Selidiki.id',
    category: ['Digital OSINT', 'OSINT Digital'],
    description: [
      'Open-source intelligence and structured digital investigation tools built for fast, verifiable research.',
      'Platform intelijen sumber terbuka (OSINT) dan investigasi digital terstruktur untuk penelusuran fakta secara cepat.',
    ],
  },
] as const;

export const principles = [
  {
    title: ['Craft Over Clutter', 'Kualitas di Atas Keramaian'],
    description: ['Build what matters. Refine the details. Leave out what doesn’t serve the work.', 'Bangun yang penting. Sempurnakan detailnya. Singkirkan yang tidak mendukung tujuan.'],
  },
  {
    title: ['Evidence Over Hype', 'Bukti di Atas Janji'],
    description: ['Measure what works, make it verifiable, and let the results speak.', 'Ukur apa yang berhasil, pastikan dapat diverifikasi, dan biarkan hasilnya berbicara.'],
  },
  {
    title: ['Independent Execution', 'Eksekusi Independen'],
    description: ['Give each platform the freedom to solve its own problem well.', 'Beri setiap platform kebebasan untuk menyelesaikan masalahnya sendiri dengan baik.'],
  },
] as const;

export const email = 'info@shinerva.com';
const ecosystem = platforms.map(({ name, domain }) => `${name} (${domain})`);

export const faqs = [
  {
    question: ['What is Shinerva?', 'Apa itu Shinerva?'],
    answer: ['Shinerva is a technology group that designs, launches, and operates independent digital platforms.', 'Shinerva adalah grup teknologi yang merancang, meluncurkan, dan mengelola platform digital independen.'],
  },
  {
    question: ['How is Shinerva related to Shinerva.id, Tikum, Salmo, and Selidiki.id?', 'Apa hubungan Shinerva dengan Shinerva.id, Tikum, Salmo, dan Selidiki.id?'],
    answer: [
      `${ecosystem.slice(0, -1).join(', ')}, and ${ecosystem[3]} are independent platforms operated by Shinerva Technology Group.`,
      `${ecosystem.slice(0, -1).join(', ')}, dan ${ecosystem[3]} adalah platform independen yang dikelola oleh Grup Teknologi Shinerva.`,
    ],
  },
  {
    question: ['How can I get in touch?', 'Bagaimana cara menghubungi Shinerva?'],
    answer: [`Email ${email} for partnerships, ideas, or product enquiries.`, `Kirim surel ke ${email} untuk kerja sama, usulan, atau pertanyaan tentang produk.`],
  },
] as const;

export const indexNumber = (index: number) => String(index + 1).padStart(2, '0');