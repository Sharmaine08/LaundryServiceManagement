<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Laundry Staff Dashboard</title>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Fraunces:wght@500;600&display=swap" rel="stylesheet">

    <style>
        :root {
            --ink: #1d3a3f;
            --ink-soft: #4c6469;
            --muted: #8a9a9e;
            --accent: #1f7a72;
            --accent-dark: #17605a;
            --accent-tint: #e6f2f0;
            --bg: #f5f8f7;
            --white: #ffffff;
            --line: #e3ebea;
        }

        * { box-sizing: border-box; }

        body {
            margin: 0;
            font-family: "DM Sans", "Segoe UI", Arial, sans-serif;
            background: var(--bg);
            color: var(--ink);
            line-height: 1.5;
            -webkit-font-smoothing: antialiased;
        }

        button, input, select, textarea { font: inherit; }
        button { cursor: pointer; }

        :focus-visible {
            outline: 2px solid var(--accent);
            outline-offset: 2px;
        }

        /* ---------- Header ---------- */
        header {
            background: var(--white);
            border-bottom: 1px solid var(--line);
            padding: 0 5%;
            min-height: 68px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 15px;
        }

        header h2 {
            font-family: Fraunces, Georgia, serif;
            font-weight: 600;
            font-size: 19px;
            margin: 0;
        }

        header form { margin: 0; }

        .logout {
            background: transparent;
            color: var(--ink);
            border: 1px solid var(--line);
            padding: 8px 16px;
            border-radius: 8px;
            font-size: 13px;
            font-weight: 500;
            transition: background .15s, border-color .15s;
        }

        .logout:hover {
            background: var(--bg);
            border-color: #cfdcda;
        }

        /* ---------- Main ---------- */
        main {
            width: min(1360px, 92%);
            margin: 40px auto;
        }

        .welcome { margin-bottom: 28px; }

        .welcome h1 {
            font-family: Fraunces, Georgia, serif;
            font-weight: 500;
            font-size: 32px;
            letter-spacing: -.01em;
            margin: 0 0 6px;
        }

        .welcome p {
            color: var(--ink-soft);
            font-size: 15px;
            margin: 0;
        }

        /* ---------- Alerts ---------- */
        .success, .error {
            padding: 13px 16px;
            border-radius: 10px;
            margin-bottom: 16px;
            font-size: 14px;
        }

        .success {
            background: #eaf6f1;
            color: #17694a;
            border: 1px solid #cfe9dd;
        }

        .error {
            background: #fdf0ef;
            color: #a3322c;
            border: 1px solid #f4d3d0;
        }

        /* ---------- Search ---------- */
        .search-box { margin-bottom: 18px; }

        .search-box form {
            display: flex;
            gap: 10px;
        }

        input, select, textarea {
            width: 100%;
            padding: 10px 12px;
            border: 1px solid #d5e0de;
            background: var(--white);
            color: var(--ink);
            border-radius: 8px;
            margin-top: 5px;
            font-size: 13px;
            transition: border-color .15s, box-shadow .15s;
        }

        input:focus, select:focus, textarea:focus {
            outline: none;
            border-color: var(--accent);
            box-shadow: 0 0 0 3px rgba(31,122,114,.14);
        }

        .search-box input {
            margin: 0;
            font-size: 14px;
            padding: 12px 14px;
        }

        .search-button {
            background: var(--accent);
            color: white;
            border: 0;
            border-radius: 8px;
            padding: 12px 24px;
            font-size: 14px;
            font-weight: 600;
            transition: background .15s;
        }

        .search-button:hover { background: var(--accent-dark); }

        /* ---------- Table ---------- */
        .table-container {
            background: var(--white);
            border: 1px solid var(--line);
            border-radius: 12px;
            overflow-x: auto;
        }

        .table-heading {
            padding: 22px 24px;
            border-bottom: 1px solid var(--line);
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
            min-width: 0;
        }

        .table-heading h2 {
            font-family: Fraunces, Georgia, serif;
            font-weight: 500;
            font-size: 21px;
            margin: 0;
        }

        .table-heading p {
            margin: 0;
            background: var(--accent-tint);
            color: var(--accent-dark);
            border-radius: 20px;
            padding: 6px 14px;
            font-size: 12px;
            font-weight: 600;
            white-space: nowrap;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            min-width: 1100px;
        }

        th {
            background: #fafcfc;
            color: var(--muted);
            font-size: 12px;
            font-weight: 500;
            padding: 12px 20px;
            text-align: left;
            border-bottom: 1px solid var(--line);
            white-space: nowrap;
        }

        td {
            padding: 20px;
            text-align: left;
            border-top: 1px solid var(--line);
            vertical-align: top;
            font-size: 13px;
            line-height: 1.65;
        }

        tbody tr:first-child td { border-top: none; }
        tbody tr:hover { background: #fbfdfc; }

        td small {
            color: var(--muted);
            font-size: 12px;
        }

        td strong { font-weight: 600; }

        /* ---------- Status ---------- */
        .status {
            display: inline-flex;
            align-items: center;
            gap: 7px;
            background: var(--accent-tint);
            color: var(--accent-dark);
            padding: 5px 11px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
        }

        .status::before {
            content: "";
            width: 6px;
            height: 6px;
            border-radius: 50%;
            background: currentColor;
        }

        .history {
            color: var(--muted);
            font-size: 12px;
            margin-top: 14px;
            border-left: 2px solid var(--line);
            padding-left: 12px;
        }

        /* ---------- Update form ---------- */
        .update-form { min-width: 210px; }

        .update-form label {
            display: block;
            color: var(--ink-soft);
            font-size: 12px;
            font-weight: 500;
            margin-top: 10px;
        }

        .update-form label:first-child { margin-top: 0; }

        .update-form input,
        .update-form select,
        .update-form textarea {
            font-size: 12px;
            padding: 9px 10px;
            margin-top: 4px;
        }

        .update-button {
            background: var(--ink);
            color: white;
            border: 0;
            border-radius: 8px;
            padding: 10px;
            margin-top: 14px;
            width: 100%;
            font-size: 13px;
            font-weight: 600;
            transition: background .15s;
        }

        .update-button:hover { background: #2c555c; }

        .closed {
            display: inline-block;
            color: var(--muted);
            background: #f0f4f4;
            padding: 7px 12px;
            border-radius: 8px;
            font-size: 12px;
            font-weight: 500;
        }

        .empty-row {
            text-align: center;
            padding: 50px 20px;
            color: var(--muted);
        }

        .pagination {
            padding: 16px 22px;
            border-top: 1px solid var(--line);
            font-size: 13px;
        }

        .pagination nav {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
            flex-wrap: wrap;
        }

        .pagination a,
        .pagination span { color: var(--ink); }

        .pagination svg {
            width: 17px;
            height: 17px;
        }

        /* ---------- Responsive ---------- */
        @media (max-width: 600px) {
            main { width: 94%; margin: 24px auto; }
            header { padding: 12px 4%; }
            header h2 { font-size: 16px; }
            .welcome h1 { font-size: 25px; }
            .search-box form { flex-wrap: wrap; }
            .search-box input { flex-basis: 100%; }
            .search-button { width: 100%; }
        }

        @media (prefers-reduced-motion: reduce) {
            * { transition: none !important; }
        }
    </style>
</head>

<body>

<header>
    <h2>Laundry Service | Staff Portal</h2>

    <form method="POST" action="/staff/logout">
        @csrf
        <button class="logout" type="submit">Log out</button>
    </form>
</header>

<main>

    <div class="welcome">
        <h1>Welcome, {{ Auth::user()->name }}</h1>
        <p>Manage customer laundry orders and update their progress.</p>
    </div>

    @if(session('success'))
        <div class="success">
            {{ session('success') }}
        </div>
    @endif

    @if($errors->any())
        <div class="error">
            @foreach($errors->all() as $error)
                <div>{{ $error }}</div>
            @endforeach
        </div>
    @endif

    <div class="search-box">
        <form method="GET" action="/staff/dashboard">
            <input
                type="text"
                name="search"
                placeholder="Search order code, customer name, or email"
                value="{{ request('search') }}"
            >

            <button class="search-button" type="submit">
                Search
            </button>
        </form>
    </div>

    <div class="table-container">

        <div class="table-heading">
            <h2>Customer laundry orders</h2>
            <p>{{ $orders->count() }} orders on this page</p>
        </div>

        <table>
            <thead>
                <tr>
                    <th>Order details</th>
                    <th>Customer</th>
                    <th>Service</th>
                    <th>Weight</th>
                    <th>Price</th>
                    <th>Current status</th>
                    <th>Update order</th>
                </tr>
            </thead>

            <tbody>

            @forelse($orders as $order)

                <tr>
                    <td>
                        <strong>{{ $order->order_code }}</strong>
                        <br>
                        <small>{{ $order->created_at->format('M d, Y h:i A') }}</small>
                        <br>
                        <small>Type: {{ ucfirst($order->order_type) }}</small>
                    </td>

                    <td>
                        <strong>{{ $order->user->name ?? 'Unknown' }}</strong>
                        <br>
                        <small>{{ $order->user->email ?? '' }}</small>
                    </td>

                    <td>
                        {{ $order->laundryService->name ?? 'Service unavailable' }}
                        <br>
                        <small>
                            ₱{{ number_format((float) $order->price_per_kg, 2) }}/kg
                        </small>
                    </td>

                    <td>
                        <small>Estimated</small>
                        <br>
                        {{ $order->estimated_weight ?? 'Not provided' }} kg

                        <br><br>

                        <small>Actual</small>
                        <br>
                        {{ $order->actual_weight ?? 'Not recorded' }} kg
                    </td>

                    <td>
                        @if($order->total_price !== null)
                            <strong>
                                ₱{{ number_format((float) $order->total_price, 2) }}
                            </strong>
                        @else
                            <small>Not yet calculated</small>
                        @endif
                    </td>

                    <td>
                        <span class="status">
                            {{ $order->status }}
                        </span>

                        <div class="history">
                            @foreach($order->statusHistories->sortByDesc('created_at')->take(3) as $history)
                                <div>
                                    {{ $history->status }}
                                    <br>
                                    {{ $history->created_at->format('M d, h:i A') }}
                                    <br>
                                    By: {{ $history->updatedBy->name ?? 'System/Customer' }}
                                </div>
                                <br>
                            @endforeach
                        </div>
                    </td>

                    <td>
                        @if(!in_array($order->status, ['Cancelled', 'Received by Customer']))

                            <form
                                class="update-form"
                                method="POST"
                                action="/staff/orders/{{ $order->id }}/update"
                            >
                                @csrf

                                <label>Actual weight (kg)</label>
                                <input
                                    type="number"
                                    name="actual_weight"
                                    step="0.01"
                                    min="0.01"
                                    value="{{ $order->actual_weight }}"
                                    placeholder="Enter actual kg"
                                >

                                <label>Order status</label>
                                <select name="status" required>
                                    @foreach($statuses as $status)
                                        <option
                                            value="{{ $status }}"
                                            {{ $order->status === $status ? 'selected' : '' }}
                                        >
                                            {{ $status }}
                                        </option>
                                    @endforeach
                                </select>

                                <label>Remarks</label>
                                <textarea
                                    name="remarks"
                                    rows="2"
                                    placeholder="Optional remarks"
                                ></textarea>

                                <button class="update-button" type="submit">
                                    Save update
                                </button>
                            </form>

                        @else
                            <span class="closed">Order closed</span>
                        @endif
                    </td>
                </tr>

            @empty

                <tr>
                    <td colspan="7" class="empty-row">
                        No laundry orders found.
                    </td>
                </tr>

            @endforelse

            </tbody>
        </table>

        <div class="pagination">
            {{ $orders->links() }}
        </div>

    </div>

</main>

</body>
</html>