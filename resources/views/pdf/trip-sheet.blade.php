<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Trip Sheet - {{ $trip->trip_number }}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'DejaVu Sans', sans-serif; font-size: 11px; color: #0f172a; line-height: 1.5; }
        .container { padding: 20px; border: 2px solid #2563eb; margin: 10px; }

        .header { text-align: center; border-bottom: 2px solid #2563eb; padding-bottom: 15px; margin-bottom: 20px; }
        .company-name { font-size: 20px; font-weight: bold; color: #2563eb; text-transform: uppercase; }
        .company-details { font-size: 10px; color: #64748b; margin-top: 5px; }
        .doc-title { font-size: 22px; font-weight: bold; background: #2563eb; color: white; padding: 6px; margin-top: 15px; text-align: center; letter-spacing: 1px; border-radius: 4px; }

        .grid-2 { display: table; width: 100%; margin-bottom: 15px; }
        .grid-col { display: table-cell; width: 50%; vertical-align: top; }
        .grid-col.right { padding-left: 15px; }

        .box { border: 1px solid #e2e8f0; padding: 12px; border-radius: 4px; }
        .box-title { font-size: 10px; font-weight: bold; color: white; background: #2563eb; padding: 4px 8px; margin: -12px -12px 10px -12px; text-transform: uppercase; border-radius: 3px 3px 0 0; }
        .field { margin-bottom: 6px; display: table; width: 100%; }
        .field-label { display: table-cell; width: 110px; font-weight: bold; color: #64748b; font-size: 10px; }
        .field-value { display: table-cell; border-bottom: 1px dotted #cbd5e1; padding-left: 5px; color: #0f172a; font-weight: 600; }

        .route-box { text-align: center; border: 2px solid #2563eb; padding: 15px; margin-bottom: 15px; background: #eff6ff; border-radius: 6px; }
        .route-label { font-size: 10px; font-weight: bold; color: #2563eb; text-transform: uppercase; margin-bottom: 5px; }
        .route-text { font-size: 16px; font-weight: bold; color: #0f172a; }
        .route-arrow { font-size: 20px; font-weight: bold; color: #2563eb; margin: 5px 0; }

        .signature-section { display: table; width: 100%; margin-top: 30px; }
        .sig-col { display: table-cell; width: 33.33%; text-align: center; }
        .sig-line { border-top: 1px solid #0f172a; width: 150px; display: inline-block; margin-top: 40px; padding-top: 5px; font-size: 10px; font-weight: bold; color: #0f172a; }
        .sig-sub { font-size: 9px; color: #64748b; margin-top: 3px; }
        .footer-note { text-align: center; font-size: 9px; color: #94a3b8; margin-top: 20px; padding-top: 10px; border-top: 1px solid #e2e8f0; }
    </style>
</head>
<body>
    <div class="container">

        <div class="header">
            <div class="company-name">{{ $company['name'] ?? 'YOUR COMPANY NAME' }}</div>
            <div class="company-details">
                {{ $company['address'] ?? 'Company Address' }}<br>
                PAN: {{ $company['pan_number'] ?? 'N/A' }} | Phone: {{ $company['phone'] ?? 'N/A' }}
            </div>
            <div class="doc-title">TRIP SHEET / WAYBILL</div>
        </div>


        <div class="grid-2">
            <div class="grid-col">
                <div class="box">
                    <div class="box-title">Trip Information</div>
                    <div class="field"><span class="field-label">Trip Number:</span><span class="field-value">{{ $trip->trip_number }}</span></div>
                    <div class="field"><span class="field-label">Date:</span><span class="field-value">{{ $trip->start_date ? \Carbon\Carbon::parse($trip->start_date)->format('d M Y') : 'N/A' }}</span></div>
                    <div class="field"><span class="field-label">Status:</span><span class="field-value">{{ ucfirst(str_replace('_', ' ', $trip->status)) }}</span></div>
                    <div class="field"><span class="field-label">Trip Type:</span><span class="field-value">{{ ucfirst(str_replace('_', ' ', $trip->trip_type)) }}</span></div>
                </div>
            </div>
            <div class="grid-col right">
                <div class="box">
                    <div class="box-title">Vehicle & Driver</div>
                    <div class="field"><span class="field-label">Vehicle No:</span><span class="field-value">{{ $trip->vehicle->vehicle_number ?? 'N/A' }}</span></div>
                    <div class="field"><span class="field-label">Driver Name:</span><span class="field-value">{{ $trip->driver->driver_name ?? 'N/A' }}</span></div>
                    <div class="field"><span class="field-label">License No:</span><span class="field-value">{{ $trip->driver->license_number ?? 'N/A' }}</span></div>
                    <div class="field"><span class="field-label">Helper:</span><span class="field-value">{{ $trip->helper ? ($trip->helper->first_name . ' ' . $trip->helper->last_name) : 'N/A' }}</span></div>
                </div>
            </div>
        </div>

       
        <div class="route-box">
            <div class="route-label">Route Details</div>
            <div class="route-text">{{ $trip->origin ?: 'Origin Location' }}</div>
            <div class="route-arrow">⬇</div>
            <div class="route-text">{{ $trip->destination ?: 'Destination Location' }}</div>
            @if($trip->route_details)
                <div style="font-size: 10px; color: #64748b; margin-top: 8px; font-style: italic;">
                    {{ $trip->route_details }}
                </div>
            @endif
        </div>


        <div class="grid-2">
            <div class="grid-col">
                <div class="box">
                    <div class="box-title">Job / Consignment Details</div>
                    @php
                        $reference = $trip->job ?? $trip->shipment;
                        $customer = $reference?->customer;
                    @endphp
                    <div class="field"><span class="field-label">Ref Number:</span><span class="field-value">{{ $reference?->job_number ?? $reference?->shipment_number ?? 'N/A' }}</span></div>
                    <div class="field"><span class="field-label">Customer:</span><span class="field-value">{{ $customer?->company_name ?? 'N/A' }}</span></div>
                    <div class="field"><span class="field-label">Goods Type:</span><span class="field-value">{{ $trip->trip_type === 'return' ? 'Return Cargo' : 'General Cargo' }}</span></div>
                    <div class="field"><span class="field-label">Weight:</span><span class="field-value">{{ $trip->cargo_weight ? number_format($trip->cargo_weight, 2).' kg' : 'N/A' }}</span></div>
                    <div class="field"><span class="field-label">Packages:</span><span class="field-value">{{ $trip->cargo_packages ?? 'N/A' }} pkgs</span></div>
                </div>
            </div>

            <div class="grid-col right">
                <div class="box">
                    <div class="box-title">Consignee (Receiver)</div>
                    @php
                
                        $shippingAddress = null;
                        $primaryContact = null;
                        
                        if ($customer) {
             
                            $shippingAddress = $customer->addresses?->where('address_type', 'shipping')->first() 
                                ?? $customer->addresses?->where('is_default', true)->first()
                                ?? $customer->addresses?->first();
                            
        
                            $primaryContact = $customer->contacts?->where('is_primary', true)->first()
                                ?? $customer->contacts?->first();
                        }
                        
                
                        $fullAddress = '';
                        if ($shippingAddress) {
                            $parts = array_filter([
                                $shippingAddress->address_line1,
                                $shippingAddress->address_line2,
                                $shippingAddress->city,
                                $shippingAddress->province,
                                $shippingAddress->postal_code,
                                $shippingAddress->country?->country_name,
                            ]);
                            $fullAddress = implode(', ', $parts);
                        } elseif ($customer?->shipping_address) {
                            $fullAddress = $customer->shipping_address;
                        } elseif ($customer?->billing_address) {
                            $fullAddress = $customer->billing_address;
                        }
                        
                   
                        $contactInfo = '';
                        if ($primaryContact) {
                            $contactInfo = $primaryContact->contact_name;
                            if ($primaryContact->phone) {
                                $contactInfo .= ' (' . $primaryContact->phone . ')';
                            }
                        } elseif ($customer?->contact_person) {
                            $contactInfo = $customer->contact_person;
                            if ($customer?->phone) {
                                $contactInfo .= ' (' . $customer->phone . ')';
                            }
                        }
                    @endphp
                    
                    <div class="field"><span class="field-label">Name:</span><span class="field-value">{{ $customer?->company_name ?? $customer?->contact_person ?? 'N/A' }}</span></div>
                    <div class="field"><span class="field-label">Address:</span><span class="field-value">{{ $fullAddress ?: 'N/A' }}</span></div>
                    <div class="field"><span class="field-label">Contact:</span><span class="field-value">{{ $contactInfo ?: ($customer?->phone ?? 'N/A') }}</span></div>
                </div>
            </div>
        </div>


        @if($trip->starting_odometer || $trip->ending_odometer || $trip->distance_km)
        <div class="grid-2" style="margin-top: 15px;">
            <div class="grid-col">
                <div class="box">
                    <div class="box-title">Odometer Reading</div>
                    <div class="field"><span class="field-label">Start (km):</span><span class="field-value">{{ $trip->starting_odometer ? number_format($trip->starting_odometer, 1) : 'N/A' }}</span></div>
                    <div class="field"><span class="field-label">End (km):</span><span class="field-value">{{ $trip->ending_odometer ? number_format($trip->ending_odometer, 1) : 'N/A' }}</span></div>
                </div>
            </div>
            <div class="grid-col right">
                <div class="box">
                    <div class="box-title">Timeline</div>
                    <div class="field"><span class="field-label">Distance:</span><span class="field-value">{{ $trip->distance_km ? number_format($trip->distance_km, 1).' km' : 'N/A' }}</span></div>
                    <div class="field"><span class="field-label">Completed:</span><span class="field-value">{{ $trip->actual_end_date ? \Carbon\Carbon::parse($trip->actual_end_date)->format('d M Y, h:i A') : 'N/A' }}</span></div>
                </div>
            </div>
        </div>
        @endif

     
        @if($trip->remarks)
        <div style="margin-top: 15px; padding: 10px; border: 1px solid #e2e8f0; border-radius: 4px;">
            <div style="font-size: 10px; font-weight: bold; color: #2563eb; text-transform: uppercase; margin-bottom: 5px;">Remarks</div>
            <div style="font-size: 10px; color: #0f172a; line-height: 1.5;">{{ $trip->remarks }}</div>
        </div>
        @endif

   
        <div class="signature-section">
            <div class="sig-col">
                <div class="sig-line">Dispatcher / Office</div>
                <div class="sig-sub">Date & Signature</div>
            </div>
            <div class="sig-col">
                <div class="sig-line">Driver</div>
                <div class="sig-sub">I accept the vehicle & cargo</div>
            </div>
            <div class="sig-col">
                <div class="sig-line">Receiver / Consignee</div>
                <div class="sig-sub">Goods received in good condition</div>
            </div>
        </div>

   
        <div class="footer-note">
            This is an official transport document. Any alteration without authorization is invalid.<br>
            Generated on: {{ now()->format('d M Y, h:i A') }} | Trip ID: {{ $trip->id }}
        </div>
    </div>
</body>
</html>