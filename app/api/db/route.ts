import { NextResponse } from 'next/server';
import { FileStorageAdapter } from '@/lib/storage/file-adapter';

const db = new FileStorageAdapter();

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    try {
        console.log(`API GET Request: type=${type}`);
        if (type === 'trades') {
            const trades = await db.getTrades();
            console.log(`Returning ${trades.length} trades`);
            return NextResponse.json(trades);
        } else if (type === 'strategies') {
            const strategies = await db.getStrategies();
            return NextResponse.json(strategies);
        } else if (type === 'accounts') {
            const accounts = await db.getAccounts();
            return NextResponse.json(accounts);
        }

        return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    } catch (error: any) {
        console.error('API GET Error:', error);
        return NextResponse.json({ error: error.message, stack: error.stack }, { status: 500 });
    }
}

export async function POST(request: Request) {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const body = await request.json();

    try {
        if (type === 'trades') {
            const trade = await db.saveTrade(body);
            return NextResponse.json(trade);
        } else if (type === 'strategies') {
            const strategy = await db.saveStrategy(body);
            return NextResponse.json(strategy);
        } else if (type === 'accounts') {
            const account = await db.saveAccount(body);
            return NextResponse.json(account);
        }

        return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const id = searchParams.get('id');
    const body = await request.json();

    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

    try {
        if (type === 'trades') {
            const trade = await db.updateTrade(id, body);
            return NextResponse.json(trade);
        } else if (type === 'strategies') {
            const strategy = await db.updateStrategy(id, body);
            return NextResponse.json(strategy);
        } else if (type === 'accounts') {
            const account = await db.updateAccount(id, body);
            return NextResponse.json(account);
        }

        return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const id = searchParams.get('id');

    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

    try {
        if (type === 'trades') {
            await db.deleteTrade(id);
            return NextResponse.json({ success: true });
        } else if (type === 'strategies') {
            await db.deleteStrategy(id);
            return NextResponse.json({ success: true });
        } else if (type === 'accounts') {
            await db.deleteAccount(id);
            return NextResponse.json({ success: true });
        }

        return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
