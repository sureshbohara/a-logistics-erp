<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Services\Reports\InventoryValuationService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class InventoryValuationController extends Controller 
{
    public function __construct(protected InventoryValuationService $service) 
    {
    }

    public function index(Request $request) 
    {
        return Inertia::render('Reports/InventoryValuation/Index', [
            'filters' => $request->only(['warehouse_id', 'hide_zero_stock']),
            'data' => $this->service->getReport($request->only(['warehouse_id', 'hide_zero_stock'])),
        ]);
    }

    public function export(Request $request) 
    {
        $filters = $request->only(['warehouse_id', 'hide_zero_stock']);
        $data = $this->service->getReport($filters);
        $filename = 'inventory-valuation-' . now()->format('Y-m-d_H-i-s') . '.csv';
        
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ];

        $callback = function () use ($data) {
            $file = fopen('php://output', 'w');
            

            fputcsv($file, ['Report: Inventory Valuation']);
            fputcsv($file, ['Generated On:', now()->format('Y-m-d H:i:s')]);
            fputcsv($file, []); 
            
 
            fputcsv($file, [
                'Item Name', 
                'Item Code', 
                'Category', 
                'Warehouse', 
                'Stock', 
                'Unit', 
                'Cost Price', 
                'Total Value', 
                'Status'
            ]);

            foreach ($data['items'] as $item) {
                fputcsv($file, [
                    $item['item_name'],
                    $item['item_code'] ?? 'N/A',
                    $item['category'],
                    $item['warehouse'],
                    $item['current_stock'],
                    $item['unit'],
                    $item['cost_price'],
                    $item['total_value'],
                    $item['is_low_stock'] ? 'Low Stock' : 'OK',
                ]);
            }
            
            fputcsv($file, []); 
            fputcsv($file, [
                '', '', '', '', '', '', 
                'TOTAL VALUATION:', 
                $data['summary']['total_value'], 
                ''
            ]);
            
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}