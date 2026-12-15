<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class OrderStatusUpdated extends Notification
{
    use Queueable;

    public $orderCode;
    public $status;
    public $remarks;

    public function __construct($orderCode, $status, $remarks = null)
    {
        $this->orderCode = $orderCode;
        $this->status = $status;
        $this->remarks = $remarks;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toDatabase(object $notifiable): array
    {
        return [
            'title' => 'Laundry Order Update',
            'message' => 'Your laundry order is now: ' . $this->status,
            'order_code' => $this->orderCode,
            'status' => $this->status,
            'remarks' => $this->remarks,
        ];
    }
}
