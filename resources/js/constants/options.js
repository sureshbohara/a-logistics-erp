// resources/js/constants/options.js
import { Info, CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';

export const GENDER_OPTIONS = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' },
];

export const PRIORITY_OPTIONS = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'urgent', label: 'Urgent' },
];

export const EMPLOYMENT_TYPES = [
    { value: 'full_time', label: 'Full Time' },
    { value: 'part_time', label: 'Part Time' },
    { value: 'contract', label: 'Contract' },
    { value: 'trip_basis', label: 'Trip Basis' },
];

export const SHIPMENT_MODES = [
    { value: 'air', label: 'Air Freight' },
    { value: 'sea', label: 'Sea Freight' },
    { value: 'land', label: 'Land Transport' },
    { value: 'multimodal', label: 'Multimodal' },
];

export const TENANT_STATUS_OPTIONS = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'suspended', label: 'Suspended' },
];

export const TIMEZONE_OPTIONS = [
    { value: 'Asia/Kathmandu', label: 'Asia/Kathmandu (NPT)' },
    { value: 'UTC', label: 'UTC' },
    { value: 'Asia/Kolkata', label: 'Asia/Kolkata (IST)' },
    { value: 'Asia/Dubai', label: 'Asia/Dubai (GST)' },
    { value: 'Europe/London', label: 'Europe/London (GMT)' },
];

export const RESET_PERIOD_OPTIONS = [
    { value: 'never', label: 'Never Reset' },
    { value: 'daily', label: 'Daily' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'yearly', label: 'Yearly' },
];

export const LOCATION_TYPES = [
    { value: 'seaport', label: 'Seaport' },
    { value: 'airport', label: 'Airport' },
    { value: 'dry_port', label: 'Dry Port' },
    { value: 'icd', label: 'ICD' },
    { value: 'border_point', label: 'Border Point' },
    { value: 'city', label: 'City' },
    { value: 'warehouse', label: 'Warehouse' },
];

export const CHARGE_TYPES = [
    { value: 'revenue', label: 'Revenue' },
    { value: 'cost', label: 'Cost' },
    { value: 'both', label: 'Both' },
];

export const TAX_TYPES = [
    { value: 'vat', label: 'VAT' },
    { value: 'pan', label: 'PAN' },
    { value: 'excise', label: 'Excise' },
    { value: 'tds', label: 'TDS' },
    { value: 'service_tax', label: 'Service Tax' },
    { value: 'customs_duty', label: 'Customs Duty' },
    { value: 'antidumping', label: 'Anti-dumping' },
    { value: 'other', label: 'Other' },
];



export const BRANCH_TYPES = [
    { value: 'head_office', label: 'Head Office' },
    { value: 'branch', label: 'Branch' },
    { value: 'warehouse', label: 'Warehouse' },
    { value: 'remote', label: 'Remote Office' },
];

export const TRANSFER_TYPES = [
    { value: 'employee', label: 'Employee' },
    { value: 'asset', label: 'Asset' },
    { value: 'stock', label: 'Stock Item' },
    { value: 'document', label: 'Document' },
    { value: 'other', label: 'Other' },
];

export const TRANSFER_STATUS_COLORS = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    pending_approval: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    approved: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    in_transit: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    received: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};


export const DOCUMENT_TYPES = [
    { value: 'citizenship', label: 'Citizenship' },
    { value: 'passport', label: 'Passport' },
    { value: 'driving_license', label: 'Driving License' },
    { value: 'pan_card', label: 'PAN Card' },
    { value: 'educational_certificate', label: 'Educational Certificate' },
    { value: 'experience_certificate', label: 'Experience Certificate' },
    { value: 'medical_certificate', label: 'Medical Certificate' },
    { value: 'other', label: 'Other' },
];



export const CUSTOMER_TYPES = [
    { value: 'individual', label: 'Individual' },
    { value: 'corporate',  label: 'Corporate' },
];

