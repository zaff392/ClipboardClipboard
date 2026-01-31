import { db } from '@/lib/db';

async function seedDatabase() {
  console.log('Seeding database...');

  // Créer des snippets par défaut
  try {
    await db.snippet.createMany({
      data: [
        {
          name: 'Email professionnel',
          content: 'Bonjour,\n\nCeci est un message professionnel.\n\nCordialement,\n{jour} {date}',
          category: 'Email',
          shortcut: 'ctrl+shift+1',
          usageCount: 0,
        },
        {
          name: 'Signature',
          content: '--\n[Nom]\n[Poste]\n[Entreprise]\n📧 email@example.com',
          category: 'Signature',
          usageCount: 0,
        },
        {
          name: 'Import Python standard',
          content: 'import os\nimport sys\nfrom typing import List, Dict, Any\nfrom datetime import datetime, date',
          category: 'Code',
          shortcut: 'ctrl+shift+2',
          usageCount: 0,
        },
      ],
    });
    console.log('Created 3 snippets');
  } catch (e) {
    console.log('Snippets may already exist, skipping...');
  }

  // Créer des éléments de presse-papiers par défaut
  try {
    await db.clipboardItem.createMany({
      data: [
        {
          content: 'https://example.com/article/how-to-build-react-apps',
          contentType: 'url',
          contentSubtype: 'https',
          previewText: 'https://example.com/article/how-to-build-react-apps',
          tags: JSON.stringify(['travail', 'dev']),
          usageCount: 5,
          isPinned: true,
          isFavorite: true,
        },
        {
          content: 'function fetchData() {\n  const response = await fetch("/api/data");\n  return response.json();\n}',
          contentType: 'code',
          contentSubtype: 'javascript',
          previewText: 'function fetchData() { ... }',
          tags: JSON.stringify(['code']),
          usageCount: 3,
        },
        {
          content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
          contentType: 'text',
          previewText: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
          tags: JSON.stringify(['perso']),
          usageCount: 1,
        },
        {
          content: 'SELECT * FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)',
          contentType: 'code',
          contentSubtype: 'sql',
          previewText: 'SELECT * FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)',
          tags: JSON.stringify(['sql', 'base-données']),
          usageCount: 8,
          isFavorite: true,
        },
        {
          content: 'C:/Users/John/Documents/project/src/components/Header.tsx',
          contentType: 'file',
          previewText: 'C:/Users/John/Documents/project/src/components/Header.tsx',
          tags: JSON.stringify(['fichier']),
          usageCount: 2,
        },
        {
          content: 'const React = require("react");\nconst { useState, useEffect } = React;',
          contentType: 'code',
          contentSubtype: 'javascript',
          previewText: 'const React = require("react");\nconst { useState, useEffect } = React;',
          tags: JSON.stringify(['code', 'react']),
          usageCount: 4,
        },
      ],
    });
    console.log('Created 6 clipboard items');
  } catch (e) {
    console.log('Clipboard items may already exist, skipping...');
  }
  console.log('Database seeded successfully!');
}

seedDatabase()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
