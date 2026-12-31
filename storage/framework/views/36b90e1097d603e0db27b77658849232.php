<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Laporan Hasil SMART — <?php echo e($period->name); ?></title>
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
        <strong>Periode Penilaian:</strong> <?php echo e($period->name); ?> (<?php echo e($period->start_date?->format('d/m/Y')); ?> - <?php echo e($period->end_date?->format('d/m/Y')); ?>)
        &nbsp;&nbsp;|&nbsp;&nbsp;
        <strong>Dicetak:</strong> <?php echo e($generatedAt); ?>

    </div>

    <table>
        <thead>
            <tr>
                <th>Rank</th>
                <th>Kode</th>
                <th>Nama Karyawan</th>
                <?php $__currentLoopData = $criteria; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $criterion): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                    <th><?php echo e($criterion->code); ?> Utility<br>(<?php echo e($criterion->weight); ?>%)</th>
                <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                <th>Nilai Akhir</th>
            </tr>
        </thead>
        <tbody>
            <?php $__currentLoopData = $results; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $row): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                <tr>
                    <td class="text-center font-bold"><?php echo e($row['rank']); ?></td>
                    <td class="text-center"><?php echo e($row['employee']['employee_code']); ?></td>
                    <td><?php echo e($row['employee']['name']); ?></td>
                    <?php $__currentLoopData = $criteria; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $criterion): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                        <td class="text-right"><?php echo e(number_format((float) $row['utilities'][$criterion->code], 2)); ?></td>
                    <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                    <td class="text-right font-bold"><?php echo e(number_format((float) $row['final_score'], 4)); ?></td>
                </tr>
            <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
        </tbody>
    </table>

    <div class="footer">
        <p>Jambi, <?php echo e(now()->format('d/m/Y')); ?></p>
        <br><br><br>
        <p><strong>Pimpinan Cabang</strong></p>
    </div>
</body>
</html>
<?php /**PATH C:\Users\Putra Gendis\Pictures\Screenshots\cms\smstr 7\spk\resources\views/reports/smart-pdf.blade.php ENDPATH**/ ?>