<?php

namespace App\Jobs;

use App\Mail\GenericMail;
use App\Models\Notification\NotificationLog;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Mail;

class SendNotificationEmail implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $tries = 3;
    public $backoff = [60, 300, 900]; 
    public function __construct(public NotificationLog $log){}

    public function handle(): void
    {
        try {
            Mail::to($this->log->recipient)
                ->send(new GenericMail($this->log->subject, $this->log->body));

            $this->log->update([
                'status' => 'sent',
                'sent_at' => now(),
            ]);
        } catch (\Exception $e) {
            if ($this->attempts() >= $this->tries) {
                $this->log->update([
                    'status' => 'failed',
                    'failed_at' => now(),
                    'failure_reason' => $e->getMessage(),
                ]);
            }
            throw $e; 
        }
    }
}