<?php

namespace Database\Seeders;

use App\Models\Approval\{ApprovalWorkflow, ApprovalStep};
use App\Models\Auth\{Tenant, Role, User};
use App\Models\Organization\Department;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ApprovalWorkflowSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::first();
        $user = User::first();
        
        $managerRole = Role::where('name', 'like', '%Manager%')->first() ?: Role::first();
        $financeRole = Role::where('name', 'like', '%Finance%')->first() ?: Role::first();
        $department = Department::first();

        if (!$tenant || !$user) {
            $this->command->error('❌ Tenant or User not found! Please run TenantSeeder and UserSeeder first.');
            return;
        }


        $workflowsData = [
            [
                'workflow_name' => 'Expense Approval Flow',
                'document_type' => 'Expense',
                'description' => 'Standard approval flow for employee expenses.',
                'is_active' => true,
                'steps' => [
                    [
                        'step_order' => 1, 
                        'step_name' => 'Department Manager', 
                        'role_id' => $managerRole?->id, 
                        'department_id' => $department?->id, 
                        'is_mandatory' => true, 
                        'sla_hours' => 24
                    ],
                    [
                        'step_order' => 2, 
                        'step_name' => 'Finance Approval', 
                        'role_id' => $financeRole?->id, 
                        'is_mandatory' => true, 
                        'sla_hours' => 48
                    ],
                ]
            ],
            [
                'workflow_name' => 'Invoice Approval Flow',
                'document_type' => 'Invoice',
                'description' => 'Approval required before sending invoice to customer.',
                'is_active' => true,
                'steps' => [
                    [
                        'step_order' => 1, 
                        'step_name' => 'Sales Manager', 
                        'role_id' => $managerRole?->id, 
                        'is_mandatory' => true, 
                        'sla_hours' => 24
                    ],
                ]
            ],
            [
                'workflow_name' => 'Bill Approval Flow',
                'document_type' => 'Bill',
                'description' => 'Approval for supplier bills before payment processing.',
                'is_active' => true,
                'steps' => [
                    [
                        'step_order' => 1, 
                        'step_name' => 'Procurement Manager', 
                        'role_id' => $managerRole?->id, 
                        'is_mandatory' => true, 
                        'sla_hours' => 24
                    ],
                    [
                        'step_order' => 2, 
                        'step_name' => 'Finance Head', 
                        'role_id' => $financeRole?->id, 
                        'is_mandatory' => true, 
                        'sla_hours' => 48
                    ],
                ]
            ],
            [
                'workflow_name' => 'Purchase Order Approval Flow',
                'document_type' => 'PurchaseOrder',
                'description' => 'Approval for purchase orders before sending to supplier.',
                'is_active' => true,
                'steps' => [
                    [
                        'step_order' => 1, 
                        'step_name' => 'Procurement Manager', 
                        'role_id' => $managerRole?->id, 
                        'is_mandatory' => true, 
                        'sla_hours' => 24
                    ],
                ]
            ],
            [
                'workflow_name' => 'Purchase Request Approval Flow',
                'document_type' => 'PurchaseRequest',
                'description' => 'Internal approval for department purchase requests.',
                'is_active' => true,
                'steps' => [
                    [
                        'step_order' => 1, 
                        'step_name' => 'Department Head', 
                        'role_id' => $managerRole?->id, 
                        'department_id' => $department?->id, 
                        'is_mandatory' => true, 
                        'sla_hours' => 24
                    ],
                    [
                        'step_order' => 2, 
                        'step_name' => 'Procurement Approval', 
                        'role_id' => $managerRole?->id, 
                        'is_mandatory' => true, 
                        'sla_hours' => 48
                    ],
                ]
            ],
        ];


        foreach ($workflowsData as $wfData) {
            $steps = $wfData['steps'];
            unset($wfData['steps']); 


            $workflow = ApprovalWorkflow::firstOrCreate(
                ['document_type' => $wfData['document_type'], 'tenant_id' => $tenant->id],
                array_merge($wfData, [
                    'id' => Str::uuid(),
                    'created_by' => $user->id,
                    'updated_by' => $user->id,
                ])
            );

            $this->command->info("✅ Workflow: {$workflow->workflow_name}");

   
            foreach ($steps as $stepData) {
                ApprovalStep::firstOrCreate(
                    [
                        'workflow_id' => $workflow->id,
                        'step_order' => $stepData['step_order'],
                    ],
                    array_merge($stepData, [
                        'id' => Str::uuid(),
                        'tenant_id' => $tenant->id,
                        'created_by' => $user->id,
                        'updated_by' => $user->id,
                    ])
                );
            }
            $this->command->info("   └─ " . count($steps) . " steps seeded successfully.");
        }

        $this->command->info('🎉 Approval Workflows and Steps seeded successfully!');
    }
}