export const CUSTOMER_STATUS_OPTIONS = [
    { value: 'active',      label: 'Active' },
    { value: 'inactive',    label: 'Inactive' },
    { value: 'blacklisted', label: 'Blacklisted' },
];




export const SUPPLIER_TYPES = [
    { value: 'service',        label: 'Service Provider' },
    { value: 'product',        label: 'Product Supplier' },
    { value: 'freight',        label: 'Freight Forwarder' },
    { value: 'airline',        label: 'Airline' },
    { value: 'shipping_line',  label: 'Shipping Line' },
];

export const SUPPLIER_STATUS_OPTIONS = [
    { value: 'active',    label: 'Active' },
    { value: 'inactive',  label: 'Inactive' },
    { value: 'suspended', label: 'Suspended' },
];

export const SERVICE_TYPES = [
    { value: 'air_freight',   label: 'Air Freight' },
    { value: 'sea_freight',   label: 'Sea Freight' },
    { value: 'land_freight',  label: 'Land Freight' },
    { value: 'customs_clearance', label: 'Customs Clearance' },
    { value: 'transport',     label: 'Transportation' },
    { value: 'warehousing',   label: 'Warehousing' },
    { value: 'packaging',     label: 'Packaging' },
    { value: 'insurance',     label: 'Insurance' },
    { value: 'other',         label: 'Other' },
];



export const DAY_LABELS = {
    sunday:    { label: 'Sunday',    short: 'Sun', value: 'sunday' },
    monday:    { label: 'Monday',    short: 'Mon', value: 'monday' },
    tuesday:   { label: 'Tuesday',   short: 'Tue', value: 'tuesday' },
    wednesday: { label: 'Wednesday', short: 'Wed', value: 'wednesday' },
    thursday:  { label: 'Thursday',  short: 'Thu', value: 'thursday' },
    friday:    { label: 'Friday',    short: 'Fri', value: 'friday' },
    saturday:  { label: 'Saturday',  short: 'Sat', value: 'saturday' },
};


export const DAY_OPTIONS = [
    { value: 'sunday',    label: 'Sunday' },
    { value: 'monday',    label: 'Monday' },
    { value: 'tuesday',   label: 'Tuesday' },
    { value: 'wednesday', label: 'Wednesday' },
    { value: 'thursday',  label: 'Thursday' },
    { value: 'friday',    label: 'Friday' },
    { value: 'saturday',  label: 'Saturday' },
];


export const DAY_ORDER = [
    'sunday', 'monday', 'tuesday', 'wednesday',
    'thursday', 'friday', 'saturday',
];





export const LEAD_STATUS_OPTIONS = [
    { value: 'new',         label: 'New' },
    { value: 'contacted',   label: 'Contacted' },
    { value: 'qualified',   label: 'Qualified' },
    { value: 'proposal',    label: 'Proposal' },
    { value: 'negotiation', label: 'Negotiation' },
    { value: 'won',         label: 'Won' },
    { value: 'lost',        label: 'Lost' },
];

export const LEAD_SOURCES = [
    { value: 'referral',   label: 'Referral' },
    { value: 'website',    label: 'Website' },
    { value: 'social',     label: 'Social Media' },
    { value: 'walk_in',    label: 'Walk-in' },
    { value: 'cold_call',  label: 'Cold Call' },
    { value: 'email',      label: 'Email Campaign' },
    { value: 'other',      label: 'Other' },
];

export const FOLLOW_UP_TYPES = [
    { value: 'call',    label: 'Phone Call' },
    { value: 'email',   label: 'Email' },
    { value: 'meeting', label: 'Meeting' },
    { value: 'visit',   label: 'Site Visit' },
];

export const FOLLOW_UP_STATUS_OPTIONS = [
    { value: 'pending',     label: 'Pending' },
    { value: 'completed',   label: 'Completed' },
    { value: 'cancelled',   label: 'Cancelled' },
    { value: 'rescheduled', label: 'Rescheduled' },
];




