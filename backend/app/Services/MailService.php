<?php

namespace App\Services;

use App\Models\Order;
use App\Models\User;
use App\Models\Invoice;
use Illuminate\Support\Facades\Log;
use Symfony\Component\Mailer\Transport;
use Symfony\Component\Mailer\Mailer;
use Symfony\Component\Mime\Email;
use Symfony\Component\Mime\Address;

class MailService
{
    private $mailer;
    private $fromEmail;
    private $fromName;

    public function __construct()
    {
        $this->fromEmail = config('mail.from.address', 'info@thewebvale.com');
        $this->fromName = config('mail.from.name', 'Estele Jewelry');
        
        try {
            $host = env('MAIL_HOST', 'smtpout.secureserver.net');
            $port = env('MAIL_PORT', 465);
            $user = urlencode(env('MAIL_USERNAME', 'info@thewebvale.com'));
            $pass = urlencode(env('MAIL_PASSWORD', 'Global5972@'));
            
            $dsn = "smtps://{$user}:{$pass}@{$host}:{$port}";
            $transport = Transport::fromDsn($dsn);
            $this->mailer = new Mailer($transport);
        } catch (\Exception $e) {
            Log::warning("Could not initialize custom SMTP transport: " . $e->getMessage());
        }
    }

    public function sendRawEmail(string $toEmail, string $subject, string $htmlContent): bool
    {
        try {
            if ($this->mailer) {
                $email = (new Email())
                    ->from(new Address($this->fromEmail, $this->fromName))
                    ->to($toEmail)
                    ->subject($subject)
                    ->html($htmlContent);

                $this->mailer->send($email);
                Log::info("SMTP Email sent successfully to {$toEmail}: {$subject}");
                return true;
            }
        } catch (\Exception $e) {
            Log::error("SMTP Dispatch Error for {$toEmail}: " . $e->getMessage());
        }
        return false;
    }

    public function sendPasswordResetEmail(string $email, string $token, string $name = 'Valued Customer'): bool
    {
        $resetUrl = env('FRONTEND_URL', 'http://localhost:5173') . "/reset-password?token={$token}&email=" . urlencode($email);
        $subject = "Estele — Password Reset Request";
        
        $html = "
        <div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #eaeaea; border-radius: 12px; overflow: hidden;'>
            <div style='background: #111111; padding: 30px 20px; text-align: center;'>
                <h1 style='color: #d4af37; margin: 0; font-family: serif; letter-spacing: 2px;'>ESTELE</h1>
                <p style='color: #ffffff; margin: 5px 0 0 0; font-size: 12px; letter-spacing: 1px;'>TRUSTED SINCE 1989</p>
            </div>
            <div style='padding: 30px 25px; color: #333333;'>
                <h2 style='font-size: 20px; color: #111111; margin-top: 0;'>Reset Your Password</h2>
                <p>Hello <strong>{$name}</strong>,</p>
                <p>We received a request to reset the password for your Estele Jewelry account. Click the button below to set a new password:</p>
                <div style='text-align: center; margin: 30px 0;'>
                    <a href='{$resetUrl}' style='background: #cb6b88; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block; letter-spacing: 1px;'>RESET PASSWORD</a>
                </div>
                <p style='font-size: 13px; color: #666666;'>This password reset link is valid for 60 minutes. If you did not request a password reset, you can safely ignore this email.</p>
                <hr style='border: none; border-top: 1px solid #eeeeee; margin: 25px 0;' />
                <p style='font-size: 12px; color: #999999; margin: 0;'>Warm regards,<br/><strong>Estele Customer Concierge Team</strong><br/>TheWebVale / Estele Official</p>
            </div>
        </div>
        ";

        return $this->sendRawEmail($email, $subject, $html);
    }

    public function sendOrderConfirmationEmail(Order $order): bool
    {
        $subject = "Estele Order Confirmed — #{$order->order_number}";
        $itemsHtml = "";
        foreach ($order->items as $item) {
            $itemsHtml .= "
            <tr>
                <td style='padding: 10px; border-bottom: 1px solid #eee;'>{$item->product_name}</td>
                <td style='padding: 10px; border-bottom: 1px solid #eee; text-align: center;'>{$item->quantity}</td>
                <td style='padding: 10px; border-bottom: 1px solid #eee; text-align: right;'>₹" . number_format($item->total_price, 2) . "</td>
            </tr>";
        }

        $html = "
        <div style='font-family: Arial, sans-serif; max-width: 620px; margin: 0 auto; background: #ffffff; border: 1px solid #eaeaea; border-radius: 12px; overflow: hidden;'>
            <div style='background: #111111; padding: 25px 20px; text-align: center;'>
                <h1 style='color: #d4af37; margin: 0; font-family: serif;'>ESTELE</h1>
                <p style='color: #ffffff; margin: 5px 0 0 0; font-size: 12px;'>Order Confirmation</p>
            </div>
            <div style='padding: 30px 25px; color: #333333;'>
                <h2 style='color: #111111; margin-top: 0;'>Thank you for your order, {$order->customer_name}!</h2>
                <p>We are delighted to confirm that your order <strong>#{$order->order_number}</strong> has been received and is being prepared with utmost care.</p>
                
                <table style='width: 100%; border-collapse: collapse; margin: 20px 0;'>
                    <thead>
                        <tr style='background: #f9f9f9;'>
                            <th style='padding: 10px; text-align: left;'>Item</th>
                            <th style='padding: 10px; text-align: center;'>Qty</th>
                            <th style='padding: 10px; text-align: right;'>Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        {$itemsHtml}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colspan='2' style='padding: 10px; text-align: right; font-weight: bold;'>Subtotal:</td>
                            <td style='padding: 10px; text-align: right;'>₹" . number_format($order->subtotal, 2) . "</td>
                        </tr>
                        <tr>
                            <td colspan='2' style='padding: 10px; text-align: right; color: #cb6b88; font-weight: bold;'>Discount:</td>
                            <td style='padding: 10px; text-align: right; color: #cb6b88;'>-₹" . number_format($order->discount_amount, 2) . "</td>
                        </tr>
                        <tr>
                            <td colspan='2' style='padding: 10px; text-align: right; font-weight: bold;'>Grand Total:</td>
                            <td style='padding: 10px; text-align: right; font-weight: bold; font-size: 16px; color: #111111;'>₹" . number_format($order->total_amount, 2) . "</td>
                        </tr>
                    </tfoot>
                </table>

                <div style='background: #fdf8f4; border-left: 4px solid #d4af37; padding: 15px; border-radius: 4px; margin: 20px 0;'>
                    <p style='margin: 0; font-size: 13px;'><strong>Payment Method:</strong> " . strtoupper($order->payment_method) . " (" . ucfirst($order->payment_status) . ")<br/>
                    <strong>Delivery Status:</strong> Processing at our Mumbai Jewelry Hub</p>
                </div>

                <p style='font-size: 12px; color: #999999;'>For any queries, reach us at <a href='mailto:info@thewebvale.com'>info@thewebvale.com</a>.</p>
            </div>
        </div>
        ";

        return $this->sendRawEmail($order->customer_email, $subject, $html);
    }
}
