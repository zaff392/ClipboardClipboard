import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/export - Exporter les données
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const format = searchParams.get('format') || 'json';
    const type = searchParams.get('type') || 'all'; // all, favorites, pinned

    const where: any = {};
    if (type === 'favorites') {
      where.isFavorite = true;
    } else if (type === 'pinned') {
      where.isPinned = true;
    }

    const items = await db.clipboardItem.findMany({
      where,
      orderBy: [{ timestamp: 'desc' }],
    });

    if (format === 'json') {
      return NextResponse.json(items, {
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename="clipboard-export-${new Date().toISOString().split('T')[0]}.json"`,
        },
      });
    } else if (format === 'csv') {
      const headers = ['id', 'content', 'contentType', 'timestamp', 'isPinned', 'isFavorite', 'usageCount'];
      const rows = items.map(item => [
        item.id,
        `"${item.content.replace(/"/g, '""')}"`,
        item.contentType,
        item.timestamp,
        item.isPinned,
        item.isFavorite,
        item.usageCount,
      ]);
      const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');

      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="clipboard-export-${new Date().toISOString().split('T')[0]}.csv"`,
        },
      });
    } else if (format === 'txt') {
      const txt = items.map(item => `=== ${item.contentType.toUpperCase()} ===\n${item.content}\n\n`).join('');
      return new NextResponse(txt, {
        headers: {
          'Content-Type': 'text/plain',
          'Content-Disposition': `attachment; filename="clipboard-export-${new Date().toISOString().split('T')[0]}.txt"`,
        },
      });
    }

    return NextResponse.json({ error: 'Invalid format' }, { status: 400 });
  } catch (error) {
    console.error('Error exporting data:', error);
    return NextResponse.json(
      { error: 'Failed to export data' },
      { status: 500 }
    );
  }
}

// POST /api/export - Importer des données
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { items, mode } = body; // mode: 'replace' | 'merge'

    if (!Array.isArray(items)) {
      return NextResponse.json(
        { error: 'Items must be an array' },
        { status: 400 }
      );
    }

    if (mode === 'replace') {
      // Supprimer tous les éléments existants
      await db.clipboardItem.deleteMany({});
    }

    // Importer les nouveaux éléments
    const createdItems = await Promise.all(
      items.map(item =>
        db.clipboardItem.create({
          data: {
            content: item.content,
            contentType: item.contentType,
            contentSubtype: item.contentSubtype,
            previewText: item.previewText || item.content?.substring(0, 200),
            isPinned: item.isPinned || false,
            isFavorite: item.isFavorite || false,
            tags: item.tags,
            usageCount: item.usageCount || 0,
            fileSize: item.fileSize,
            metadata: item.metadata,
          },
        })
      )
    );

    return NextResponse.json({
      success: true,
      imported: createdItems.length,
    });
  } catch (error) {
    console.error('Error importing data:', error);
    return NextResponse.json(
      { error: 'Failed to import data' },
      { status: 500 }
    );
  }
}
