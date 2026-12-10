<?php

namespace App\Services\Notification;

use App\Jobs\SendNotificationEmail;
use App\Models\Notification\{Alert, NotificationLog};
use App\Models\Auth\User;

class NotificationService
{
    public function createAlert(User $user, string $type, string $title, string $message, ?string $actionUrl = null, string $severity = 'info', ?string $sourceType = null, ?string $sourceId = null): void
    {
        Alert::create([
            'tenant_id'   => $user->tenant_id,
            'user_id'     => $user->id,
            'alert_type'  => $type,
            'title'       => $title,
            'message'     => $message,
            'severity'    => $severity,
            'action_url'  => $actionUrl,
            'source_type' => $sourceType,
            'source_id'   => $sourceId,
        ]);
    }

    public function logAndSendNotification(User $user, string $channel, string $recipient, string $subject, string $body, array $metadata = []): void
    {
        $log = NotificationLog::create([
            'tenant_id' => $user->tenant_id,
            'user_id'   => $user->id,
            'channel'   => $channel,
            'recipient' => $recipient,
            'subject'   => $subject,
            'body'      => $body,
            'status'    => 'pending',
            'metadata'  => $metadata,
        ]);
        
        if ($channel === 'email') {
            SendNotificationEmail::dispatch($log);
        }
    }

    public function notifyJobAssignment(User $employee, $job): void
    {
        $message = "You have been assigned to a new job: {$job->job_number} - {$job->job_title}";
        $url = route('jobs.show', $job->id);

        $this->createAlert(
            user: $employee,
            type: 'job_assigned',
            title: 'New Job Assigned',
            message: $message,
            actionUrl: $url,
            severity: 'info',
            sourceType: get_class($job),
            sourceId: (string) $job->id
        );

        $this->logAndSendNotification(
            user: $employee,
            channel: 'email',
            recipient: $employee->email,
            subject: 'New Job Assigned: ' . $job->job_number,
            body: $message . "\n\nView details: " . url($url),
            metadata: ['job_id' => (string) $job->id]
        );
    }
}
