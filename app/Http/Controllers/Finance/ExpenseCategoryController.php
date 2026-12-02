<?php

namespace App\Http\Controllers\Finance;

use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\ExpenseCategoryRequest;
use App\Models\Finance\ExpenseCategory;
use App\Services\Finance\ExpenseCategoryService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ExpenseCategoryController extends Controller
{
    public function __construct(protected ExpenseCategoryService $service) {}

    public function index(Request $request)
    {
        return Inertia::render('Finance/ExpenseCategories/Index', [
            'categories' => $this->service->getAll($request->all()),
            ...$this->service->getDropdownData(),
        ]);
    }

    public function store(ExpenseCategoryRequest $request)
    {
        $this->service->create($request->validated());
        return back()->with('success', 'Category created successfully.');
    }

    public function update(ExpenseCategoryRequest $request, ExpenseCategory $category)
    {
        $this->service->update($category, $request->validated());
        return back()->with('success', 'Category updated successfully.');
    }

    public function destroy(ExpenseCategory $category)
    {
        $this->service->delete($category);
        return back()->with('success', 'Category deleted successfully.');
    }

    public function updateStatus(Request $request, ExpenseCategory $category)
    {
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->update($category, ['is_active' => $request->boolean('is_active')]);
        return back()->with('success', 'Status updated successfully.');
    }
}