export const QUOTATION_STATUS_OPTIONS = [
    { value: 'draft',     label: 'Draft' },
    { value: 'sent',      label: 'Sent' },
    { value: 'accepted',  label: 'Accepted' },
    { value: 'rejected',  label: 'Rejected' },
    { value: 'expired',   label: 'Expired' },
    { value: 'converted', label: 'Converted' },
];




export const JOB_STATUS_OPTIONS = [
    { value: 'draft',            label: 'Draft' },
    { value: 'open',             label: 'Open' },
    { value: 'in_progress',      label: 'In Progress' },
    { value: 'pending_approval', label: 'Pending Approval' },
    { value: 'completed',        label: 'Completed' },
    { value: 'closed',           label: 'Closed' },
    { value: 'cancelled',        label: 'Cancelled' },
];

export const JOB_PRIORITIES = [
    { value: 'low',    label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high',   label: 'High' },
    { value: 'urgent', label: 'Urgent' },
];



export const JOB_COST_CATEGORIES = [
    { value: 'freight', label: 'Freight' },
    { value: 'customs_duty', label: 'Customs Duty' },
    { value: 'handling', label: 'Handling Charges' },
    { value: 'transportation', label: 'Transportation' },
    { value: 'warehousing', label: 'Warehousing' },
    { value: 'documentation', label: 'Documentation' },
    { value: 'insurance', label: 'Insurance' },
    { value: 'port_charges', label: 'Port Charges' },
    { value: 'clearance', label: 'Clearance Charges' },
    { value: 'other', label: 'Other' },
];

export const SOURCE_MODULE_OPTIONS = [
    { value: 'procurement', label: 'Procurement' },
    { value: 'transport', label: 'Transport' },
    { value: 'customs', label: 'Customs' },
    { value: 'warehouse', label: 'Warehouse' },
    { value: 'operations', label: 'Operations' },
    { value: 'finance', label: 'Finance' },
    { value: 'manual', label: 'Manual Entry' },
];



export const JOB_REVENUE_TYPES = [
    { value: 'freight', label: 'Freight Revenue' },
    { value: 'handling', label: 'Handling Charges' },
    { value: 'transportation', label: 'Transportation Revenue' },
    { value: 'customs_clearance', label: 'Customs Clearance' },
    { value: 'documentation', label: 'Documentation Charges' },
    { value: 'warehousing', label: 'Warehousing Revenue' },
    { value: 'insurance', label: 'Insurance Revenue' },
    { value: 'other', label: 'Other Revenue' },
];




export const SHIPMENT_STATUS_OPTIONS = [
    { value: 'draft', label: 'Draft' },
    { value: 'booked', label: 'Booked' },
    { value: 'in_transit', label: 'In Transit' },
    { value: 'arrived', label: 'Arrived' },
    { value: 'customs_hold', label: 'Customs Hold' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'cancelled', label: 'Cancelled' },
];




export const CONTAINER_TYPES = [
    { value: '20GP', label: '20ft General Purpose', size: '20ft' },
    { value: '40GP', label: '40ft General Purpose', size: '40ft' },
    { value: '40HC', label: '40ft High Cube',       size: '40ft' },
    { value: '45HC', label: '45ft High Cube',       size: '45ft' },
    { value: '20RF', label: '20ft Reefer',          size: '20ft' },
    { value: '40RF', label: '40ft Reefer',          size: '40ft' },
    { value: '20OT', label: '20ft Open Top',        size: '20ft' },
    { value: '40OT', label: '40ft Open Top',        size: '40ft' },
    { value: '20FR', label: '20ft Flat Rack',       size: '20ft' },
    { value: '40FR', label: '40ft Flat Rack',       size: '40ft' },
];

export const CONTAINER_STATUS_OPTIONS = [
    { value: 'empty',      label: 'Empty' },
    { value: 'loaded',     label: 'Loaded' },
    { value: 'in_transit', label: 'In Transit' },
    { value: 'at_port',    label: 'At Port' },
    { value: 'delivered',  label: 'Delivered' },
    { value: 'returned',   label: 'Returned' },
];

export const CONTAINER_STATUS_COLORS = {
    empty:      'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    loaded:     'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    in_transit: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
    at_port:    'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    delivered:  'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    returned:   'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
};



export const PACKAGE_TYPES = [
    { value: 'carton', label: 'Carton' },
    { value: 'pallet', label: 'Pallet' },
    { value: 'crate', label: 'Crate' },
    { value: 'drum', label: 'Drum' },
    { value: 'bag', label: 'Bag' },
    { value: 'box', label: 'Box' },
    { value: 'bundle', label: 'Bundle' },
    { value: 'roll', label: 'Roll' },
    { value: 'container', label: 'Container' },
    { value: 'other', label: 'Other' },
];





export const TRACKING_EVENT_TYPES = [
    { value: 'booking_confirmed', label: 'Booking Confirmed' },
    { value: 'picked_up',         label: 'Picked Up' },
    { value: 'arrived_origin',    label: 'Arrived at Origin' },
    { value: 'departed_origin',   label: 'Departed Origin' },
    { value: 'in_transit',        label: 'In Transit' },
    { value: 'arrived_transit',   label: 'Arrived at Transit Hub' },
    { value: 'departed_transit',  label: 'Departed Transit Hub' },
    { value: 'arrived_destination', label: 'Arrived at Destination' },
    { value: 'customs_clearance', label: 'Customs Clearance' },
    { value: 'customs_hold',      label: 'Customs Hold' },
    { value: 'out_for_delivery',  label: 'Out for Delivery' },
    { value: 'delivered',         label: 'Delivered' },
    { value: 'exception',         label: 'Exception' },
    { value: 'returned',          label: 'Returned' },
];

export const TRACKING_STATUSES = [
    { value: 'pending',     label: 'Pending' },
    { value: 'in_transit',  label: 'In Transit' },
    { value: 'at_hub',      label: 'At Hub' },
    { value: 'customs',     label: 'Customs' },
    { value: 'delivered',   label: 'Delivered' },
    { value: 'exception',   label: 'Exception' },
    { value: 'cancelled',   label: 'Cancelled' },
];

export const TRACKING_STATUS_COLORS = {
    pending:    'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    in_transit: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    at_hub:     'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
    customs:    'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    delivered:  'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    exception:  'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    cancelled:  'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
};

export const TRACKING_SOURCES = [
    { value: 'manual',      label: 'Manual Entry' },
    { value: 'carrier_api', label: 'Carrier API' },
    { value: 'email',       label: 'Email Notification' },
];




export const COST_TYPES = [
    { value: 'freight',        label: 'Freight (Carrier Charge)' },
    { value: 'thc',            label: 'THC (Terminal Handling)' },
    { value: 'customs_duty',   label: 'Customs Duty' },
    { value: 'transport',      label: 'Local Transport' },
    { value: 'insurance',      label: 'Insurance' },
    { value: 'documentation',  label: 'Documentation' },
    { value: 'warehouse',      label: 'Warehouse/Storage' },
    { value: 'handling',       label: 'Handling Charge' },
    { value: 'survey',         label: 'Survey/Inspection' },
    { value: 'fumigation',     label: 'Fumigation' },
    { value: 'seal_charge',    label: 'Seal Charge' },
    { value: 'other',          label: 'Other' },
];

export const COST_STATUS_OPTIONS = [
    { value: 'pending',   label: 'Pending' },
    { value: 'approved',  label: 'Approved' },
    { value: 'invoiced',  label: 'Invoiced' },
    { value: 'paid',      label: 'Paid' },
    { value: 'cancelled', label: 'Cancelled' },
];

export const COST_STATUS_COLORS = {
    pending:   'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    approved:  'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    invoiced:  'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    paid:      'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};




// Customs Module Options
export const CUSTOMS_STATUS_OPTIONS = [
    { value: 'draft', label: 'Draft' },
    { value: 'documents_pending', label: 'Documents Pending' },
    { value: 'documents_verified', label: 'Documents Verified' },
    { value: 'declaration_submitted', label: 'Declaration Submitted' },
    { value: 'duty_assessed', label: 'Duty Assessed' },
    { value: 'duty_paid', label: 'Duty Paid' },
    { value: 'inspection_required', label: 'Inspection Required' },
    { value: 'inspection_completed', label: 'Inspection Completed' },
    { value: 'cleared', label: 'Cleared' },
    { value: 'released', label: 'Released' },
    { value: 'held', label: 'Held' },
    { value: 'cancelled', label: 'Cancelled' },
];

export const DECLARATION_TYPES = [
    { value: 'import', label: 'Import' },
    { value: 'export', label: 'Export' },
    { value: 'transit', label: 'Transit' },
    { value: 'bonded', label: 'Bonded' },
];

export const DOCUMENT_VERIFICATION_STATUS = [
    { value: 'pending', label: 'Pending' },
    { value: 'verified', label: 'Verified' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'expired', label: 'Expired' },
];

export const DECLARATION_STATUS = [
    { value: 'draft', label: 'Draft' },
    { value: 'submitted', label: 'Submitted' },
    { value: 'under_review', label: 'Under Review' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'amended', label: 'Amended' },
];



export const RATE_TYPES = [
    { value: 'percentage', label: 'Percentage' },
    { value: 'fixed', label: 'Fixed' },
    { value: 'specific', label: 'Specific' },
];

export const PAYMENT_STATUS = [
    { value: 'pending', label: 'Pending' },
    { value: 'paid', label: 'Paid' },
    { value: 'failed', label: 'Failed' },
    { value: 'refunded', label: 'Refunded' },
];





export const TRIP_TYPES = [
    { value: 'single', label: 'Single Trip' },
    { value: 'round_trip', label: 'Round Trip' },
    { value: 'multi_drop', label: 'Multi Drop' },
];

export const TRIP_STATUS_OPTIONS = [
    { value: 'scheduled', label: 'Scheduled' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'paused', label: 'Paused' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
];





export const VEHICLE_TYPES = [
    { value: 'truck', label: 'Truck' },
    { value: 'pickup', label: 'Pickup' },
    { value: 'van', label: 'Van' },
    { value: 'container_truck', label: 'Container Truck' },
    { value: 'tanker', label: 'Tanker' },
    { value: 'trailer', label: 'Trailer' },
    { value: 'other', label: 'Other' },
];

export const OWNERSHIP_TYPES = [
    { value: 'owned', label: 'Owned' },
    { value: 'rented', label: 'Rented' },
    { value: 'leased', label: 'Leased' },
    { value: 'attached', label: 'Attached' },
];

export const VEHICLE_STATUS_OPTIONS = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'maintenance', label: 'Maintenance' },
    { value: 'retired', label: 'Retired' },
];

