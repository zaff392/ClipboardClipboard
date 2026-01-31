import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/clipboard/[id]/pin - Épingler/désépingler un élément
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { isPinned } = body;

    const item = await db.clipboardItem.update({
      where: { id: params.id },
      data: { isPinned: isPinned ?? false },
    });

    return NextResponse.json(item);
  } catch (error) {
    console.error('Error pinning clipboard item:', error);
    return NextResponse.json(
      { error: 'Failed to pin clipboard item' },
      { status: 500 }
    );
  }
}
