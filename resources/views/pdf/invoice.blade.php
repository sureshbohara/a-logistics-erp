<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Invoice - {{ $invoice->invoice_number }}</title>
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
        .paid-stamp { position: absolute; top: 35%; left: 35%; font-size: 50px; font-weight: bold; color: rgba(5, 150, 105, 0.15); transform: rotate(-25deg); border: 4px solid rgba(5, 150, 105, 0.15); padding: 10px 20px; z-index: -1; }
        .footer-note { text-align: center; font-size: 9px; color: #94a3b8; margin-top: 30px; padding-top: 10px; border-top: 1px solid #e2e8f0; }
    </style>
</head>
<body>
    <div class="container">
        @if($invoice->status === 'paid')
            <div class="paid-stamp">PAID</div>
        @endif

        <div class="header">
            <div class="header-left">
                <div class="company-name">{{ $company['name'] ?? 'Your Company Name' }}</div>
                <div class="company-details">
                    {{ $company['address'] ?? 'Company Address' }}<br>
                    PAN: <strong>{{ $company['pan_number'] ?? 'XXXXXXXXX' }}</strong><br>
                    @if(!empty($company['vat_number'])) VAT No: <strong>{{ $company['vat_number'] }}</strong><br> @endif
                    Phone: {{ $company['phone'] ?? 'N/A' }} | Email: {{ $company['email'] ?? 'N/A' }}
                </div>
            </div>
            <div class="header-right">
                <div class="doc-title">Tax Invoice</div>
                <div class="doc-number">#{{ $invoice->invoice_number }}</div>
            </div>
        </div>

        <div class="info-section">
            <div class="info-col">
                <div class="section-title">Bill To</div>
                <div class="info-text">
                    <strong style="font-size: 12px;">{{ $invoice->customer->company_name ?? 'Customer Name' }}</strong><br>
                    @if(!empty($invoice->customer->address)) {{ $invoice->customer->address }}<br> @endif
                    @if(!empty($invoice->customer->pan_number)) PAN: {{ $invoice->customer->pan_number }}<br> @endif
                    @if(!empty($invoice->customer->phone)) Phone: {{ $invoice->customer->phone }} @endif
                </div>
            </div>
            <div class="info-col right">
                <div class="section-title">Invoice Details</div>
                <div class="info-row"><span class="label">Date:</span><span class="value">{{ \Carbon\Carbon::parse($invoice->invoice_date)->format('d M Y') }}</span></div>
                <div class="info-row"><span class="label">Due Date:</span><span class="value">{{ $invoice->due_date ? \Carbon\Carbon::parse($invoice->due_date)->format('d M Y') : 'N/A' }}</span></div>
                <div class="info-row"><span class="label">Status:</span><span class="value" style="color: {{ $invoice->status === 'paid' ? '#059669' : '#dc2626' }}; text-transform: uppercase;">{{ ucfirst($invoice->status) }}</span></div>
                @if($invoice->job)
                <div class="info-row"><span class="label">Job Ref:</span><span class="value">{{ $invoice->job->job_number }}</span></div>
                @endif
            </div>
        </div>

        <table class="data-table">
            <thead>
                <tr>
                    <th style="width: 5%;" class="text-center">#</th>
                    <th style="width: 40%;">Description</th>
                    <th style="width: 10%;" class="text-center">Qty</th>
                    <th style="width: 10%;">Unit</th>
                    <th style="width: 15%;" class="text-right">Price</th>
                    <th style="width: 10%;" class="text-right">Tax %</th>
                    <th style="width: 15%;" class="text-right">Total</th>
                </tr>
            </thead>
            <tbody>
                @foreach($invoice->items as $index => $item)
                    <tr>
                        <td class="text-center">{{ $index + 1 }}</td>
                        <td>
                            <strong>{{ $item->item_name }}</strong>
                            @if(!empty($item->description))<br><span style="font-size: 9px; color: #64748b;">{{ $item->description }}</span> @endif
                        </td>
                        <td class="text-center">{{ number_format($item->quantity, 2) }}</td>
                        <td>{{ $item->unit }}</td>
                        <td class="text-right">{{ number_format($item->unit_price, 2) }}</td>
                        <td class="text-right">{{ number_format($item->tax_rate, 2) }}%</td>
                        <td class="text-right"><strong>{{ number_format($item->total, 2) }}</strong></td>
                    </tr>
                @endforeach
            </tbody>
        </table>

        <div class="totals-section">
            <div class="totals-left">
                @if(!empty($invoice->notes) || !empty($invoice->terms))
                    <div class="section-title">Notes / Terms</div>
                    <div class="info-text">
                        @if(!empty($invoice->notes)) {{ $invoice->notes }}<br> @endif
                        @if(!empty($invoice->terms)) <em>{{ $invoice->terms }}</em> @endif
                    </div>
                @endif
            </div>
            <div class="totals-right">
                <table class="totals-table">
                    <tr><td>Subtotal:</td><td>{{ number_format($invoice->subtotal, 2) }}</td></tr>
                    @if($invoice->discount_amount > 0) <tr><td>Discount:</td><td>- {{ number_format($invoice->discount_amount, 2) }}</td></tr> @endif
                    <tr><td>Tax (VAT):</td><td>{{ number_format($invoice->tax_amount, 2) }}</td></tr>
                    <tr class="grand-total"><td>TOTAL ({{ $invoice->currency->code ?? 'NPR' }}):</td><td>{{ number_format($invoice->total_amount, 2) }}</td></tr>
                    @if($invoice->paid_amount > 0)
                        <tr><td>Paid:</td><td>{{ number_format($invoice->paid_amount, 2) }}</td></tr>
                        <tr><td style="color: #dc2626;">Balance Due:</td><td style="color: #dc2626;">{{ number_format($invoice->balance_amount, 2) }}</td></tr>
                    @endif
                </table>
            </div>
        </div>

        <div class="footer-section">
            <div class="footer-col">
                <div class="section-title">Bank Details</div>
                <div class="info-text">
                    Bank: <strong>{{ $defaultBank->bank->bank_name ?? 'N/A' }}</strong><br>
                    Account: <strong>{{ $defaultBank->account_name ?? 'N/A' }}</strong> ({{ $defaultBank->account_number ?? 'N/A' }})
                </div>
            </div>
            <div class="footer-col right">
                <div class="signature-line">Authorized Signature & Stamp</div>
            </div>
        </div>

        <div class="footer-note">Computer-generated document. Generated on: {{ now()->format('d M Y, h:i A') }}</div>
    </div>
</body>
</html>