export const VEHICLE_CATEGORIES = [
    { value: 'light', label: 'Light Vehicle' },
    { value: 'medium', label: 'Medium Vehicle' },
    { value: 'heavy', label: 'Heavy Vehicle' },
    { value: 'commercial', label: 'Commercial Vehicle' },
    { value: 'special_purpose', label: 'Special Purpose Vehicle' },
    { value: 'other', label: 'Other' },
];








export const DRIVER_STATUS_OPTIONS = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'suspended', label: 'Suspended' },
    { value: 'terminated', label: 'Terminated' },
];

export const BLOOD_GROUPS = [
    { value: 'A+', label: 'A+' },
    { value: 'A-', label: 'A-' },
    { value: 'B+', label: 'B+' },
    { value: 'B-', label: 'B-' },
    { value: 'AB+', label: 'AB+' },
    { value: 'AB-', label: 'AB-' },
    { value: 'O+', label: 'O+' },
    { value: 'O-', label: 'O-' },
];

export const LICENSE_CATEGORIES = [
    { value: 'A', label: 'A - Motorcycle' },
    { value: 'B', label: 'B - Car / Jeep / Van' },
    { value: 'C', label: 'C - Tempo / Auto Rickshaw' },
    { value: 'D', label: 'D - Power Tiller' },
    { value: 'E', label: 'E - Tractor' },
    { value: 'F', label: 'F - Mini Bus / Mini Truck' },
    { value: 'G', label: 'G - Truck / Bus / Lorry' },
    { value: 'H', label: 'H - Road Roller / Dozer' },
    { value: 'I', label: 'I - Crane / Fire Brigade' },
    { value: 'J', label: 'J - Other Heavy Equipment' },
];








