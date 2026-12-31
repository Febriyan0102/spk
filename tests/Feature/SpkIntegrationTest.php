<?php

namespace Tests\Feature;

use App\Models\Assessment;
use App\Models\AssessmentPeriod;
use App\Models\Criteria;
use App\Models\Employee;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Tests\TestCase;

class SpkIntegrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_logout_and_role_access_control(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'password' => 'secret123']);
        $penilai = User::factory()->create(['role' => 'penilai']);
        $pimpinan = User::factory()->create(['role' => 'pimpinan']);

        $this->post('/login', [
            'email' => $admin->email,
            'password' => 'secret123',
        ])->assertRedirect(route('home'));

        $this->assertAuthenticatedAs($admin);

        $this->post('/logout')->assertRedirect(route('login'));
        $this->assertGuest();

        // Admin manages master data & users, but cannot input assessments
        $this->actingAs($admin)->get('/users')->assertOk();
        $this->actingAs($admin)->get('/employees')->assertOk();
        $this->actingAs($admin)->get('/assessments')->assertForbidden();

        // Penilai manages assessments, but cannot manage master data or users
        $this->actingAs($penilai)->get('/assessments')->assertOk();
        $this->actingAs($penilai)->get('/users')->assertForbidden();
        $this->actingAs($penilai)->get('/criteria')->assertForbidden();
        $this->actingAs($penilai)->get('/periods')->assertForbidden();

        // Pimpinan views dashboard & results only
        $this->actingAs($pimpinan)->get('/results')->assertOk();
        $this->actingAs($pimpinan)->get('/users')->assertForbidden();
        $this->actingAs($pimpinan)->get('/employees')->assertForbidden();
        $this->actingAs($pimpinan)->get('/assessments')->assertForbidden();
    }

    public function test_admin_can_manage_users(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $this->actingAs($admin);

        $this->post('/users', [
            'name' => 'Supervisor Baru',
            'email' => 'spv@spk.test',
            'role' => 'penilai',
            'password' => 'password123',
        ])->assertRedirect(route('users.index'));

        $created = User::where('email', 'spv@spk.test')->firstOrFail();
        $this->assertSame('penilai', $created->role);

        $this->put("/users/{$created->id}", [
            'name' => 'Supervisor Edit',
            'email' => 'spv@spk.test',
            'role' => 'pimpinan',
            'password' => '',
        ])->assertRedirect(route('users.index'));

        $this->assertSame('pimpinan', $created->fresh()->role);

        // Cannot delete self
        $this->delete("/users/{$admin->id}")->assertRedirect();
        $this->assertDatabaseHas('users', ['id' => $admin->id]);

        $this->delete("/users/{$created->id}")->assertRedirect(route('users.index'));
        $this->assertDatabaseMissing('users', ['id' => $created->id]);
    }

    public function test_full_spk_flow_edit_auto_rating_pdf_excel_and_import(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $penilai = User::factory()->create(['role' => 'penilai']);
        $pimpinan = User::factory()->create(['role' => 'pimpinan']);

        // Admin sets up criteria, parameters, period, and employee
        $this->actingAs($admin);

        $c1 = Criteria::create([
            'code' => 'C1',
            'name' => 'Pencapaian Target Penjualan',
            'weight' => 60,
            'attribute_type' => 'benefit',
            'is_active' => true,
        ]);
        $c2 = Criteria::create([
            'code' => 'C2',
            'name' => 'Disiplin Kerja',
            'weight' => 40,
            'attribute_type' => 'benefit',
            'is_active' => true,
        ]);

        $c1->parameters()->create(['score' => 1, 'label' => 'Sangat Kurang', 'min_value' => 0, 'max_value' => 49]);
        $c1->parameters()->create(['score' => 3, 'label' => 'Cukup', 'min_value' => 50, 'max_value' => 79]);
        $c1->parameters()->create(['score' => 5, 'label' => 'Sangat Baik', 'min_value' => 80, 'max_value' => 200]);

        $c2->parameters()->create(['score' => 2, 'label' => 'Kurang', 'min_value' => 0, 'max_value' => 69]);
        $c2->parameters()->create(['score' => 4, 'label' => 'Baik', 'min_value' => 70, 'max_value' => 89]);
        $c2->parameters()->create(['score' => 5, 'label' => 'Sangat Baik', 'min_value' => 90, 'max_value' => 100]);

        $this->post('/periods', [
            'name' => 'Triwulan 1',
            'start_date' => '2026-01-01',
            'end_date' => '2026-03-31',
            'status' => 'draft',
        ])->assertRedirect(route('periods.index'));

        $period = AssessmentPeriod::firstOrFail();

        $this->put("/periods/{$period->id}", [
            'name' => 'Triwulan 1 (Revisi)',
            'start_date' => '2026-01-01',
            'end_date' => '2026-03-31',
            'status' => 'open',
        ])->assertRedirect(route('periods.index'));

        $emp1 = Employee::create([
            'employee_code' => 'SLS-01',
            'name' => 'Budi Santoso',
            'position' => 'Sales',
            'is_active' => true,
        ]);

        // Penilai inputs & edits assessments and imports Excel
        $this->actingAs($penilai);

        $this->post('/assessments', [
            'assessment_period_id' => $period->id,
            'employee_id' => $emp1->id,
            'notes' => 'Input awal',
            'input_mode' => 'raw',
            'raw_values' => [
                $c1->id => 95,
                $c2->id => 85,
            ],
        ])->assertRedirect(route('assessments.index'));

        $assessment = Assessment::firstOrFail();
        $this->assertSame(5, $assessment->scores()->where('criterion_id', $c1->id)->value('rating'));
        $this->assertSame(4, $assessment->scores()->where('criterion_id', $c2->id)->value('rating'));

        $this->get("/assessments/{$assessment->id}/edit")->assertOk();
        $this->put("/assessments/{$assessment->id}", [
            'notes' => 'Sudah direvisi',
            'input_mode' => 'rating',
            'ratings' => [
                $c1->id => 5,
                $c2->id => 5,
            ],
        ])->assertRedirect(route('assessments.index'));

        $this->assertSame('Sudah direvisi', $assessment->fresh()->notes);
        $this->assertSame(5, $assessment->scores()->where('criterion_id', $c2->id)->value('rating'));

        $this->get('/assessments/import/template')->assertOk();

        $spreadsheet = new Spreadsheet;
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->fromArray([
            ['kode_karyawan', 'nama_karyawan', 'C1', 'C2', 'catatan'],
            ['SLS-02', 'Siti Aminah', 60, 65, 'Import Excel'],
        ]);
        $tempPath = tempnam(sys_get_temp_dir(), 'spk_import_').'.xlsx';
        (new Xlsx($spreadsheet))->save($tempPath);

        $uploadedFile = new UploadedFile($tempPath, 'import.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', null, true);

        $this->post('/assessments/import', [
            'assessment_period_id' => $period->id,
            'input_mode' => 'raw',
            'file' => $uploadedFile,
        ])->assertRedirect(route('assessments.index'));

        @unlink($tempPath);

        $this->assertDatabaseHas('employees', ['employee_code' => 'SLS-02', 'name' => 'Siti Aminah']);

        // Pimpinan views results and downloads PDF & Excel
        $this->actingAs($pimpinan);
        $this->get("/results/{$period->id}")->assertOk();
        $this->get("/results/{$period->id}/pdf")
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');
        $this->get("/results/{$period->id}/excel")
            ->assertOk();
    }

    public function test_research_workbook_format_with_data_jurnal_sheet_imports_cleanly(): void
    {
        $penilai = User::factory()->create(['role' => 'penilai']);
        $this->actingAs($penilai);

        $this->seed();
        $period = AssessmentPeriod::create([
            'name' => 'Periode Penelitian',
            'start_date' => '2026-01-01',
            'end_date' => '2026-12-31',
            'status' => 'open',
        ]);

        $spreadsheet = new Spreadsheet;
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('Data Jurnal');
        $sheet->fromArray([
            ['DATA PENILAIAN KARYAWAN (SUMBER JURNAL ACUAN)'],
            ['AJB Bumiputera 1912 Wilayah Jambi'],
            [],
            ['Data Penilaian Awal'],
            ['Kode', 'Nama Karyawan', 'Rata C1', 'Rata C2', 'Rata C3', 'Rata C4', 'C1', 'C2', 'C3', 'C4'],
            ['A1', 'Afni Puspita Sari', 91.50, 92.00, 92.67, 93.33, 4, 4, 4, 4],
            ['A8', 'Muhammad Akbar', 95.00, 94.50, 94.33, 94.67, 5, 4, 4, 4],
            ['A19', 'Sunani', 81.50, 82.50, 83.33, 82.67, 1, 1, 1, 1],
        ]);

        $tempPath = tempnam(sys_get_temp_dir(), 'spk_research_').'.xlsx';
        (new Xlsx($spreadsheet))->save($tempPath);

        $uploadedFile = new UploadedFile($tempPath, 'research.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', null, true);

        $this->post('/assessments/import', [
            'assessment_period_id' => $period->id,
            'input_mode' => 'raw',
            'file' => $uploadedFile,
        ])->assertRedirect(route('assessments.index'));

        @unlink($tempPath);

        $this->assertDatabaseHas('employees', ['employee_code' => 'A1', 'name' => 'Afni Puspita Sari']);
        $this->assertDatabaseHas('employees', ['employee_code' => 'A8', 'name' => 'Muhammad Akbar']);
        $this->assertDatabaseHas('employees', ['employee_code' => 'A19', 'name' => 'Sunani']);
    }
}
