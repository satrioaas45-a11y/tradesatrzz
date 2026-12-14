export const mockPlaybook = [
  {
    id: 'PLY-001',
    name: 'Breakout Retest',
    description: 'Entry setelah harga menembus level lalu kembali menguji level itu.',
    entryConditions: 'Harga menutup di luar level penting.\nHarga kembali ke level dan ditolak.\nAda candle konfirmasi searah breakout.',
    exitConditions: 'Take profit di level struktur berikutnya.\nKeluar jika candle menutup kembali di dalam level.',
    riskManagement: 'Risiko maksimal 1% per transaksi.\nStop loss di balik level retest.\nMinimal Risk/Reward 1 : 2.',
    checklist: ['Arah tren di timeframe besar sudah dicek', 'Tidak ada berita besar dalam 30 menit', 'Stop loss dan take profit sudah ditentukan', 'Ukuran posisi sesuai batas risiko'],
    screenshots: [],
  },
  {
    id: 'PLY-002',
    name: 'Pullback ke Area Nilai',
    description: 'Mengikuti tren dengan masuk saat harga koreksi ke area nilai.',
    entryConditions: 'Tren jelas (higher high dan higher low).\nHarga koreksi ke area nilai atau moving average.\nAda tanda penolakan di area tersebut.',
    exitConditions: 'Take profit di puncak sebelumnya.\nGeser stop loss ke break-even setelah 1R.',
    riskManagement: 'Risiko maksimal 1% per transaksi.\nStop loss di bawah swing terakhir.\nJangan menambah posisi saat rugi.',
    checklist: ['Tren searah di timeframe besar', 'Koreksi tidak terlalu dalam', 'Rencana exit sudah ditulis', 'Kondisi emosi tenang'],
    screenshots: [],
  },
];