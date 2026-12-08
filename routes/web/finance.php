<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Finance\{
    BankController, BankAccountController, BankTransactionController,
    BankReconciliationController, ChartOfAccountController, AccountingPeriodController,
    JournalEntryController, InvoiceController, PaymentController,
    CreditNoteController, DebitNoteController, BillController,
    ExpenseCategoryController, ExpenseController
};

Route::prefix('finance')->name('finance.')->group(function () {
    Route::resource('banks', BankController::class);
    Route::post('banks/{bank}/status', [BankController::class, 'updateStatus'])->name('banks.status');

    Route::resource('bank-accounts', BankAccountController::class);
    Route::post('bank-accounts/{bankAccount}/status', [BankAccountController::class, 'updateStatus'])->name('bank-accounts.status');

    Route::resource('bank-transactions', BankTransactionController::class);
    Route::post('bank-transactions/{bankTransaction}/reconcile', [BankTransactionController::class, 'reconcile'])->name('bank-transactions.reconcile');

    Route::resource('bank-reconciliations', BankReconciliationController::class);
    Route::post('bank-reconciliations/{bankReconciliation}/complete', [BankReconciliationController::class, 'complete'])->name('bank-reconciliations.complete');

    Route::resource('chart-of-accounts', ChartOfAccountController::class);
    Route::post('chart-of-accounts/{chartOfAccount}/status', [ChartOfAccountController::class, 'updateStatus'])->name('chart-of-accounts.status');

    Route::resource('accounting-periods', AccountingPeriodController::class);
    Route::post('accounting-periods/{accountingPeriod}/close', [AccountingPeriodController::class, 'close'])->name('accounting-periods.close');

    Route::resource('journal-entries', JournalEntryController::class);
    Route::post('journal-entries/{journalEntry}/post', [JournalEntryController::class, 'post'])->name('journal-entries.post');
    Route::post('journal-entries/{journalEntry}/reverse', [JournalEntryController::class, 'reverse'])->name('journal-entries.reverse');

    Route::resource('invoices', InvoiceController::class);
    Route::post('invoices/{invoice}/status', [InvoiceController::class, 'updateStatus'])->name('invoices.status');
    Route::post('invoices/{invoice}/send', [InvoiceController::class, 'send'])->name('invoices.send');
    Route::post('invoices/{invoice}/mark-paid', [InvoiceController::class, 'markPaid'])->name('invoices.mark-paid');

    Route::get('invoices/{invoice}/download-pdf', [InvoiceController::class, 'downloadPdf'])
        ->name('invoices.download-pdf');
        
    Route::get('invoices/{invoice}/preview-pdf', [InvoiceController::class, 'previewPdf'])
        ->name('invoices.preview-pdf');


    Route::resource('credit-notes', CreditNoteController::class);
    Route::post('credit-notes/{creditNote}/apply', [CreditNoteController::class, 'apply'])->name('credit-notes.apply');

    Route::resource('bills', BillController::class);
    Route::post('bills/{bill}/status', [BillController::class, 'updateStatus'])->name('bills.status');
    Route::post('bills/{bill}/mark-paid', [BillController::class, 'markPaid'])->name('bills.mark-paid');

    Route::resource('debit-notes', DebitNoteController::class);
    Route::post('debit-notes/{debitNote}/apply', [DebitNoteController::class, 'apply'])->name('debit-notes.apply');

    Route::resource('payments', PaymentController::class);
    Route::post('payments/{payment}/confirm', [PaymentController::class, 'confirm'])->name('payments.confirm');
    Route::post('payments/{payment}/reconcile', [PaymentController::class, 'reconcile'])->name('payments.reconcile');


    Route::get('payments/{payment}/download-pdf', [PaymentController::class, 'downloadPdf'])->name('payments.download-pdf');
    Route::get('payments/{payment}/preview-pdf', [PaymentController::class, 'previewPdf'])->name('payments.preview-pdf');


    Route::resource('expense-categories', ExpenseCategoryController::class);
    Route::post('expense-categories/{expenseCategory}/status', [ExpenseCategoryController::class, 'updateStatus'])->name('expense-categories.status');

    Route::resource('expenses', ExpenseController::class);
    Route::post('expenses/{expense}/status', [ExpenseController::class, 'updateStatus'])->name('expenses.status');
    Route::post('expenses/{expense}/approve', [ExpenseController::class, 'approve'])->name('expenses.approve');
    Route::post('expenses/{expense}/reject', [ExpenseController::class, 'reject'])->name('expenses.reject');

    
});