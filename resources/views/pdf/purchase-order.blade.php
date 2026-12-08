<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Purchase Order - {{ $po->po_number }}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'DejaVu Sans', sans-serif; font-size: 11px; color: #0f172a; line-height: 1.5; }
        .container { padding: 20px; }
        
        .header { display: table; width: 100%; border-bottom: 2px solid #2563eb; padding-bottom: 15px; margin-bottom: 20px; }
        .header-left { display: table-cell; width: 60%; vertical-align: top; }
        .header-right { display: table-cell; width: 40%; vertical-align: top; text-align: right; }
        .company-name { font-size: 20px; font-weight: bold; color: #2563eb; margin-bottom: 5px; }
        .company-details { font-size: 10px; color: #64748b; line-height: 1.6; }
        .doc-title { font-size: 24px; font-weight: bold; color: #2563eb; text-transform: uppercase; letter-spacing: 1px; }
        .doc-number { font-size: 12px; font-weight: bold; color: #0f172a; margin-top: 5px; }

        .info-section { display: table; width: 100%; margin-bottom: 20px; }
        .info-col { display: table-cell; width: 50%; vertical-align: top; }
        .info-col.right { padding-left: 20px; }
        .section-title { font-size: 10px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin-bottom: 8px; }
        .info-text { font-size: 11px; color: #0f172a; line-height: 1.6; }
        .info-row { display: table; width: 100%; margin-bottom: 4px; }
        .info-row .label { display: table-cell; width: 40%; color: #64748b; font-weight: 600; }
        .info-row .value { display: table-cell; width: 60%; text-align: right; color: #0f172a; font-weight: 600; }

        .data-table { width: 100%; border-collapse: collapse; margin: 15px 0; }
        .data-table th { background-color: #eff6ff; color: #2563eb; font-size: 10px; font-weight: bold; text-transform: uppercase; padding: 8px; text-align: left; border-bottom: 2px solid #2563eb; }
        .data-table th.text-right { text-align: right; }
        .data-table th.text-center { text-align: center; }
        .data-table td { padding: 8px; border-bottom: 1px solid #e2e8f0; font-size: 11px; }
        .data-table td.text-right { text-align: right; }
        .data-table td.text-center { text-align: center; }
        .data-table tr:nth-child(even) { background-color: #f8fafc; }

        .totals-section { display: table; width: 100%; margin-top: 20px; }
        .totals-left { display: table-cell; width: 60%; vertical-align: top; }
        .totals-right { display: table-cell; width: 40%; vertical-align: top; }
        .totals-table { width: 100%; }
        .totals-table td { padding: 4px 0; font-size: 11px; }
        .totals-table td:first-child { text-align: left; color: #64748b; }
        .totals-table td:last-child { text-align: right; font-weight: 600; color: #0f172a; }
        .totals-table .grand-total td { border-top: 2px solid #2563eb; padding-top: 8px; font-size: 14px; font-weight: bold; color: #2563eb; }

        .footer-section { display: table; width: 100%; margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 15px; }
        .footer-col { display: table-cell; width: 50%; vertical-align: top; }
        .footer-col.right { text-align: right; }
        .signature-line { border-top: 1px solid #0f172a; width: 180px; display: inline-block; margin-top: 40px; padding-top: 5px; font-size: 10px; color: #64748b; }
        .footer-note { text-align: center; font-size: 9px; color: #94a3b8; margin-top: 30px; padding-top: 10px; border-top: 1px solid #e2e8f0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="header-left">
                <div class="company-name">{{ $company['name'] ?? 'Your Company Name' }}</div>
                <div class="company-details">
                    {{ $company['address'] ?? 'Company Address' }}<br>
                    PAN: <strong>{{ $company['pan_number'] ?? 'N/A' }}</strong><br>
                    @if(!empty($company['vat_number'])) VAT No: <strong>{{ $company['vat_number'] }}</strong><br> @endif
                    Phone: {{ $company['phone'] ?? 'N/A' }} | Email: {{ $company['email'] ?? 'N/A' }}
                </div>
            </div>
            <div class="header-right">
                <div class="doc-title">Purchase Order</div>
                <div class="doc-number">#{{ $po->po_number }}</div>
            </div>
        </div>

        <div class="info-section">
            <div class="info-col">
                <div class="section-title">Supplier Details</div>
                <div class="info-text">
                    <strong style="font-size: 12px;">{{ $po->supplier->company_name ?? 'Supplier Name' }}</strong><br>
                    @if(!empty($po->supplier->address)) {{ $po->supplier->address }}<br> @endif
                    @if(!empty($po->supplier->pan_number)) PAN: {{ $po->supplier->pan_number }}<br> @endif
                    @if(!empty($po->supplier->phone)) Phone: {{ $po->supplier->phone }} @endif
                </div>
            </div>
            <div class="info-col right">
                <div class="section-title">Order Details</div>
                <div class="info-row"><span class="label">Order Date:</span><span class="value">{{ \Carbon\Carbon::parse($po->order_date)->format('d M Y') }}</span></div>
                <div class="info-row"><span class="label">Expected Delivery:</span><span class="value">{{ $po->expected_delivery_date ? \Carbon\Carbon::parse($po->expected_delivery_date)->format('d M Y') : 'N/A' }}</span></div>
                <div class="info-row"><span class="label">Status:</span><span class="value" style="text-transform: uppercase; color: {{ $po->status === 'approved' ? '#059669' : '#dc2626' }};">{{ ucfirst($po->status) }}</span></div>
                @if($po->branch)
                <div class="info-row"><span class="label">Branch:</span><span class="value">{{ $po->branch->branch_name }}</span></div>
                @endif
            </div>
        </div>

        <table class="data-table">
            <thead>
                <tr>
                    <th style="width: 5%;" class="text-center">#</th>
                    <th style="width: 40%;">Item Description</th>
                    <th style="width: 10%;" class="text-center">Qty</th>
                    <th style="width: 10%;">Unit</th>
                    <th style="width: 15%;" class="text-right">Unit Price</th>
                    <th style="width: 10%;" class="text-right">Tax %</th>
                    <th style="width: 15%;" class="text-right">Total</th>
                </tr>
            </thead>
            <tbody>
                @foreach($po->items as $index => $item)
                    <tr>
                        <td class="text-center">{{ $index + 1 }}</td>
                        <td>
                            <strong>{{ $item->item_name }}</strong>
                            @if(!empty($item->description))<br><span style="font-size: 9px; color: #64748b;">{{ $item->description }}</span> @endif
                        </td>
                        <td class="text-center">{{ number_format($item->quantity, 2) }}</td>
                        <td>{{ $item->unit }}</td>
                        <td class="text-right">{{ number_format($item->unit_price, 2) }}</td>
                        <td class="text-right">{{ number_format($item->tax_rate ?? 0, 2) }}%</td>
                        <td class="text-right"><strong>{{ number_format($item->total, 2) }}</strong></td>
                    </tr>
                @endforeach
            </tbody>
        </table>

        <div class="totals-section">
            <div class="totals-left">
                @if(!empty($po->notes) || !empty($po->terms))
                    <div class="section-title">Notes / Terms</div>
                    <div class="info-text">
                        @if(!empty($po->notes)) {{ $po->notes }}<br> @endif
                        @if(!empty($po->terms)) <em>{{ $po->terms }}</em> @endif
                    </div>
                @endif
            </div>
            <div class="totals-right">
                <table class="totals-table">
                    <tr><td>Subtotal:</td><td>{{ number_format($po->subtotal ?? 0, 2) }}</td></tr>
                    @if(($po->discount_amount ?? 0) > 0)
                        <tr><td>Discount:</td><td>- {{ number_format($po->discount_amount, 2) }}</td></tr>
                    @endif
                    <tr><td>Tax:</td><td>{{ number_format($po->tax_amount ?? 0, 2) }}</td></tr>
                    <tr class="grand-total"><td>TOTAL ({{ $po->currency->code ?? 'NPR' }}):</td><td>{{ number_format($po->total_amount ?? 0, 2) }}</td></tr>
                </table>
            </div>
        </div>

        <div class="footer-section">
            <div class="footer-col">
                <div class="section-title">Delivery Instructions</div>
                <div class="info-text">
                    Please deliver goods to:<br>
                    <strong>{{ $po->branch->branch_name ?? 'Main Branch' }}</strong><br>
                    {{ $po->branch->address ?? '' }}
                </div>
            </div>
            <div class="footer-col right">
                <div class="signature-line">Authorized Signature & Stamp</div>
            </div>
        </div>

        <div class="footer-note">
            This is an official purchase order. Please quote PO number in all correspondence.<br>
            Generated on: {{ now()->format('d M Y, h:i A') }}
        </div>
    </div>
</body>
</html>