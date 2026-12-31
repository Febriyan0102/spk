<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Laporan Hasil SMART — {{ $period->name }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #1e293b; }
        .header { text-align: center; margin-bottom: 16px; border-bottom: 2px solid #1d4ed8; padding-bottom: 8px; }
        .header h1 { margin: 0; font-size: 16px; color: #1e3a8a; }
        .header p { margin: 3px 0; font-size: 11px; color: #475569; }
        .meta { margin-bottom: 12px; font-size: 11px; }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; }
        th, td { border: 1px solid #cbd5e1; padding: 6px 8px; }
        th { background-color: #1d4ed8; color: #ffffff; font-weight: bold; text-align: center; }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .font-bold { font-weight: bold; }
        .footer { margin-top: 24px; text-align: right; font-size: 11px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>LAPORAN HASIL PERHITUNGAN METODE SMART</h1>
        <p>Sistem Pendukung Keputusan Penilaian Kinerja Karyawan Sales Terbaik</p>
        <p>AJB Bumiputera 1912 Wilayah Jambi</p>
    </div>

    <div class="meta">
        <strong>Periode Penilaian:</strong> {{ $period->name }} ({{ $period->start_date?->format('d/m/Y') }} - {{ $period->end_date?->format('d/m/Y') }})
        &nbsp;&nbsp;|&nbsp;&nbsp;
        <strong>Dicetak:</strong> {{ $generatedAt }}
    </div>

    <table>
        <thead>
            <tr>
                <th>Rank</th>
                <th>Kode</th>
                <th>Nama Karyawan</th>
                @foreach ($criteria as $criterion)
                    <th>{{ $criterion->code }} Utility<br>({{ $criterion->weight }}%)</th>
                @endforeach
                <th>Nilai Akhir</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($results as $row)
                <tr>
                    <td class="text-center font-bold">{{ $row['rank'] }}</td>
                    <td class="text-center">{{ $row['employee']['employee_code'] }}</td>
                    <td>{{ $row['employee']['name'] }}</td>
                    @foreach ($criteria as $criterion)
                        <td class="text-right">{{ number_format((float) $row['utilities'][$criterion->code], 2) }}</td>
                    @endforeach
                    <td class="text-right font-bold">{{ number_format((float) $row['final_score'], 4) }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <div class="footer">
        <p>Jambi, {{ now()->format('d/m/Y') }}</p>
        <br><br><br>
        <p><strong>Pimpinan Cabang</strong></p>
    </div>
</body>
</html>
