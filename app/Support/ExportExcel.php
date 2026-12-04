<?php

namespace App\Support;

use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Worksheet\PageSetup;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ExportExcel
{
    private const NAVY = '0F2A5C';

    /**
     * @param  array<int, array{0: string, 1: string}>  $info  baris info di atas tabel [label, nilai]
     * @param  array<int, array{0: string, 1: int, 2: string}>  $kolom  [judul, lebar, jenis]; jenis: teks|tengah|angka|rupiah
     * @param  iterable<array<int, mixed>>  $baris
     * @param  array<int, mixed>|null  $total  baris total (null/'' = sel kosong)
     */
    public static function unduh(string $berkas, string $judul, array $info, array $kolom, iterable $baris, ?array $total = null): StreamedResponse
    {
        $xls = new Spreadsheet;
        $ws = $xls->getActiveSheet();
        $ws->setTitle(mb_substr($judul, 0, 31));
        $n = count($kolom);
        $akhir = Coordinate::stringFromColumnIndex($n);

        $ws->setCellValueExplicit('A1', $judul, DataType::TYPE_STRING);
        $ws->mergeCells("A1:{$akhir}1");
        $ws->getStyle('A1')->getFont()->setBold(true)->setSize(15)->getColor()->setRGB(self::NAVY);
        $ws->setCellValueExplicit('A2', config('app.name').' · dicetak '.now()->format('d/m/Y H:i'), DataType::TYPE_STRING);
        $ws->mergeCells("A2:{$akhir}2");
        $ws->getStyle('A2')->getFont()->getColor()->setRGB('6B7280');

        $r = 3;
        foreach ($info as [$label, $nilai]) {
            $ws->setCellValueExplicit("A{$r}", $label, DataType::TYPE_STRING);
            $ws->getStyle("A{$r}")->getFont()->setBold(true);
            $ws->setCellValueExplicit("B{$r}", $nilai, DataType::TYPE_STRING);
            if ($n > 2) {
                $ws->mergeCells("B{$r}:{$akhir}{$r}");
            }
            $ws->getStyle("B{$r}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_LEFT);
            $r++;
        }

        // header tabel
        $h = $r + 1;
        foreach ($kolom as $i => [$jud, $lebar]) {
            $ws->setCellValueExplicit(Coordinate::stringFromColumnIndex($i + 1).$h, $jud, DataType::TYPE_STRING);
            $ws->getColumnDimensionByColumn($i + 1)->setWidth($lebar);
        }
        $ws->getStyle("A{$h}:{$akhir}{$h}")->applyFromArray([
            'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => self::NAVY]],
            'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER, 'vertical' => Alignment::VERTICAL_CENTER, 'wrapText' => true],
        ]);
        $ws->getRowDimension($h)->setRowHeight(30);

        // isi
        $row = $h;
        foreach ($baris as $b) {
            $row++;
            foreach ($kolom as $i => [, , $jenis]) {
                self::isi($ws, $i + 1, $row, $b[$i] ?? null, $jenis);
            }
            if ($row % 2 === 0) {
                $ws->getStyle("A{$row}:{$akhir}{$row}")->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setRGB('F6F8FC');
            }
        }
        $awal = $h + 1;
        $ada = $row >= $awal;

        if (! $ada) {
            $row = $awal;
            $ws->setCellValueExplicit("A{$row}", 'Tidak ada data pada periode ini.', DataType::TYPE_STRING);
            $ws->mergeCells("A{$row}:{$akhir}{$row}");
            $ws->getStyle("A{$row}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
        } else {
            foreach ($kolom as $i => [, , $jenis]) {
                $c = Coordinate::stringFromColumnIndex($i + 1);
                $rentang = $ws->getStyle("{$c}{$awal}:{$c}{$row}");
                match ($jenis) {
                    'rupiah' => $rentang->getNumberFormat()->setFormatCode('"Rp" #,##0'),
                    'angka' => $rentang->getNumberFormat()->setFormatCode('#,##0'),
                    default => null,
                };
                $rentang->getAlignment()->setHorizontal(match ($jenis) {
                    'rupiah', 'angka' => Alignment::HORIZONTAL_RIGHT,
                    'tengah' => Alignment::HORIZONTAL_CENTER,
                    default => Alignment::HORIZONTAL_LEFT,
                });
            }
            $ws->setAutoFilter("A{$h}:{$akhir}{$row}");
        }

        // baris total
        if ($total !== null && $ada) {
            $row++;
            foreach ($kolom as $i => [, , $jenis]) {
                self::isi($ws, $i + 1, $row, $total[$i] ?? null, $jenis);
                $c = Coordinate::stringFromColumnIndex($i + 1);
                if (in_array($jenis, ['rupiah', 'angka'], true)) {
                    $ws->getStyle("{$c}{$row}")->getNumberFormat()->setFormatCode($jenis === 'rupiah' ? '"Rp" #,##0' : '#,##0');
                    $ws->getStyle("{$c}{$row}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
                }
            }
            $ws->getStyle("A{$row}:{$akhir}{$row}")->applyFromArray([
                'font' => ['bold' => true],
                'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => 'E8F1FB']],
            ]);
        }

        $ws->getStyle("A{$h}:{$akhir}{$row}")->getBorders()->getAllBorders()
            ->setBorderStyle(Border::BORDER_THIN)->getColor()->setRGB('D9DEE7');
        $ws->freezePane('A'.($h + 1));
        $ws->getPageSetup()->setOrientation(PageSetup::ORIENTATION_LANDSCAPE);

        return response()->streamDownload(function () use ($xls) {
            (new Xlsx($xls))->save('php://output');
            $xls->disconnectWorksheets();
        }, $berkas, ['Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']);
    }

    private static function isi(Worksheet $ws, int $kol, int $baris, mixed $v, string $jenis): void
    {
        if ($v === null || $v === '') {
            return;
        }
        $sel = Coordinate::stringFromColumnIndex($kol).$baris;
        if ($jenis === 'rupiah' || $jenis === 'angka') {
            $ws->setCellValueExplicit($sel, (float) $v, DataType::TYPE_NUMERIC);
        } else {
            // selalu sebagai teks: kode/resi panjang tidak berubah jadi 1,2E+11 dan tidak bisa dibaca sebagai rumus
            $ws->setCellValueExplicit($sel, (string) $v, DataType::TYPE_STRING);
        }
    }
}