export const ACCOUNT_TYPES = [
    { value: 'asset', label: 'Asset' },
    { value: 'liability', label: 'Liability' },
    { value: 'equity', label: 'Equity' },
    { value: 'revenue', label: 'Revenue' },
    { value: 'expense', label: 'Expense' },
];

export const ACCOUNT_GROUPS = [
    { value: 'current_asset',         label: 'Current Asset' },
    { value: 'fixed_asset',           label: 'Fixed Asset' },
    { value: 'current_liability',     label: 'Current Liability' },
    { value: 'long_term_liability',   label: 'Long Term Liability' },
    { value: 'capital',               label: 'Capital' },
    { value: 'income',                label: 'Income' },
    { value: 'cogs',                  label: 'COGS' },
    { value: 'operating_expense',     label: 'Operating Expense' },
    { value: 'other_income',          label: 'Other Income' },
    { value: 'other_expense',         label: 'Other Expense' },
];

export const DEBIT_CREDIT = [
    { value: 'debit',  label: 'Debit' },
    { value: 'credit', label: 'Credit' },
];

export const ACCOUNT_TYPE_OPTIONS = [
    { value: 'current',  label: 'Current' },
    { value: 'savings',  label: 'Savings' },
    { value: 'fd',       label: 'Fixed Deposit' },
    { value: 'od',       label: 'Overdraft' },
];




