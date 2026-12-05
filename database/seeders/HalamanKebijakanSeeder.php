<?php

namespace Database\Seeders;

use App\Models\Pengaturan;
use App\Services\RefundService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class HalamanKebijakanSeeder extends Seeder
{
    public function run(): void
    {
        foreach ($this->halaman() as $slug => [$judul, $isi]) {
            if (Pengaturan::whereKey('halaman.'.$slug)->exists()) {
                $this->command?->warn("Dilewati (sudah ada): {$slug}");

                continue;
            }
            $deskripsi = Str::limit((string) preg_replace('/\s+/', ' ', explode("\n\n", trim($isi))[0]), 150, '');
            Pengaturan::simpan('halaman.'.$slug, [
                'judul' => $judul, 'isi' => trim($isi),
                'judul_seo' => $judul.' - PT SinergiWarna', 'deskripsi_seo' => $deskripsi, 'aktif' => true,
            ], 'halaman');
            $this->command?->info("Dibuat: {$slug}");
        }
    }

    private function halaman(): array
    {
        $t = (array) Pengaturan::ambil('toko', []);
        $ambil = fn (string $k, string $d) => filled($t[$k] ?? null) ? (string) $t[$k] : $d;
        $nama = 'PT SinergiWarna';
        $email = $ambil('email', '[isi email di Admin > Pengaturan]');
        $wa = $ambil('whatsapp', '[isi WhatsApp di Admin > Pengaturan]');
        $telp = $ambil('telepon', '-');
        $alamat = $ambil('alamat', '[isi alamat di Admin > Pengaturan]');
        $kontak = "Email: {$email}\nWhatsApp: {$wa}\nTelepon: {$telp}\nAlamat: {$alamat}";
        $tgl = now()->locale('id')->isoFormat('D MMMM YYYY');
        $jam = RefundService::BATAS_JAM;

        return [
            'tentang-kami' => ['Tentang Kami', <<<TXT
{$nama} adalah toko cat online dengan semangat "Maju Bersama". Kami melayani penjualan cat dan perlengkapan pengecatan yang dapat dipesan langsung dari HP: pilih produk, warna, dan ukuran kemasan, bayar dengan metode favorit Anda, lalu pantau pesanan sampai tiba.

Setiap varian produk kami lengkapi dengan kode warna agar pembeli dan penjual tidak keliru memilih warna.

1. HUBUNGI KAMI
{$kontak}
TXT],

            'syarat-dan-ketentuan' => ['Syarat dan Ketentuan', <<<TXT
Terakhir diperbarui: {$tgl}

1. PENDAHULUAN
Dengan mengakses dan menggunakan situs/aplikasi {$nama} ("Toko"), Anda menyetujui Syarat dan Ketentuan ini. Jika Anda tidak setuju, mohon hentikan penggunaan Toko.

2. AKUN PENGGUNA
Anda wajib memberikan data yang benar, menjaga kerahasiaan kata sandi, dan bertanggung jawab atas seluruh aktivitas di akun Anda. Toko berhak menonaktifkan akun yang melanggar ketentuan atau terindikasi melakukan kecurangan.

3. PRODUK DAN HARGA
Deskripsi, foto, dan kode warna produk adalah acuan terbaik kami. Tampilan warna pada layar dapat berbeda dari warna asli karena pengaturan layar, pencahayaan, dan jenis permukaan yang dicat. Harga dinyatakan dalam Rupiah sesuai yang tertera pada halaman produk saat pesanan dibuat. Stok terbatas dan stok baru dipastikan setelah pembayaran diterima. Toko berhak membatalkan pesanan apabila terdapat kesalahan harga atau stok yang nyata, dan dana yang sudah dibayar dikembalikan penuh.

4. PEMESANAN DAN PEMBAYARAN
Pesanan dibuat setelah Anda menyelesaikan checkout. Pembayaran diproses melalui payment gateway Tripay. Pesanan yang tidak dibayar sebelum batas waktu yang tertera akan kedaluwarsa otomatis. Penggunaan voucher tunduk pada syarat yang tertera pada voucher tersebut.

5. PENGIRIMAN
Ketentuan pengiriman diatur dalam halaman Pengiriman.

6. PEMBATALAN, PENGEMBALIAN, DAN REFUND
Ketentuan diatur dalam halaman Pembatalan dan Pengembalian, termasuk syarat bukti video unboxing dan foto untuk klaim.

7. PENGGUNAAN YANG DILARANG
Anda dilarang memberikan data atau bukti klaim yang palsu, memanipulasi harga atau voucher, mengganggu atau meretas sistem, serta menggunakan Toko untuk tujuan melanggar hukum. Pelanggaran dapat berakibat pembatalan pesanan, penolakan klaim, dan penonaktifan akun.

8. HAK KEKAYAAN INTELEKTUAL
Seluruh konten Toko (logo, teks, tampilan) adalah milik {$nama}. Merek dan gambar produk adalah milik pemegang mereknya masing-masing.

9. BATASAN TANGGUNG JAWAB
Toko tidak bertanggung jawab atas keterlambatan atau kehilangan yang sepenuhnya berada di luar kendali Toko, serta kerugian tidak langsung. Pembeli bertanggung jawab menggunakan produk sesuai petunjuk pemakaian dari produsen.

10. PERUBAHAN KETENTUAN
Toko dapat memperbarui Syarat dan Ketentuan sewaktu-waktu. Perubahan berlaku sejak dipublikasikan di halaman ini.

11. HUKUM YANG BERLAKU
Syarat dan Ketentuan ini tunduk pada hukum Republik Indonesia. Perselisihan diselesaikan terlebih dahulu secara musyawarah, dan apabila tidak tercapai, melalui pengadilan yang berwenang.

12. KONTAK
{$kontak}
TXT],

            'kebijakan-privasi' => ['Kebijakan Privasi', <<<TXT
Terakhir diperbarui: {$tgl}

{$nama} menghargai privasi Anda dan memproses data pribadi sesuai peraturan perundang-undangan yang berlaku di Indonesia, termasuk Undang-Undang Pelindungan Data Pribadi.

1. DATA YANG KAMI KUMPULKAN
- Data akun: nama, email, nomor telepon, dan kata sandi (disimpan dalam bentuk terenkripsi/hash).
- Data pengiriman: nama penerima, nomor telepon, dan alamat.
- Data transaksi: daftar pesanan, nominal, metode dan status pembayaran.
- Data klaim refund: alasan, video, foto, dan data rekening/e-wallet tujuan pengembalian dana (disimpan terenkripsi).
- Data teknis: alamat IP dan log akses untuk keamanan dan pencegahan penyalahgunaan.

2. TUJUAN PENGGUNAAN
Memproses pesanan dan pembayaran, mengirim barang, menghitung ongkos kirim, memverifikasi klaim, menghubungi Anda terkait pesanan, menjaga keamanan sistem, dan memenuhi kewajiban pembukuan serta hukum.

3. PEMBAGIAN DATA
Data dibagikan seperlunya kepada: penyedia pembayaran Tripay untuk memproses pembayaran, penyedia ongkos kirim (RajaOngkir) dan jasa ekspedisi untuk pengiriman, serta pihak berwenang bila diwajibkan hukum. Kami tidak menjual data pribadi Anda.

4. KEAMANAN
Kami menerapkan pengamanan teknis yang wajar. Kami tidak menyimpan PIN, OTP, atau kredensial akun bank dan e-wallet Anda. Bukti klaim disimpan pada penyimpanan privat yang hanya dapat dibuka oleh Anda dan petugas berwenang.

5. PENYIMPANAN DATA
Data disimpan selama akun aktif dan selama diperlukan untuk kewajiban pembukuan dan hukum. Saat akun dihapus, data pribadi dianonimkan, sedangkan catatan transaksi dipertahankan sebatas kebutuhan pembukuan.

6. HAK ANDA
Anda dapat mengakses dan memperbarui data di menu Akun, meminta penghapusan akun lewat Akun > Profil saya > Hapus akun, serta menghubungi kami untuk pertanyaan atau keberatan terkait data Anda.

7. PENYIMPANAN DI PERANGKAT
Kami menyimpan isi keranjang dan preferensi tampilan di penyimpanan peramban Anda, serta cookie sesi untuk menjaga Anda tetap masuk.

8. PERUBAHAN KEBIJAKAN
Perubahan akan dipublikasikan di halaman ini.

9. KONTAK
{$kontak}
TXT],

            'pengiriman' => ['Kebijakan Pengiriman', <<<TXT
Terakhir diperbarui: {$tgl}

1. METODE PENGIRIMAN
- Ekspedisi: pilihan jasa kirim dan layanan ditampilkan saat checkout beserta tarif dan estimasi tiba.
- Kurir toko: pengantaran oleh kurir kami untuk wilayah tertentu.
- Ambil di toko: Anda mengambil pesanan langsung di alamat toko kami.

2. ONGKOS KIRIM
Ongkos kirim dihitung otomatis berdasarkan berat barang, alamat tujuan, dan layanan yang dipilih. Nominal akhir tertera sebelum Anda membayar.

3. PEMROSESAN PESANAN
Pesanan diproses setelah pembayaran terkonfirmasi, pada hari kerja, umumnya dalam 1-2 hari kerja. Nomor resi akan muncul pada halaman detail pesanan setelah barang diserahkan ke ekspedisi.

4. ESTIMASI TIBA
Estimasi tiba berasal dari jasa ekspedisi dan bukan jaminan. Keterlambatan akibat cuaca, libur nasional, atau gangguan operasional ekspedisi berada di luar kendali kami.

5. ALAMAT PENGIRIMAN
Pastikan alamat dan nomor telepon penerima benar. Kesalahan data dari pembeli yang menyebabkan barang gagal diterima dapat menimbulkan biaya pengiriman ulang.

6. PEMERIKSAAN BARANG
Mohon periksa kondisi paket saat diterima. Untuk klaim, rekam video unboxing sesuai ketentuan pada halaman Pembatalan dan Pengembalian.

7. KONTAK
{$kontak}
TXT],

            'metode-pembayaran' => ['Metode Pembayaran', <<<TXT
1. PENYEDIA PEMBAYARAN
Pembayaran diproses melalui payment gateway Tripay (PT Trijaya Digital Grup). Metode yang tersedia dapat berupa virtual account bank, QRIS, e-wallet, dan gerai retail, sesuai channel yang aktif saat checkout.

2. BIAYA LAYANAN
Beberapa metode dapat dikenakan biaya layanan. Nominal total yang harus dibayar tertera sebelum Anda membuat pesanan dan pada halaman pembayaran.

3. BATAS WAKTU
Setiap pesanan memiliki batas waktu pembayaran yang tertera pada halaman pesanan. Pesanan yang tidak dibayar sebelum batas waktu akan kedaluwarsa otomatis dan stok dilepas.

4. KONFIRMASI
Status pembayaran diperbarui otomatis setelah Tripay menerima pembayaran Anda. Anda juga dapat menekan tombol cek status pada halaman pesanan.

5. KEAMANAN
Kami tidak menyimpan PIN, OTP, atau kredensial pembayaran Anda. Lakukan pembayaran hanya melalui nomor virtual account, kode QR, atau tautan yang tampil di halaman pesanan resmi kami.

6. PEMBAYARAN BERMASALAH
Jika Anda membayar setelah batas waktu atau terjadi kendala pembayaran, hubungi kami. Apabila pesanan tidak dapat dipenuhi, dana Anda dikembalikan.

7. KONTAK
{$kontak}
TXT],

            'cara-pemesanan' => ['Cara Pemesanan', <<<'TXT'
1. PILIH PRODUK
Telusuri katalog di menu Shop, pilih warna (lihat kode warna) dan ukuran kemasan, lalu tambahkan ke keranjang.

2. PILIH BARANG YANG MAU DI-CHECKOUT
Di keranjang, centang barang yang ingin dibayar sekarang. Barang yang tidak dicentang tetap tersimpan.

3. LENGKAPI ALAMAT DAN PENGIRIMAN
Pilih atau tambah alamat, lalu pilih metode pengiriman. Ongkos kirim dihitung otomatis. Masukkan kode voucher jika ada.

4. BAYAR
Pilih metode pembayaran, buat pesanan, lalu selesaikan pembayaran sebelum batas waktu.

5. PANTAU PESANAN
Lihat status dan nomor resi di Akun > Pesanan saya.

6. TERIMA DAN PERIKSA
Periksa barang saat tiba. Jika ada masalah, ajukan klaim sesuai halaman Pembatalan dan Pengembalian.
TXT],

            'pembatalan-dan-pengembalian' => ['Pembatalan dan Pengembalian', <<<TXT
Terakhir diperbarui: {$tgl}

1. PEMBATALAN PESANAN
- Pesanan yang belum dibayar dapat dibatalkan sendiri dari halaman pesanan, atau kedaluwarsa otomatis saat batas waktu pembayaran terlewati.
- Pesanan yang sudah dibayar dan belum dikirim dapat dibatalkan dengan menghubungi kami. Dana dikembalikan sesuai ketentuan di bawah.

2. KLAIM YANG DAPAT DIAJUKAN
- Barang rusak atau cacat saat diterima.
- Salah kirim: produk, warna, kode warna, atau ukuran tidak sesuai pesanan.
- Jumlah barang kurang.
- Kemasan bocor atau segel rusak.

3. KLAIM YANG TIDAK DAPAT DITERIMA
- Salah memilih warna atau ukuran oleh pembeli, sementara barang sesuai pesanan.
- Berubah pikiran setelah kemasan dibuka.
- Cat yang sudah dibuka, dipakai, atau dicampur, kecuali terbukti salah formula/campuran dari Toko.
- Perbedaan warna yang disebabkan layar, pencahayaan, atau jenis permukaan yang dicat.
- Kerusakan akibat penyimpanan atau pemakaian yang tidak sesuai petunjuk.
- Klaim yang diajukan melewati batas waktu atau tanpa bukti lengkap.

4. BATAS WAKTU KLAIM
Klaim diajukan paling lambat {$jam} jam sejak pesanan Anda tandai Diterima. Periksa barang sebelum menekan tombol Pesanan diterima. Klaim hanya dapat diajukan satu kali untuk setiap pesanan.

5. BUKTI WAJIB
Video unboxing:
- Direkam sejak paket belum dibuka (lakban/segel masih utuh) dan label resi terlihat jelas.
- Tanpa jeda, pemotongan, atau penyuntingan, mulai dari membuka paket sampai memperlihatkan kondisi barang yang bermasalah.
- Tampilkan label produk (nama, kode warna, ukuran) serta bagian yang rusak atau kurang.
- Format MP4, MOV, atau WebM, maksimal 50 MB.
Foto detail (minimal 2, maksimal 6): label resi dan paket dari luar, kondisi kemasan luar, label produk, serta detail kerusakan atau kekurangan.
Alasan klaim wajib dijelaskan dengan jelas (minimal 20 karakter).

6. CARA MENGAJUKAN
Buka Akun > Pesanan saya > pilih pesanan > Ajukan klaim. Pilih barang yang bermasalah, isi alasan, unggah video dan foto, lalu kirim. Untuk permintaan pengembalian dana, isi data rekening atau e-wallet atas nama Anda.

7. VERIFIKASI
Tim kami memeriksa bukti paling lambat 3 hari kerja. Hasilnya: disetujui (pengembalian dana atau penukaran barang) atau ditolak disertai alasan. Statusnya dapat dilihat pada halaman klaim.

8. PENGEMBALIAN DANA
Dana dikembalikan ke rekening atau e-wallet atas nama pembeli, umumnya dalam 3-7 hari kerja setelah klaim disetujui. Nominal sesuai harga barang yang bermasalah. Ongkos kirim dikembalikan apabila kesalahan berasal dari Toko.

9. PENUKARAN BARANG
Penukaran dilakukan jika stok pengganti tersedia. Jika tidak tersedia, klaim diselesaikan dengan pengembalian dana.

10. PENYALAHGUNAAN
Bukti palsu atau manipulasi dapat berakibat penolakan klaim dan penonaktifan akun.

11. KONTAK
{$kontak}
TXT],
        ];
    }
}
