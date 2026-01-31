import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/clipboard - Récupérer tous les éléments avec filtres
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const contentType = searchParams.get('contentType');
    const searchQuery = searchParams.get('search');
    const isPinned = searchParams.get('isPinned');
    const isFavorite = searchParams.get('isFavorite');

    const where: any = {};

    if (contentType && contentType !== 'all') {
      where.contentType = contentType;
    }

    if (searchQuery) {
      where.OR = [
        { content: { contains: searchQuery } },
        { previewText: { contains: searchQuery } },
      ];
    }

    if (isPinned === 'true') {
      where.isPinned = true;
    }

    if (isFavorite === 'true') {
      where.isFavorite = true;
    }

    const items = await db.clipboardItem.findMany({
      where,
      orderBy: [
        { isPinned: 'desc' },
        { timestamp: 'desc' },
      ],
    });

    return NextResponse.json(items);
  } catch (error) {
    console.error('Error fetching clipboard items:', error);
    return NextResponse.json(
      { error: 'Failed to fetch clipboard items' },
      { status: 500 }
    );
  }
}

// POST /api/clipboard - Créer un nouvel élément
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { content, contentType, contentSubtype, tags } = body;

    if (!content) {
      return NextResponse.json(
        { error: 'Content is required' },
        { status: 400 }
      );
    }

    const item = await db.clipboardItem.create({
      data: {
        content,
        contentType: contentType || 'text',
        contentSubtype,
        previewText: content.substring(0, 200),
        tags: tags ? JSON.stringify(tags) : null,
        usageCount: 0,
      },
    });

    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error('Error creating clipboard item:', error);
    return NextResponse.json(
      { error: 'Failed to create clipboard item' },
      { status: 500 }
    );
  }
}