export const PAYMENT_STATUS_OPTIONS = [
    { value: 'draft',      label: 'Draft' },
    { value: 'confirmed',  label: 'Confirmed' },
    { value: 'reconciled', label: 'Reconciled' },
    { value: 'cancelled',  label: 'Cancelled' },
];



export const INVOICE_STATUS_OPTIONS = [
    { value: 'draft', label: 'Draft' },
    { value: 'sent', label: 'Sent' },
    { value: 'partial', label: 'Partially Paid' },
    { value: 'paid', label: 'Paid' },
    { value: 'overdue', label: 'Overdue' },
    { value: 'cancelled', label: 'Cancelled' },
    { value: 'written_off', label: 'Written Off' },
];

export const PAYMENT_DIRECTION_OPTIONS = [
    { value: 'inbound',  label: 'Inbound (Received)' },
    { value: 'outbound', label: 'Outbound (Paid)' },
];

export const PAYMENT_METHODS = [
    { value: 'cash',   label: 'Cash' },
    { value: 'cheque', label: 'Cheque' },
    { value: 'bank',   label: 'Bank Transfer' },
    { value: 'online', label: 'Online' },
    { value: 'card',   label: 'Card' },
];


export const SEVERITY_META = {
    info:    { icon: Info,          bg: 'bg-blue-50 dark:bg-blue-900/20',       text: 'text-blue-600 dark:text-blue-400',       border: 'border-blue-200 dark:border-blue-800' },
    success: { icon: CheckCircle2,  bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-200 dark:border-emerald-800' },
    warning: { icon: AlertTriangle, bg: 'bg-amber-50 dark:bg-amber-900/20',     text: 'text-amber-600 dark:text-amber-400',     border: 'border-amber-200 dark:border-amber-800' },
    danger:  { icon: AlertCircle,   bg: 'bg-red-50 dark:bg-red-900/20',         text: 'text-red-600 dark:text-red-400',         border: 'border-red-200 dark:border-red-800' },
};