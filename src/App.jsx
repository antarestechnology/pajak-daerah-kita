import React, { useState, useEffect } from 'react';
import { Receipt, Home, FileText, Briefcase, DollarSign, CheckCircle, AlertCircle, CreditCard, Calendar, User, Trash2, Download } from 'lucide-react';

export default function PajakApp() {
  const [activeTab, setActiveTab] = useState('beranda');
  const [selectedPajak, setSelectedPajak] = useState(null);
  const [formData, setFormData] = useState({
    nop: '',
    nama: '',
    alamat: '',
    tahun: new Date().getFullYear().toString(),
    nominal: ''
  });
  const [paymentMethod, setPaymentMethod] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [riwayatPembayaran, setRiwayatPembayaran] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userId, setUserId] = useState(null);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  
  // State baru untuk form pembayaran
  const [pbbType, setPbbType] = useState('individu'); // individu atau kolektif
  const [nomorKolektif, setNomorKolektif] = useState('');
  const [nomorBilling, setNomorBilling] = useState('');
  const [nomorBPHTB, setNomorBPHTB] = useState('');
  const [nop, setNop] = useState('');
  const [tahunPajak, setTahunPajak] = useState(new Date().getFullYear().toString());
  const [tagihanData, setTagihanData] = useState(null);
  const [isCheckingTagihan, setIsCheckingTagihan] = useState(false);
  const [showPaymentLink, setShowPaymentLink] = useState(false);
  const [paymentLink, setPaymentLink] = useState('');
  const [selectedProvinsi, setSelectedProvinsi] = useState('');
  const [selectedKabupaten, setSelectedKabupaten] = useState('');

  const jenisPajak = [
    {
      id: 'pbb',
      nama: 'PBB (Pajak Bumi dan Bangunan)',
      icon: Home,
      deskripsi: 'Pajak atas tanah dan/atau bangunan yang dimiliki',
      color: 'from-emerald-500 to-teal-600',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-200'
    },
    {
      id: 'bphtb',
      nama: 'BPHTB (Bea Perolehan Hak atas Tanah dan Bangunan)',
      icon: FileText,
      deskripsi: 'Pajak yang dikenakan atas perolehan hak atas tanah dan/atau bangunan',
      color: 'from-blue-500 to-indigo-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    },
    {
      id: 'pbjt',
      nama: 'PBJT (Pajak Barang dan Jasa Tertentu)',
      icon: Briefcase,
      deskripsi: 'Pajak atas konsumsi barang dan/atau jasa tertentu',
      color: 'from-purple-500 to-pink-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200'
    },
    {
      id: 'lainnya',
      nama: 'Pajak Lainnya',
      icon: DollarSign,
      deskripsi: 'Jenis pajak daerah lainnya seperti PBB-P2, Reklame, dll',
      color: 'from-orange-500 to-red-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200'
    }
  ];

  const metodePembayaran = [
    { id: 'transfer', nama: 'Transfer Bank', icon: '🏦' },
    { id: 'ewallet', nama: 'E-Wallet', icon: '📱' },
    { id: 'kartu', nama: 'Kartu Kredit/Debit', icon: '💳' },
    { id: 'minimarket', nama: 'Minimarket', icon: '🏪' }
  ];

  // Data Provinsi dan Kabupaten/Kota di Indonesia
  const dataWilayah = {
    'Jawa Barat': ['Kab. Bandung', 'Kab. Bandung Barat', 'Kab. Bekasi', 'Kab. Bogor', 'Kab. Ciamis', 'Kab. Cianjur', 'Kab. Cirebon', 'Kab. Garut', 'Kab. Indramayu', 'Kab. Karawang', 'Kab. Kuningan', 'Kab. Majalengka', 'Kab. Pangandaran', 'Kab. Purwakarta', 'Kab. Subang', 'Kab. Sukabumi', 'Kab. Sumedang', 'Kab. Tasikmalaya', 'Kota Bandung', 'Kota Banjar', 'Kota Bekasi', 'Kota Bogor', 'Kota Cimahi', 'Kota Cirebon', 'Kota Depok', 'Kota Sukabumi', 'Kota Tasikmalaya'],
    'DKI Jakarta': ['Jakarta Pusat', 'Jakarta Utara', 'Jakarta Barat', 'Jakarta Selatan', 'Jakarta Timur', 'Kepulauan Seribu'],
    'Jawa Tengah': ['Kab. Banjarnegara', 'Kab. Banyumas', 'Kab. Batang', 'Kab. Blora', 'Kab. Boyolali', 'Kab. Brebes', 'Kab. Cilacap', 'Kab. Demak', 'Kab. Grobogan', 'Kab. Jepara', 'Kab. Karanganyar', 'Kab. Kebumen', 'Kab. Kendal', 'Kab. Klaten', 'Kab. Kudus', 'Kab. Magelang', 'Kab. Pati', 'Kab. Pekalongan', 'Kab. Pemalang', 'Kab. Purbalingga', 'Kab. Purworejo', 'Kab. Rembang', 'Kab. Semarang', 'Kab. Sragen', 'Kab. Sukoharjo', 'Kab. Tegal', 'Kab. Temanggung', 'Kab. Wonogiri', 'Kab. Wonosobo', 'Kota Magelang', 'Kota Pekalongan', 'Kota Salatiga', 'Kota Semarang', 'Kota Surakarta', 'Kota Tegal'],
    'Jawa Timur': ['Kab. Bangkalan', 'Kab. Banyuwangi', 'Kab. Blitar', 'Kab. Bojonegoro', 'Kab. Bondowoso', 'Kab. Gresik', 'Kab. Jember', 'Kab. Jombang', 'Kab. Kediri', 'Kab. Lamongan', 'Kab. Lumajang', 'Kab. Madiun', 'Kab. Magetan', 'Kab. Malang', 'Kab. Mojokerto', 'Kab. Nganjuk', 'Kab. Ngawi', 'Kab. Pacitan', 'Kab. Pamekasan', 'Kab. Pasuruan', 'Kab. Ponorogo', 'Kab. Probolinggo', 'Kab. Sampang', 'Kab. Sidoarjo', 'Kab. Situbondo', 'Kab. Sumenep', 'Kab. Trenggalek', 'Kab. Tuban', 'Kab. Tulungagung', 'Kota Batu', 'Kota Blitar', 'Kota Kediri', 'Kota Madiun', 'Kota Malang', 'Kota Mojokerto', 'Kota Pasuruan', 'Kota Probolinggo', 'Kota Surabaya'],
    'Banten': ['Kab. Lebak', 'Kab. Pandeglang', 'Kab. Serang', 'Kab. Tangerang', 'Kota Cilegon', 'Kota Serang', 'Kota Tangerang', 'Kota Tangerang Selatan'],
    'DI Yogyakarta': ['Kab. Bantul', 'Kab. Gunungkidul', 'Kab. Kulon Progo', 'Kab. Sleman', 'Kota Yogyakarta'],
    'Bali': ['Kab. Badung', 'Kab. Bangli', 'Kab. Buleleng', 'Kab. Gianyar', 'Kab. Jembrana', 'Kab. Karangasem', 'Kab. Klungkung', 'Kab. Tabanan', 'Kota Denpasar'],
    'Sumatera Utara': ['Kab. Asahan', 'Kab. Batubara', 'Kab. Dairi', 'Kab. Deli Serdang', 'Kab. Humbang Hasundutan', 'Kab. Karo', 'Kab. Labuhanbatu', 'Kab. Labuhanbatu Selatan', 'Kab. Labuhanbatu Utara', 'Kab. Langkat', 'Kab. Mandailing Natal', 'Kab. Nias', 'Kab. Nias Barat', 'Kab. Nias Selatan', 'Kab. Nias Utara', 'Kab. Padang Lawas', 'Kab. Padang Lawas Utara', 'Kab. Pakpak Bharat', 'Kab. Samosir', 'Kab. Serdang Bedagai', 'Kab. Simalungun', 'Kab. Tapanuli Selatan', 'Kab. Tapanuli Tengah', 'Kab. Tapanuli Utara', 'Kab. Toba Samosir', 'Kota Binjai', 'Kota Gunungsitoli', 'Kota Medan', 'Kota Padang Sidempuan', 'Kota Pematangsiantar', 'Kota Sibolga', 'Kota Tanjungbalai', 'Kota Tebing Tinggi'],
    'Sumatera Barat': ['Kab. Agam', 'Kab. Dharmasraya', 'Kab. Kepulauan Mentawai', 'Kab. Lima Puluh Kota', 'Kab. Padang Pariaman', 'Kab. Pasaman', 'Kab. Pasaman Barat', 'Kab. Pesisir Selatan', 'Kab. Sijunjung', 'Kab. Solok', 'Kab. Solok Selatan', 'Kab. Tanah Datar', 'Kota Bukittinggi', 'Kota Padang', 'Kota Padang Panjang', 'Kota Pariaman', 'Kota Payakumbuh', 'Kota Sawahlunto', 'Kota Solok'],
    'Sumatera Selatan': ['Kab. Banyuasin', 'Kab. Empat Lawang', 'Kab. Lahat', 'Kab. Muara Enim', 'Kab. Musi Banyuasin', 'Kab. Musi Rawas', 'Kab. Musi Rawas Utara', 'Kab. Ogan Ilir', 'Kab. Ogan Komering Ilir', 'Kab. Ogan Komering Ulu', 'Kab. Ogan Komering Ulu Selatan', 'Kab. Ogan Komering Ulu Timur', 'Kab. Penukal Abab Lematang Ilir', 'Kota Lubuklinggau', 'Kota Pagar Alam', 'Kota Palembang', 'Kota Prabumulih'],
    'Lampung': ['Kab. Lampung Barat', 'Kab. Lampung Selatan', 'Kab. Lampung Tengah', 'Kab. Lampung Timur', 'Kab. Lampung Utara', 'Kab. Mesuji', 'Kab. Pesawaran', 'Kab. Pesisir Barat', 'Kab. Pringsewu', 'Kab. Tanggamus', 'Kab. Tulang Bawang', 'Kab. Tulang Bawang Barat', 'Kab. Way Kanan', 'Kota Bandar Lampung', 'Kota Metro'],
    'Kalimantan Barat': ['Kab. Bengkayang', 'Kab. Kapuas Hulu', 'Kab. Kayong Utara', 'Kab. Ketapang', 'Kab. Kubu Raya', 'Kab. Landak', 'Kab. Melawi', 'Kab. Mempawah', 'Kab. Sambas', 'Kab. Sanggau', 'Kab. Sekadau', 'Kab. Sintang', 'Kota Pontianak', 'Kota Singkawang'],
    'Kalimantan Tengah': ['Kab. Barito Selatan', 'Kab. Barito Timur', 'Kab. Barito Utara', 'Kab. Gunung Mas', 'Kab. Kapuas', 'Kab. Katingan', 'Kab. Kotawaringin Barat', 'Kab. Kotawaringin Timur', 'Kab. Lamandau', 'Kab. Murung Raya', 'Kab. Pulang Pisau', 'Kab. Seruyan', 'Kab. Sukamara', 'Kota Palangka Raya'],
    'Kalimantan Selatan': ['Kab. Balangan', 'Kab. Banjar', 'Kab. Barito Kuala', 'Kab. Hulu Sungai Selatan', 'Kab. Hulu Sungai Tengah', 'Kab. Hulu Sungai Utara', 'Kab. Kotabaru', 'Kab. Tabalong', 'Kab. Tanah Bumbu', 'Kab. Tanah Laut', 'Kab. Tapin', 'Kota Banjarbaru', 'Kota Banjarmasin'],
    'Kalimantan Timur': ['Kab. Berau', 'Kab. Kutai Barat', 'Kab. Kutai Kartanegara', 'Kab. Kutai Timur', 'Kab. Mahakam Ulu', 'Kab. Paser', 'Kab. Penajam Paser Utara', 'Kota Balikpapan', 'Kota Bontang', 'Kota Samarinda'],
    'Kalimantan Utara': ['Kab. Bulungan', 'Kab. Malinau', 'Kab. Nunukan', 'Kab. Tana Tidung', 'Kota Tarakan'],
    'Sulawesi Utara': ['Kab. Bolaang Mongondow', 'Kab. Bolaang Mongondow Selatan', 'Kab. Bolaang Mongondow Timur', 'Kab. Bolaang Mongondow Utara', 'Kab. Kepulauan Sangihe', 'Kab. Kepulauan Siau Tagulandang Biaro', 'Kab. Kepulauan Talaud', 'Kab. Minahasa', 'Kab. Minahasa Selatan', 'Kab. Minahasa Tenggara', 'Kab. Minahasa Utara', 'Kota Bitung', 'Kota Kotamobagu', 'Kota Manado', 'Kota Tomohon'],
    'Sulawesi Tengah': ['Kab. Banggai', 'Kab. Banggai Kepulauan', 'Kab. Banggai Laut', 'Kab. Buol', 'Kab. Donggala', 'Kab. Morowali', 'Kab. Morowali Utara', 'Kab. Parigi Moutong', 'Kab. Poso', 'Kab. Sigi', 'Kab. Tojo Una-Una', 'Kab. Toli-Toli', 'Kota Palu'],
    'Sulawesi Selatan': ['Kab. Bantaeng', 'Kab. Barru', 'Kab. Bone', 'Kab. Bulukumba', 'Kab. Enrekang', 'Kab. Gowa', 'Kab. Jeneponto', 'Kab. Kepulauan Selayar', 'Kab. Luwu', 'Kab. Luwu Timur', 'Kab. Luwu Utara', 'Kab. Maros', 'Kab. Pangkajene dan Kepulauan', 'Kab. Pinrang', 'Kab. Sidenreng Rappang', 'Kab. Sinjai', 'Kab. Soppeng', 'Kab. Takalar', 'Kab. Tana Toraja', 'Kab. Toraja Utara', 'Kab. Wajo', 'Kota Makassar', 'Kota Palopo', 'Kota Parepare'],
    'Sulawesi Tenggara': ['Kab. Bombana', 'Kab. Buton', 'Kab. Buton Selatan', 'Kab. Buton Tengah', 'Kab. Buton Utara', 'Kab. Kolaka', 'Kab. Kolaka Timur', 'Kab. Kolaka Utara', 'Kab. Konawe', 'Kab. Konawe Kepulauan', 'Kab. Konawe Selatan', 'Kab. Konawe Utara', 'Kab. Muna', 'Kab. Muna Barat', 'Kab. Wakatobi', 'Kota Baubau', 'Kota Kendari'],
    'Gorontalo': ['Kab. Boalemo', 'Kab. Bone Bolango', 'Kab. Gorontalo', 'Kab. Gorontalo Utara', 'Kab. Pohuwato', 'Kota Gorontalo'],
    'Sulawesi Barat': ['Kab. Majene', 'Kab. Mamasa', 'Kab. Mamuju', 'Kab. Mamuju Tengah', 'Kab. Mamuju Utara', 'Kab. Polewali Mandar'],
    'Maluku': ['Kab. Buru', 'Kab. Buru Selatan', 'Kab. Kepulauan Aru', 'Kab. Maluku Barat Daya', 'Kab. Maluku Tengah', 'Kab. Maluku Tenggara', 'Kab. Maluku Tenggara Barat', 'Kab. Seram Bagian Barat', 'Kab. Seram Bagian Timur', 'Kota Ambon', 'Kota Tual'],
    'Maluku Utara': ['Kab. Halmahera Barat', 'Kab. Halmahera Selatan', 'Kab. Halmahera Tengah', 'Kab. Halmahera Timur', 'Kab. Halmahera Utara', 'Kab. Kepulauan Sula', 'Kab. Pulau Morotai', 'Kab. Pulau Taliabu', 'Kota Ternate', 'Kota Tidore Kepulauan'],
    'Papua': ['Kab. Asmat', 'Kab. Biak Numfor', 'Kab. Boven Digoel', 'Kab. Deiyai', 'Kab. Dogiyai', 'Kab. Intan Jaya', 'Kab. Jayapura', 'Kab. Jayawijaya', 'Kab. Keerom', 'Kab. Kepulauan Yapen', 'Kab. Lanny Jaya', 'Kab. Mamberamo Raya', 'Kab. Mamberamo Tengah', 'Kab. Mappi', 'Kab. Merauke', 'Kab. Mimika', 'Kab. Nabire', 'Kab. Nduga', 'Kab. Paniai', 'Kab. Pegunungan Bintang', 'Kab. Puncak', 'Kab. Puncak Jaya', 'Kab. Sarmi', 'Kab. Supiori', 'Kab. Tolikara', 'Kab. Waropen', 'Kab. Yahukimo', 'Kab. Yalimo', 'Kota Jayapura'],
    'Papua Barat': ['Kab. Fakfak', 'Kab. Kaimana', 'Kab. Manokwari', 'Kab. Manokwari Selatan', 'Kab. Maybrat', 'Kab. Pegunungan Arfak', 'Kab. Raja Ampat', 'Kab. Sorong', 'Kab. Sorong Selatan', 'Kab. Tambrauw', 'Kab. Teluk Bintuni', 'Kab. Teluk Wondama', 'Kota Sorong'],
    'Aceh': ['Kab. Aceh Barat', 'Kab. Aceh Barat Daya', 'Kab. Aceh Besar', 'Kab. Aceh Jaya', 'Kab. Aceh Selatan', 'Kab. Aceh Singkil', 'Kab. Aceh Tamiang', 'Kab. Aceh Tengah', 'Kab. Aceh Tenggara', 'Kab. Aceh Timur', 'Kab. Aceh Utara', 'Kab. Bener Meriah', 'Kab. Bireuen', 'Kab. Gayo Lues', 'Kab. Nagan Raya', 'Kab. Pidie', 'Kab. Pidie Jaya', 'Kab. Simeulue', 'Kota Banda Aceh', 'Kota Langsa', 'Kota Lhokseumawe', 'Kota Sabang', 'Kota Subulussalam'],
    'Riau': ['Kab. Bengkalis', 'Kab. Indragiri Hilir', 'Kab. Indragiri Hulu', 'Kab. Kampar', 'Kab. Kepulauan Meranti', 'Kab. Kuantan Singingi', 'Kab. Pelalawan', 'Kab. Rokan Hilir', 'Kab. Rokan Hulu', 'Kab. Siak', 'Kota Dumai', 'Kota Pekanbaru'],
    'Kepulauan Riau': ['Kab. Bintan', 'Kab. Karimun', 'Kab. Kepulauan Anambas', 'Kab. Lingga', 'Kab. Natuna', 'Kota Batam', 'Kota Tanjung Pinang'],
    'Jambi': ['Kab. Batang Hari', 'Kab. Bungo', 'Kab. Kerinci', 'Kab. Merangin', 'Kab. Muaro Jambi', 'Kab. Sarolangun', 'Kab. Tanjung Jabung Barat', 'Kab. Tanjung Jabung Timur', 'Kab. Tebo', 'Kota Jambi', 'Kota Sungai Penuh'],
    'Bengkulu': ['Kab. Bengkulu Selatan', 'Kab. Bengkulu Tengah', 'Kab. Bengkulu Utara', 'Kab. Kaur', 'Kab. Kepahiang', 'Kab. Lebong', 'Kab. Mukomuko', 'Kab. Rejang Lebong', 'Kab. Seluma', 'Kota Bengkulu'],
    'Bangka Belitung': ['Kab. Bangka', 'Kab. Bangka Barat', 'Kab. Bangka Selatan', 'Kab. Bangka Tengah', 'Kab. Belitung', 'Kab. Belitung Timur', 'Kota Pangkal Pinang'],
    'Nusa Tenggara Barat': ['Kab. Bima', 'Kab. Dompu', 'Kab. Lombok Barat', 'Kab. Lombok Tengah', 'Kab. Lombok Timur', 'Kab. Lombok Utara', 'Kab. Sumbawa', 'Kab. Sumbawa Barat', 'Kota Bima', 'Kota Mataram'],
    'Nusa Tenggara Timur': ['Kab. Alor', 'Kab. Belu', 'Kab. Ende', 'Kab. Flores Timur', 'Kab. Kupang', 'Kab. Lembata', 'Kab. Malaka', 'Kab. Manggarai', 'Kab. Manggarai Barat', 'Kab. Manggarai Timur', 'Kab. Nagekeo', 'Kab. Ngada', 'Kab. Rote Ndao', 'Kab. Sabu Raijua', 'Kab. Sikka', 'Kab. Sumba Barat', 'Kab. Sumba Barat Daya', 'Kab. Sumba Tengah', 'Kab. Sumba Timur', 'Kab. Timor Tengah Selatan', 'Kab. Timor Tengah Utara', 'Kota Kupang']
  };

  const provinsiList = Object.keys(dataWilayah).sort();

  // Generate atau ambil User ID dari storage
  useEffect(() => {
    const initUser = async () => {
      try {
        const storedUserId = await window.storage.get('current_user_id', false);
        if (storedUserId) {
          setUserId(storedUserId.value);
        } else {
          // Generate ID user baru
          const newUserId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
          await window.storage.set('current_user_id', newUserId, false);
          setUserId(newUserId);
        }
      } catch (error) {
        // Jika error, user belum login/register
        console.log('User belum terdaftar');
      }
    };
    initUser();
  }, []);

  // Load riwayat pembayaran dari storage
  useEffect(() => {
    const loadRiwayat = async () => {
      if (!userId) return;
      
      setIsLoading(true);
      try {
        const result = await window.storage.get(`riwayat_${userId}`, false);
        if (result && result.value) {
          const data = JSON.parse(result.value);
          setRiwayatPembayaran(data);
        }
      } catch (error) {
        console.log('Belum ada riwayat pembayaran');
        setRiwayatPembayaran([]);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadRiwayat();
  }, [userId]);

  // Simpan riwayat ke storage
  const saveRiwayat = async (newRiwayat) => {
    if (!userId) return;
    
    try {
      await window.storage.set(`riwayat_${userId}`, JSON.stringify(newRiwayat), false);
    } catch (error) {
      console.error('Gagal menyimpan riwayat:', error);
    }
  };

  // Reset form ketika ganti pajak
  const resetForm = () => {
    setPbbType('individu');
    setNomorKolektif('');
    setNomorBilling('');
    setNomorBPHTB('');
    setNop('');
    setTahunPajak(new Date().getFullYear().toString());
    setTagihanData(null);
    setShowPaymentLink(false);
    setPaymentLink('');
    setSelectedProvinsi('');
    setSelectedKabupaten('');
  };

  // Fungsi cek tagihan (simulasi - nanti bisa diganti dengan API real)
  const handleCekTagihan = async (e) => {
  e.preventDefault();

  if (!selectedProvinsi || !selectedKabupaten) {
    alert('Silakan pilih Provinsi dan Kabupaten/Kota terlebih dahulu');
    return;
  }

  setIsCheckingTagihan(true);

  try {
    const payload = {
      jenis_pajak: selectedPajak.id,
      tipe_pbb: selectedPajak.id === 'pbb' ? pbbType : null,
      nop: pbbType === 'individu' ? nop : null,
      nomor_kolektif: pbbType === 'kolektif' ? nomorKolektif : null,
      nomor_billing:
        selectedPajak.id === 'pbjt' || selectedPajak.id === 'lainnya'
          ? nomorBilling
          : null,
      nomor_bphtb: selectedPajak.id === 'bphtb' ? nomorBPHTB : null,
      tahun_pajak: tahunPajak,
      provinsi: selectedProvinsi,
      kabupaten: selectedKabupaten
    };

    const response = await fetch(
      'https://n8n.usearkhe.com/webhook/pajakdaerahkita',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      }
    );

const result = await response.json();

if (!result || !result.length || !result[0].data) {
  throw new Error('Tagihan tidak ditemukan');
}

const resData = result[0].data;
const detail = resData.detail;

setTagihanData({
  // wilayah
  provinsi: selectedProvinsi,
  kabupaten: selectedKabupaten,

  // identitas
  nama: detail.namaWp,
  alamat: detail.alamatOp,
  nop: detail.nop,
  tahun: detail.tahunPajak,

  // nominal
  nominal: detail.pokok,
  denda: resData.denda,
  total: resData.totalTagihan,

  // tambahan (opsional)
  jatuhTempo: resData.tanggalJatuhTempo
});

  } catch (error) {
    console.error(error);
    alert('Gagal cek tagihan, silakan coba lagi');
  } finally {
    setIsCheckingTagihan(false);
  }
};


const handleBayar = async () => {
  if (!tagihanData) {
    alert("Data tagihan belum tersedia");
    return;
  }

  try {
    // 1️⃣ simpan riwayat dulu
    simpanKeRiwayat({
      nop: tagihanData.nop,
      tahun: tagihanData.tahun,
      nama: tagihanData.nama,
      total: tagihanData.total,
      tipe: "pbb"
    });

    // 2️⃣ hit n8n untuk payment link
    const response = await fetch(
      "https://n8n.usearkhe.com/webhook/payment-link",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          nop: tagihanData.nop,
          tahun: tagihanData.tahun,
          amount: tagihanData.total,
          tipe:" pbb"
      

        })
      }
    );

    const result = await response.json();
    console.log("Payment response:", result);

    // 3️⃣ redirect ke checkout
if (result.checkoutUrl) {
  setPaymentLink(result.checkoutUrl); // ⬅️ simpan URL
  setShowPaymentLink(true);           // ⬅️ trigger UI
} else {
  alert("Link pembayaran tidak ditemukan");
}

  } catch (error) {
    console.error(error);
    alert("Gagal memproses pembayaran");
  }
};


  const simpanKeRiwayat = async () => {
    const pembayaranBaru = {
      id: 'TRX' + Date.now(),
      jenisPajak: selectedPajak.nama,
      jenisPajakId: selectedPajak.id,
      nop: pbbType === 'individu' ? nop : nomorKolektif,
      nama: tagihanData.nama,
      alamat: tagihanData.alamat,
      tahun: tahunPajak,
      nominal: tagihanData.total,
      metodePembayaran: 'Payment Gateway',
      tanggal: new Date().toISOString(),
      status: 'Berhasil'
    };

    const riwayatBaru = [pembayaranBaru, ...riwayatPembayaran];
    setRiwayatPembayaran(riwayatBaru);
    await saveRiwayat(riwayatBaru);

    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
    }, 2500);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const hapusRiwayat = async (id) => {
    const riwayatBaru = riwayatPembayaran.filter(r => r.id !== id);
    setRiwayatPembayaran(riwayatBaru);
    await saveRiwayat(riwayatBaru);
  };

  const hapusSemuaRiwayat = async () => {
    if (window.confirm('Apakah Anda yakin ingin menghapus semua riwayat pembayaran?')) {
      setRiwayatPembayaran([]);
      await saveRiwayat([]);
    }
  };

  const formatRupiah = (angka) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(angka);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-slate-800 via-slate-900 to-indigo-950 text-white shadow-2xl sticky top-0 z-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-gradient-to-br from-blue-400 to-indigo-500 p-3 rounded-2xl shadow-lg transform hover:scale-105 transition-transform duration-300">
                <Receipt className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Pajak Daerah<span className="text-blue-400">Kita</span>
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 mt-0.5">Pembayaran Pajak Mudah untuk Seluruh Indonesia</p>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-2 bg-slate-700/50 px-4 py-2 rounded-full">
              <User className="w-4 h-4 text-blue-300" />
              <span className="text-sm font-medium">
                {userId ? `ID: ${userId.slice(-8)}` : 'Portal Publik'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200 shadow-sm sticky top-[88px] z-40">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1 overflow-x-auto">
            {[
              { id: 'beranda', label: 'Beranda', icon: Home },
              { id: 'bayar', label: 'Bayar Pajak', icon: CreditCard },
              { id: 'riwayat', label: 'Riwayat', icon: Receipt }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id !== 'bayar') setSelectedPajak(null);
                }}
                className={`flex items-center space-x-2 px-5 py-4 font-semibold text-sm transition-all duration-300 whitespace-nowrap border-b-3 ${
                  activeTab === tab.id
                    ? 'text-indigo-600 border-indigo-600 bg-indigo-50/50'
                    : 'text-slate-600 border-transparent hover:text-indigo-500 hover:bg-slate-50'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success Modal */}
        {showSuccess && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
            <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center transform animate-in zoom-in-95 duration-500">
              <div className="bg-gradient-to-br from-green-400 to-emerald-500 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                <CheckCircle className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-3">Pembayaran Berhasil!</h3>
              <p className="text-slate-600 mb-2">Transaksi pajak Anda telah diproses</p>
              <p className="text-sm text-slate-500">Bukti pembayaran telah dikirim ke email Anda</p>
            </div>
          </div>
        )}

        {/* Beranda */}
        {activeTab === 'beranda' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="bg-gradient-to-br from-indigo-600 via-blue-600 to-purple-700 rounded-3xl shadow-2xl p-8 sm:p-10 text-white overflow-hidden relative">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/20 rounded-full -ml-24 -mb-24 blur-2xl"></div>
              <div className="relative z-10">
                <h2 className="text-3xl sm:text-4xl font-bold mb-3">Selamat Datang di Pajak Daerah Kita</h2>
                <p className="text-lg text-blue-100 mb-6">Bayar pajak dengan mudah, cepat, dan aman kapan saja, di mana saja</p>
                <button 
                  onClick={() => setActiveTab('bayar')}
                  className="bg-white text-indigo-600 px-8 py-3.5 rounded-xl font-bold shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 flex items-center space-x-2"
                >
                  <CreditCard className="w-5 h-5" />
                  <span>Bayar Sekarang</span>
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-bold text-slate-800 mb-6 flex items-center">
                <div className="w-1.5 h-8 bg-gradient-to-b from-indigo-600 to-purple-600 rounded-full mr-3"></div>
                Jenis Pajak yang Tersedia
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {jenisPajak.map((pajak, idx) => (
                  <div 
                    key={pajak.id}
                    className={`bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden border-2 ${pajak.borderColor} transform hover:-translate-y-2 cursor-pointer animate-in fade-in slide-in-from-bottom-8 fill-mode-both`}
                    style={{ animationDelay: `${idx * 100}ms` }}
                    onClick={() => {
                      setActiveTab('bayar');
                      setSelectedPajak(pajak);
                    }}
                  >
                    <div className={`h-2 bg-gradient-to-r ${pajak.color}`}></div>
                    <div className="p-6">
                      <div className="flex items-start space-x-4">
                        <div className={`${pajak.bgColor} p-4 rounded-2xl`}>
                          <pajak.icon className={`w-8 h-8 text-${pajak.color.split('-')[1]}-600`} />
                        </div>
                        <div className="flex-1">
                          <h4 className="text-lg font-bold text-slate-800 mb-2">{pajak.nama}</h4>
                          <p className="text-sm text-slate-600 leading-relaxed">{pajak.deskripsi}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200 rounded-2xl p-6 flex items-start space-x-4">
              <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-bold text-amber-900 mb-2">Informasi Penting</h4>
                <p className="text-sm text-amber-800 leading-relaxed mb-2">
                  Pastikan data yang Anda masukkan sesuai dengan Nomor Objek Pajak (NOP) yang tertera pada SPPT/STPD Anda. Simpan bukti pembayaran untuk keperluan administrasi.
                </p>
                <p className="text-sm text-amber-800 leading-relaxed">
                  <strong>Data Pribadi:</strong> Riwayat pembayaran Anda tersimpan secara lokal di perangkat Anda. Data bersifat pribadi dan hanya dapat diakses oleh Anda.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Bayar Pajak */}
        {activeTab === 'bayar' && (
          <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
            {!selectedPajak ? (
              <div>
                <h2 className="text-3xl font-bold text-slate-800 mb-2">Pilih Jenis Pajak</h2>
                <p className="text-slate-600 mb-8">Silakan pilih jenis pajak yang ingin Anda bayarkan</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {jenisPajak.map((pajak, idx) => (
                    <button
                      key={pajak.id}
                      onClick={() => setSelectedPajak(pajak)}
                      className={`bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden border-2 ${pajak.borderColor} text-left transform hover:-translate-y-2 animate-in fade-in slide-in-from-bottom-8 fill-mode-both`}
                      style={{ animationDelay: `${idx * 100}ms` }}
                    >
                      <div className={`h-2 bg-gradient-to-r ${pajak.color}`}></div>
                      <div className="p-6">
                        <div className="flex items-start space-x-4">
                          <div className={`${pajak.bgColor} p-4 rounded-2xl`}>
                            <pajak.icon className="w-8 h-8" />
                          </div>
                          <div className="flex-1">
                            <h4 className="text-lg font-bold text-slate-800 mb-2">{pajak.nama}</h4>
                            <p className="text-sm text-slate-600">{pajak.deskripsi}</p>
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
                <div className={`bg-gradient-to-r ${selectedPajak.color} p-6 text-white`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="bg-white/20 backdrop-blur-sm p-3 rounded-2xl">
                        <selectedPajak.icon className="w-8 h-8" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold">{selectedPajak.nama}</h2>
                        <p className="text-sm text-white/80 mt-1">{selectedPajak.deskripsi}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedPajak(null);
                        resetForm();
                      }}
                      className="bg-white/20 hover:bg-white/30 backdrop-blur-sm px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300"
                    >
                      Ganti
                    </button>
                  </div>
                </div>

                <div className="p-8">
                  {!tagihanData ? (
                    // Form Input Nomor
                    <form onSubmit={handleCekTagihan} className="space-y-6">
                      <div>
                        <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
                          <FileText className="w-5 h-5 mr-2 text-indigo-600" />
                          Masukkan Data Pembayaran
                        </h3>

                        {/* Pilihan Wilayah */}
                        <div className="space-y-5 mb-6 bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-2xl border-2 border-blue-200">
                          <div className="flex items-center space-x-2 mb-4">
                            <Home className="w-5 h-5 text-indigo-600" />
                            <h4 className="font-bold text-slate-800">Pilih Wilayah</h4>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Provinsi <span className="text-red-500">*</span>
                              </label>
                              <select
                                value={selectedProvinsi}
                                onChange={(e) => {
                                  setSelectedProvinsi(e.target.value);
                                  setSelectedKabupaten(''); // Reset kabupaten ketika ganti provinsi
                                }}
                                required
                                className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition-all duration-300 bg-white"
                              >
                                <option value="">-- Pilih Provinsi --</option>
                                {provinsiList.map((prov) => (
                                  <option key={prov} value={prov}>{prov}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Kabupaten/Kota <span className="text-red-500">*</span>
                              </label>
                              <select
                                value={selectedKabupaten}
                                onChange={(e) => setSelectedKabupaten(e.target.value)}
                                required
                                disabled={!selectedProvinsi}
                                className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition-all duration-300 bg-white disabled:bg-slate-100 disabled:cursor-not-allowed"
                              >
                                <option value="">-- Pilih Kabupaten/Kota --</option>
                                {selectedProvinsi && dataWilayah[selectedProvinsi]?.map((kab) => (
                                  <option key={kab} value={kab}>{kab}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>

                        {/* Form untuk PBB */}
                        {selectedPajak.id === 'pbb' && (
                          <div className="space-y-5">
                            <div className="bg-slate-50 rounded-xl p-4 border-2 border-slate-200">
                              <label className="block text-sm font-semibold text-slate-700 mb-3">
                                Tipe Pembayaran
                              </label>
                              <div className="grid grid-cols-2 gap-3">
                                <button
                                  type="button"
                                  onClick={() => setPbbType('individu')}
                                  className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                                    pbbType === 'individu'
                                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700 font-bold'
                                      : 'border-slate-200 hover:border-indigo-300'
                                  }`}
                                >
                                  <div className="text-center">
                                    <User className="w-6 h-6 mx-auto mb-2" />
                                    <p className="font-semibold">Individu</p>
                                  </div>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPbbType('kolektif')}
                                  className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                                    pbbType === 'kolektif'
                                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700 font-bold'
                                      : 'border-slate-200 hover:border-indigo-300'
                                  }`}
                                >
                                  <div className="text-center">
                                    <Briefcase className="w-6 h-6 mx-auto mb-2" />
                                    <p className="font-semibold">Kolektif</p>
                                  </div>
                                </button>
                              </div>
                            </div>

                            {pbbType === 'individu' ? (
                              <div className="space-y-5">
                                <div>
                                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                                    Nomor Objek Pajak (NOP)
                                  </label>
                                  <input
                                    type="text"
                                    value={nop}
                                    onChange={(e) => setNop(e.target.value)}
                                    required
                                    placeholder="Contoh: 32.01.123.456.789.0123.4"
                                    className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition-all duration-300"
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                                    Tahun Pajak
                                  </label>
                                  <input
                                    type="text"
                                    value={tahunPajak}
                                    onChange={(e) => setTahunPajak(e.target.value)}
                                    required
                                    placeholder="2024"
                                    className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition-all duration-300"
                                  />
                                </div>
                              </div>
                            ) : (
                              <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">
                                  Nomor Kolektif
                                </label>
                                <input
                                  type="text"
                                  value={nomorKolektif}
                                  onChange={(e) => setNomorKolektif(e.target.value)}
                                  required
                                  placeholder="Contoh: KLK-2024-001234"
                                  className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition-all duration-300"
                                />
                              </div>
                            )}
                          </div>
                        )}

                        {/* Form untuk BPHTB */}
                        {selectedPajak.id === 'bphtb' && (
                          <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                              Nomor BPHTB
                            </label>
                            <input
                              type="text"
                              value={nomorBPHTB}
                              onChange={(e) => setNomorBPHTB(e.target.value)}
                              required
                              placeholder="Contoh: BPHTB-2024-987654"
                              className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition-all duration-300"
                            />
                          </div>
                        )}

                        {/* Form untuk PBJT */}
                        {selectedPajak.id === 'pbjt' && (
                          <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                              Nomor Billing
                            </label>
                            <input
                              type="text"
                              value={nomorBilling}
                              onChange={(e) => setNomorBilling(e.target.value)}
                              required
                              placeholder="Contoh: BILL-2024-456789"
                              className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition-all duration-300"
                            />
                          </div>
                        )}

                        {/* Form untuk Pajak Lainnya */}
                        {selectedPajak.id === 'lainnya' && (
                          <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                              Nomor Billing
                            </label>
                            <input
                              type="text"
                              value={nomorBilling}
                              onChange={(e) => setNomorBilling(e.target.value)}
                              required
                              placeholder="Contoh: BILL-2024-123456"
                              className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition-all duration-300"
                            />
                          </div>
                        )}
                      </div>

                      <div className="pt-4">
                        <button
                          type="submit"
                          disabled={isCheckingTagihan}
                          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-xl font-bold text-lg shadow-xl hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 flex items-center justify-center space-x-3 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isCheckingTagihan ? (
                            <>
                              <div className="animate-spin w-6 h-6 border-3 border-white border-t-transparent rounded-full"></div>
                              <span>Mengecek Tagihan...</span>
                            </>
                          ) : (
                            <>
                              <FileText className="w-6 h-6" />
                              <span>Cek Tagihan</span>
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  ) : (
                    // Tampilan Data Tagihan
                    <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
                      <div>
                        <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
                          <Receipt className="w-5 h-5 mr-2 text-indigo-600" />
                          Detail Tagihan
                        </h3>

                        <div className="bg-gradient-to-br from-slate-50 to-blue-50 border-2 border-slate-200 rounded-2xl p-6 space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="sm:col-span-2 bg-indigo-50 border-2 border-indigo-200 rounded-xl p-4">
                              <p className="text-sm text-indigo-700 font-medium mb-2">📍 Wilayah</p>
                              <p className="text-base font-bold text-indigo-900">{tagihanData.kabupaten}, {tagihanData.provinsi}</p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-600 font-medium mb-1">Nama Wajib Pajak</p>
                              <p className="text-base font-bold text-slate-800">{tagihanData.nama}</p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-600 font-medium mb-1">
                                {selectedPajak.id === 'pbb' && pbbType === 'individu' && 'NOP'}
                                {selectedPajak.id === 'pbb' && pbbType === 'kolektif' && 'Nomor Kolektif'}
                                {selectedPajak.id === 'bphtb' && 'Nomor BPHTB'}
                                {(selectedPajak.id === 'pbjt' || selectedPajak.id === 'lainnya') && 'Nomor Billing'}
                              </p>
                              <p className="text-base font-bold text-slate-800">
                                {tagihanData.nop || tagihanData.nomorKolektif || tagihanData.nomorBPHTB || tagihanData.nomorBilling}
                              </p>
                            </div>
                            <div className="sm:col-span-2">
                              <p className="text-sm text-slate-600 font-medium mb-1">Alamat Objek Pajak</p>
                              <p className="text-base font-bold text-slate-800">{tagihanData.alamat}</p>
                            </div>
                            {selectedPajak.id === 'pbb' && (
                              <div>
                                <p className="text-sm text-slate-600 font-medium mb-1">Tahun Pajak</p>
                                <p className="text-base font-bold text-slate-800">{tagihanData.tahun}</p>
                              </div>
                            )}
                          </div>

                          <div className="border-t-2 border-slate-300 pt-4 mt-4">
                            <div className="space-y-3">
                              <div className="flex justify-between items-center">
                                <p className="text-slate-700 font-medium">Pokok Pajak</p>
                                <p className="text-lg font-bold text-slate-800">{formatRupiah(tagihanData.nominal)}</p>
                              </div>
                              <div className="flex justify-between items-center">
                                <p className="text-slate-700 font-medium">Denda</p>
                                <p className="text-lg font-bold text-red-600">{formatRupiah(tagihanData.denda)}</p>
                              </div>
                              <div className="border-t-2 border-slate-300 pt-3 mt-3">
                                <div className="flex justify-between items-center">
                                  <p className="text-xl font-bold text-slate-800">Total Pembayaran</p>
                                  <p className="text-3xl font-bold text-indigo-600">{formatRupiah(tagihanData.total)}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {!showPaymentLink ? (
                        <div className="flex space-x-3">
                          <button
                            onClick={() => {
                              setTagihanData(null);
                              resetForm();
                            }}
                            className="flex-1 bg-slate-100 text-slate-700 py-4 rounded-xl font-bold text-lg hover:bg-slate-200 transition-all duration-300"
                          >
                            Batal
                          </button>
                          <button
                            onClick={handleBayar}
                            className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 rounded-xl font-bold text-lg shadow-xl hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 flex items-center justify-center space-x-3"
                          >
                            <CreditCard className="w-6 h-6" />
                            <span>Bayar Sekarang</span>
                          </button>
                        </div>
                      ) : (
                        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl p-6 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                          <div className="flex items-center space-x-3 mb-4">
                            <CheckCircle className="w-8 h-8 text-green-600" />
                            <div>
                              <h4 className="font-bold text-green-900 text-lg">Link Pembayaran Berhasil Dibuat</h4>
                              <p className="text-sm text-green-700">Silakan klik link di bawah untuk melanjutkan pembayaran</p>
                            </div>
                          </div>
                          
                          <div className="bg-white rounded-xl p-4 border-2 border-green-200">
                            <p className="text-xs text-slate-500 mb-2 font-semibold">Link Pembayaran:</p>
                            <a
                              href={paymentLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-indigo-600 hover:text-indigo-700 font-mono text-sm break-all underline"
                            >
                              {paymentLink}
                            </a>
                          </div>

                          <button
                            onClick={() => window.open(paymentLink, '_blank')}
                            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-xl font-bold text-lg shadow-xl hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 flex items-center justify-center space-x-3"
                          >
                            <CreditCard className="w-6 h-6" />
                            <span>Buka Link Pembayaran</span>
                          </button>

                          <p className="text-xs text-center text-slate-500 mt-4">
                            Transaksi Anda akan disimpan ke riwayat secara otomatis
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Riwayat */}
        {activeTab === 'riwayat' && (
          <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-slate-800 mb-2">Riwayat Pembayaran</h2>
                <p className="text-slate-600">Daftar transaksi pembayaran pajak Anda</p>
              </div>
              {riwayatPembayaran.length > 0 && (
                <button
                  onClick={hapusSemuaRiwayat}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all duration-300 border-2 border-red-200"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="font-semibold text-sm">Hapus Semua</span>
                </button>
              )}
            </div>
            
            {isLoading ? (
              <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
                <div className="animate-spin w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-slate-600">Memuat riwayat pembayaran...</p>
              </div>
            ) : riwayatPembayaran.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
                <div className="bg-slate-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Receipt className="w-10 h-10 text-slate-400" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Belum Ada Riwayat</h3>
                <p className="text-slate-600 mb-6">Anda belum melakukan pembayaran pajak</p>
                <button
                  onClick={() => setActiveTab('bayar')}
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
                >
                  Bayar Pajak Sekarang
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl p-5">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                    <div>
                      <p className="font-bold text-green-900">Total Pembayaran Berhasil</p>
                      <p className="text-2xl font-bold text-green-600">{riwayatPembayaran.length} Transaksi</p>
                    </div>
                  </div>
                </div>

                {riwayatPembayaran.map((item, idx) => {
                  const pajak = jenisPajak.find(p => p.id === item.jenisPajakId);
                  const PajakIcon = pajak?.icon || Receipt;
                  
                  return (
                    <div 
                      key={item.id}
                      className={`bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-500 overflow-hidden border-2 ${pajak?.borderColor || 'border-slate-200'} animate-in fade-in slide-in-from-bottom-4 fill-mode-both`}
                      style={{ animationDelay: `${idx * 50}ms` }}
                    >
                      <div className={`h-2 bg-gradient-to-r ${pajak?.color || 'from-slate-500 to-slate-600'}`}></div>
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-start space-x-4 flex-1">
                            <div className={`${pajak?.bgColor || 'bg-slate-100'} p-3 rounded-xl`}>
                              <PajakIcon className="w-6 h-6" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-1">
                                <h4 className="text-lg font-bold text-slate-800">{item.jenisPajak}</h4>
                                <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full">
                                  {item.status}
                                </span>
                              </div>
                              <p className="text-sm text-slate-500 mb-3">ID: {item.id}</p>
                              
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                                <div>
                                  <p className="text-slate-500 font-medium">Nama Wajib Pajak</p>
                                  <p className="font-semibold text-slate-800">{item.nama}</p>
                                </div>
                                <div>
                                  <p className="text-slate-500 font-medium">NOP/NPWPD</p>
                                  <p className="font-semibold text-slate-800">{item.nop}</p>
                                </div>
                                <div>
                                  <p className="text-slate-500 font-medium">Tahun Pajak</p>
                                  <p className="font-semibold text-slate-800">{item.tahun}</p>
                                </div>
                                <div>
                                  <p className="text-slate-500 font-medium">Metode Pembayaran</p>
                                  <p className="font-semibold text-slate-800">{item.metodePembayaran}</p>
                                </div>
                                <div>
                                  <p className="text-slate-500 font-medium">Tanggal Pembayaran</p>
                                  <p className="font-semibold text-slate-800">
                                    {new Date(item.tanggal).toLocaleDateString('id-ID', {
                                      day: 'numeric',
                                      month: 'long',
                                      year: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-slate-500 font-medium">Total Pembayaran</p>
                                  <p className="text-xl font-bold text-indigo-600">{formatRupiah(item.nominal)}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          <button
                            onClick={() => hapusRiwayat(item.id)}
                            className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all duration-300"
                            title="Hapus riwayat"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>

                        <div className="flex items-center space-x-3 pt-4 border-t border-slate-200">
                          <button className="flex-1 bg-indigo-50 text-indigo-600 py-2.5 rounded-xl font-semibold hover:bg-indigo-100 transition-all duration-300 flex items-center justify-center space-x-2">
                            <Download className="w-4 h-4" />
                            <span>Unduh Bukti</span>
                          </button>
                          <button className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl font-semibold hover:bg-slate-200 transition-all duration-300 flex items-center justify-center space-x-2">
                            <Receipt className="w-4 h-4" />
                            <span>Lihat Detail</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-white mt-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p className="text-slate-400 text-sm">
              © 2026 Pajak Daerah Kita. Pembayaran Pajak Mudah untuk Seluruh Indonesia
            </p>
            <p className="text-slate-500 text-xs mt-2">
              Cileungsir, West Java, Indonesia
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}