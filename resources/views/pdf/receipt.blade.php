<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Receipt - {{ $payment->payment_number }}</title>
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
        .data-table td { padding: 8px; border-bottom: 1px solid #e2e8f0; font-size: 11px; }
        .data-table tr:nth-child(even) { background-color: #f8fafc; }
        .footer-section { display: table; width: 100%; margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 15px; }
        .footer-col { display: table-cell; width: 50%; vertical-align: top; }
        .footer-col.right { text-align: right; }
        .signature-line { border-top: 1px solid #0f172a; width: 180px; display: inline-block; margin-top: 40px; padding-top: 5px; font-size: 10px; color: #64748b; }
        .footer-note { text-align: center; font-size: 9px; color: #94a3b8; margin-top: 30px; padding-top: 10px; border-top: 1px solid #e2e8f0; }

        /* Receipt Specific: Amount Box */
        .amount-box { background-color: #f0fdf4; border: 2px solid #059669; padding: 15px; text-align: center; margin: 20px 0; border-radius: 6px; }
        .amount-label { font-size: 11px; color: #059669; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; }
        .amount-value { font-size: 22px; font-weight: bold; color: #059669; margin-top: 5px; }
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
                    Phone: {{ $company['phone'] ?? 'N/A' }} | Email: {{ $company['email'] ?? 'N/A' }}
                </div>
            </div>
            <div class="header-right">
                <div class="doc-title">Payment Receipt</div>
                <div class="doc-number">#{{ $payment->payment_number }}</div>
            </div>
        </div>

        <div class="info-section">
            <div class="info-col">
                <div class="section-title">{{ $payment->payment_direction === 'inbound' ? 'Received From' : 'Paid To' }}</div>
                <div class="info-text">
                    <strong style="font-size: 12px;">{{ $payment->payment_direction === 'inbound' ? ($payment->customer->company_name ?? 'Customer') : ($payment->supplier->company_name ?? 'Supplier') }}</strong><br>
                    {{ $payment->payment_direction === 'inbound' ? ($payment->customer->address ?? '') : ($payment->supplier->address ?? '') }}<br>
                    PAN: {{ $payment->payment_direction === 'inbound' ? ($payment->customer->pan_number ?? 'N/A') : ($payment->supplier->pan_number ?? 'N/A') }}
                </div>
            </div>
            <div class="info-col right">
                <div class="section-title">Payment Details</div>
                <div class="info-row"><span class="label">Date:</span><span class="value">{{ \Carbon\Carbon::parse($payment->payment_date)->format('d M Y') }}</span></div>
                <div class="info-row"><span class="label">Method:</span><span class="value">{{ ucfirst($payment->payment_method ?? 'N/A') }}</span></div>
                @if(!empty($payment->cheque_number))
                <div class="info-row"><span class="label">Cheque No:</span><span class="value">{{ $payment->cheque_number }}</span></div>
                @endif
                <div class="info-row"><span class="label">Status:</span><span class="value" style="color: #059669; text-transform: uppercase;">{{ ucfirst($payment->status) }}</span></div>
            </div>
        </div>

        <div class="amount-box">
            <div class="amount-label">Total Amount {{ $payment->payment_direction === 'inbound' ? 'Received' : 'Paid' }}</div>
            <div class="amount-value">{{ $payment->currency->code ?? 'NPR' }} {{ number_format($payment->amount, 2) }}</div>
        </div>

        @if($payment->allocations->count() > 0)
        <div class="section-title">Allocated Documents</div>
        <table class="data-table">
            <thead>
                <tr>
                    <th>Document Type</th>
                    <th>Document Number</th>
                    <th style="text-align: right;">Allocated Amount</th>
                </tr>
            </thead>
            <tbody>
                @foreach($payment->allocations as $alloc)
                <tr>
                    <td>{{ class_basename($alloc->document_type) }}</td>
                    <td>{{ $alloc->document->invoice_number ?? $alloc->document->bill_number ?? 'N/A' }}</td>
                    <td style="text-align: right;"><strong>{{ number_format($alloc->amount, 2) }}</strong></td>
                </tr>
                @endforeach
            </tbody>
        </table>
        @endif

        <div class="footer-section">
            <div class="footer-col">
                <div class="section-title">Notes</div>
                <div class="info-text">{{ $payment->notes ?: 'Payment processed successfully. Thank you for your business.' }}</div>
            </div>
            <div class="footer-col right">
                <div class="signature-line">Authorized Signature & Stamp</div>
            </div>
        </div>

        <div class="footer-note">Computer-generated receipt. Generated on: {{ now()->format('d M Y, h:i A') }}</div>
    </div>
</body>
</html>