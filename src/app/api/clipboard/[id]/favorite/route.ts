import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/clipboard/[id]/favorite - Ajouter/retirer des favoris
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { isFavorite } = body;

    const item = await db.clipboardItem.update({
      where: { id: params.id },
      data: { isFavorite: isFavorite ?? false },
    });

    return NextResponse.json(item);
  } catch (error) {
    console.error('Error favoriting clipboard item:', error);
    return NextResponse.json(
      { error: 'Failed to favorite clipboard item' },
      { status: 500 }
    );
  }
}
