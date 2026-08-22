<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Models\Order;
use App\Services\MailService;
use Illuminate\Http\Request;

class InvoiceController extends Controller
{
    protected $mailService;

    public function __construct(MailService $mailService)
    {
        $this->mailService = $mailService;
    }

    public function index(Request $request)
    {
        $query = Invoice::with(['order.items'])->latest();

        if ($request->has('q') && $request->q) {
            $term = $request->q;
            $query->where('invoice_number', 'like', "%{$term}%")
                  ->orWhereHas('order', function ($q) use ($term) {
                      $q->where('customer_name', 'like', "%{$term}%")
                        ->orWhere('order_number', 'like', "%{$term}%");
                  });
        }

        $invoices = $query->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $invoices->items(),
            'total' => $invoices->total(),
        ]);
    }

    public function show($idOrNumber)
    {
        $invoice = Invoice::with(['order.items', 'order.user'])
            ->where('id', $idOrNumber)
            ->orWhere('invoice_number', $idOrNumber)
            ->firstOrFail();

        return response()->json(['success' => true, 'invoice' => $invoice]);
    }

    public function sendEmail(Request $request, $id)
    {
        $invoice = Invoice::with('order.items')->findOrFail($id);
        $this->mailService->sendOrderConfirmationEmail($invoice->order);

        return response()->json([
            'success' => true,
            'message' => "Invoice #{$invoice->invoice_number} dispatched to {$invoice->order->customer_email}",
        ]);
    }
}
