<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #334155; background-color: #f8fafc; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
        .header { background-color: #059669; color: white; padding: 20px; text-align: center; }
        .header h2 { margin: 0; font-size: 24px; font-weight: bold; }
        .content { padding: 30px; }
        .content p { margin-bottom: 15px; }
        .footer { text-align: center; font-size: 12px; color: #64748b; padding: 20px; background-color: #f1f5f9; border-top: 1px solid #e2e8f0; }
        .btn { display: inline-block; padding: 10px 20px; background-color: #059669; color: white !important; text-decoration: none; border-radius: 6px; font-weight: 600; margin-top: 10px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2>Logiify ERP</h2>
        </div>
        <div class="content">
            <p>Hello,</p>
            <p>{!! nl2br(e($bodyContent)) !!}</p>
            
            <p style="margin-top: 30px;">
                Best regards,<br>
                <strong>The Logiify ERP Team</strong>
            </p>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} Logiify ERP. All rights reserved.</p>
            <p>This is an automated system notification, please do not reply to this email.</p>
        </div>
    </div>
</body>
</html>