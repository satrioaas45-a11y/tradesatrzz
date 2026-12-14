export const mockStrategies = [
  {
    id: 'STR-001',
    name: 'Breakout',
    description: 'Entry saat harga menembus level penting dengan volume yang mendukung.',
    rules: ['Tunggu candle menutup di luar level', 'Stop loss di sisi lain level', 'Hindari breakout saat berita besar'],
  },
  {
    id: 'STR-002',
    name: 'Pullback',
    description: 'Entry searah tren setelah harga koreksi ke area nilai.',
    rules: ['Tren harus jelas di timeframe lebih besar', 'Entry di area retracement', 'Target minimal 2R'],
  },
  {
    id: 'STR-003',
    name: 'Support and Resistance',
    description: 'Entry di reaksi harga pada level support atau resistance yang sudah teruji.',
    rules: ['Level minimal tersentuh dua kali', 'Tunggu konfirmasi candle', 'Jangan entry di tengah range'],
  },
  {
    id: 'STR-004',
    name: 'Reversal',
    description: 'Entry saat ada tanda pembalikan arah setelah pergerakan yang panjang.',
    rules: ['Cari pola pembalikan yang jelas', 'Ukuran posisi lebih kecil', 'Keluar cepat jika setup gagal'],
  },
  {
    id: 'STR-005',
    name: 'Trend Following',
    description: 'Mengikuti arah tren dominan dan menahan posisi selama tren bertahan.',
    rules: ['Trade hanya searah tren', 'Gunakan trailing stop', 'Jangan menambah posisi saat rugi'],
  },
];