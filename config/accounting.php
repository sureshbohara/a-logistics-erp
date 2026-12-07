<?php

return [

    'transport' => [
        'fuel_expense'        => 'EXP-TR-FUEL',
        'transport_expense'   => 'EXP-TR-TRANSPORT',
        'carrying_expense'    => 'EXP-TR-CARRYING',
        'maintenance_expense' => 'EXP-TR-MAINTENANCE',
        'labor_expense'       => 'EXP-TR-LABOR',
        'transport_revenue'   => 'REV-TR-TRANSPORT',
        'receivable'          => 'AST-AR',
        'cash'                => 'AST-CASH',
        'bank'                => 'AST-BANK',
        'payable'             => 'LIA-PAYABLE',
        'wages_payable'       => 'LIA-WAGES',
    ],

    'shipment' => [
        'freight_expense'      => 'EXP-SH-FREIGHT',
        'customs_duty_expense' => 'EXP-SH-CUSTOMS',
        'port_charges_expense' => 'EXP-SH-PORT',
        'detention_expense'    => 'EXP-SH-DETENTION',
        'transport_revenue'    => 'REV-SH-TRANSPORT',
        'receivable'           => 'AST-AR',
        'payable'              => 'LIA-PAYABLE',
        'cash'                 => 'AST-CASH',
        'bank'                 => 'AST-BANK',
    ],

    'customs' => [
        'customs_duty_expense' => 'EXP-CU-DUTY',
        'vat_expense'          => 'EXP-CU-VAT',
        'customs_payable'      => 'LIA-CU-PAYABLE',
        'cash'                 => 'AST-CASH',
        'bank'                 => 'AST-BANK',
    ],

    'inventory' => [
        'inventory_asset'     => 'AST-INV',  
        'cogs'                => 'EXP-COGS',    
        'job_consumption'     => 'EXP-JOB-CONS', 
        'inventory_shrinkage' => 'EXP-INV-LOSS',  
        'inventory_overage'   => 'REV-INV-GAIN', 
    ],

    'hr' => [
        'employee_loan_receivable' => '1400',
        'loan_cash'                => '1110',
        'loan_bank'                => '1120',
        'loan_interest_income'     => '4300',
    ],


   'procurement' => [
        'inventory_asset' => 'AST-INV',  
        'payable'         => 'LIA-PAYABLE',
        'general_expense' => 'EXP-GEN',
    ],

];