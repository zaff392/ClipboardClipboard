'use client';

import React, { useState, useEffect } from 'react';
import { Search, Settings, Sun, Moon, Clipboard, FileText, Link2, Code2, Image, File, Star, Pin, Trash2, Copy, Edit, Tag, Clock, FileJson, Download, Upload, LayoutTemplate } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import SnippetsDialog from '@/components/snippets-dialog';

type ContentType = 'all' | 'text' | 'url' | 'code' | 'image' | 'file';
type TimeFilter = 'all' | 'today' | 'week' | 'month';

interface ClipboardItem {
  id: string;
  content: string;
  contentType: 'text' | 'url' | 'code' | 'image' | 'file';
  contentSubtype?: string;
  timestamp: string;
  isPinned: boolean;
  isFavorite: boolean;
  tags?: string[];
  usageCount: number;
  lastUsed?: string;
  previewText?: string;
}

export default function ClipboardManager() {
  const { toast } = useToast();
  const [darkMode, setDarkMode] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [contentType, setContentType] = useState<ContentType>('all');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('all');
  const [selectedItem, setSelectedItem] = useState<ClipboardItem | null>(null);
  const [items, setItems] = useState<ClipboardItem[]>([]);
  const [newItemContent, setNewItemContent] = useState('');
  const [snippetsOpen, setSnippetsOpen] = useState(false);

  // Données de démonstration
  useEffect(() => {
    const demoItems: ClipboardItem[] = [
      {
        id: '1',
        content: 'https://example.com/article/how-to-build-react-apps',
        contentType: 'url',
        contentSubtype: 'https',
        timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
        isPinned: true,
        isFavorite: true,
        tags: ['travail', 'dev'],
        usageCount: 5,
        previewText: 'https://example.com/article/how-to-build-react-apps',
      },
      {
        id: '2',
        content: 'function fetchData() {\n  const response = await fetch("/api/data");\n  return response.json();\n}',
        contentType: 'code',
        contentSubtype: 'javascript',
        timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
        isPinned: false,
        isFavorite: false,
        tags: ['code'],
        usageCount: 3,
        previewText: 'function fetchData() { ... }',
      },
      {
        id: '3',
        content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
        contentType: 'text',
        timestamp: new Date(Date.now() - 30 * 60000).toISOString(),
        isPinned: false,
        isFavorite: false,
        tags: ['perso'],
        usageCount: 1,
        previewText: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
      },
      {
        id: '4',
        content: 'C:/Users/Documents/project/src/components/Header.tsx',
        contentType: 'file',
        timestamp: new Date(Date.now() - 60 * 60000).toISOString(),
        isPinned: false,
        isFavorite: false,
        tags: ['fichier'],
        usageCount: 2,
        previewText: 'C:/Users/Documents/project/src/components/Header.tsx',
      },
      {
        id: '5',
        content: 'SELECT * FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)',
        contentType: 'code',
        contentSubtype: 'sql',
        timestamp: new Date(Date.now() - 2 * 60 * 60000).toISOString(),
        isPinned: false,
        isFavorite: true,
        tags: ['sql', 'base-données'],
        usageCount: 8,
        previewText: 'SELECT * FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)',
      },
    ];
    setItems(demoItems);
  }, []);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  const copyToClipboard = async (content: string, item: ClipboardItem) => {
    try {
      await navigator.clipboard.writeText(content);
      toast({
        title: "Copié !",
        description: "Le contenu a été copié dans le presse-papiers",
      });
      
      // Incrémenter le compteur d'utilisation
      setItems(prev => prev.map(i => 
        i.id === item.id ? { ...i, usageCount: i.usageCount + 1, lastUsed: new Date().toISOString() } : i
      ));
    } catch (err) {
      toast({
        title: "Erreur",
        description: "Impossible de copier le contenu",
        variant: "destructive",
      });
    }
  };

  const addNewItem = () => {
    if (!newItemContent.trim()) return;

    const newItem: ClipboardItem = {
      id: Date.now().toString(),
      content: newItemContent,
      contentType: newItemContent.startsWith('http') ? 'url' : 'text',
      timestamp: new Date().toISOString(),
      isPinned: false,
      isFavorite: false,
      usageCount: 0,
      previewText: newItemContent.substring(0, 200),
    };

    setItems(prev => [newItem, ...prev]);
    setNewItemContent('');
    toast({
      title: "Ajouté !",
      description: "Le nouveau contenu a été ajouté à l'historique",
    });
  };

  const deleteItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
    if (selectedItem?.id === id) {
      setSelectedItem(null);
    }
    toast({
      title: "Supprimé",
      description: "L'élément a été supprimé de l'historique",
    });
  };

  const togglePin = (id: string) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, isPinned: !item.isPinned } : item
    ));
  };

  const toggleFavorite = (id: string) => {
    setItems(prev => prev.map(item =>
      item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
    ));
  };

  const handleExport = async (format: 'json' | 'csv' | 'txt', type: 'all' | 'favorites' | 'pinned') => {
    try {
      const response = await fetch(`/api/export?format=${format}&type=${type}`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `clipboard-export-${new Date().toISOString().split('T')[0]}.${format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        toast({
          title: 'Export réussi',
          description: `Les données ont été exportées au format ${format.toUpperCase()}`,
        });
      }
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible d\'exporter les données',
        variant: 'destructive',
      });
    }
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const data = JSON.parse(text);
      
      if (!Array.isArray(data.items)) {
        throw new Error('Invalid format');
      }

      const response = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: data.items, mode: 'merge' }),
      });

      if (response.ok) {
        const result = await response.json();
        toast({
          title: 'Import réussi',
          description: `${result.imported} éléments ont été importés`,
        });
        // Recharger les items
        loadItemsFromAPI();
      }
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible d\'importer les données',
        variant: 'destructive',
      });
    }
  };

  const loadItemsFromAPI = async () => {
    try {
      const response = await fetch('/api/clipboard');
      if (response.ok) {
        const data = await response.json();
        setItems(data);
      }
    } catch (error) {
      console.error('Error loading items:', error);
    }
  };

  const filterItems = (items: ClipboardItem[]): ClipboardItem[] => {
    let filtered = [...items];

    // Filtre par type
    if (contentType !== 'all') {
      filtered = filtered.filter(item => item.contentType === contentType);
    }

    // Filtre par recherche
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item => 
        item.content.toLowerCase().includes(query) ||
        item.tags?.some(tag => tag.toLowerCase().includes(query))
      );
    }

    // Filtre temporel
    const now = new Date();
    if (timeFilter === 'today') {
      filtered = filtered.filter(item => 
        new Date(item.timestamp) >= new Date(now.setHours(0, 0, 0, 0))
      );
    } else if (timeFilter === 'week') {
      filtered = filtered.filter(item => 
        new Date(item.timestamp) >= new Date(now.setDate(now.getDate() - 7))
      );
    } else if (timeFilter === 'month') {
      filtered = filtered.filter(item => 
        new Date(item.timestamp) >= new Date(now.setMonth(now.getMonth() - 1))
      );
    }

    // Trier : épinglés d'abord, puis par date
    filtered.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });

    return filtered;
  };

  const filteredItems = filterItems(items);
  const typeCounts = {
    all: items.length,
    text: items.filter(i => i.contentType === 'text').length,
    url: items.filter(i => i.contentType === 'url').length,
    code: items.filter(i => i.contentType === 'code').length,
    image: items.filter(i => i.contentType === 'image').length,
    file: items.filter(i => i.contentType === 'file').length,
  };

  const getContentTypeIcon = (type: string) => {
    switch (type) {
      case 'url': return Link2;
      case 'code': return Code2;
      case 'image': return Image;
      case 'file': return File;
      default: return FileText;
    }
  };

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diff < 60) return "il y a quelques secondes";
    if (diff < 3600) return `il y a ${Math.floor(diff / 60)} min`;
    if (diff < 86400) return `il y a ${Math.floor(diff / 3600)} h`;
    return `il y a ${Math.floor(diff / 86400)} j`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="h-[60px] border-b border-border flex items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <Clipboard className="w-8 h-8 text-primary" />
          <h1 className="text-xl font-semibold">Clipboard Manager</h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Rechercher dans l'historique..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSnippetsOpen(true)}
            title="Snippets"
          >
            <LayoutTemplate className="w-5 h-5" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => document.getElementById('import-input')?.click()}
            title="Importer"
          >
            <Upload className="w-5 h-5" />
          </Button>
          <input
            id="import-input"
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleImport}
          />
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleExport('json', 'all')}
            title="Exporter"
          >
            <Download className="w-5 h-5" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleDarkMode}
            title="Changer de thème"
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </Button>
          
          <Button variant="ghost" size="icon" title="Paramètres">
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar - Filters */}
        <aside className="w-[200px] border-r border-border p-4 flex flex-col gap-6">
          {/* Time Filters */}
          <div>
            <h3 className="text-sm font-medium mb-3 text-muted-foreground flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Temporel
            </h3>
            <div className="space-y-1">
              {[
                { value: 'all', label: 'Tout' },
                { value: 'today', label: "Aujourd'hui" },
                { value: 'week', label: 'Cette semaine' },
                { value: 'month', label: 'Ce mois' },
              ].map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => setTimeFilter(filter.value as TimeFilter)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                    timeFilter === filter.value
                      ? 'bg-accent text-accent-foreground font-medium'
                      : 'hover:bg-muted'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          <Separator />

          {/* Content Type Filters */}
          <div>
            <h3 className="text-sm font-medium mb-3 text-muted-foreground">Type de contenu</h3>
            <div className="space-y-1">
              {[
                { value: 'all', label: 'Tout', icon: Clipboard },
                { value: 'text', label: 'Texte', icon: FileText },
                { value: 'url', label: 'Liens', icon: Link2 },
                { value: 'code', label: 'Code', icon: Code2 },
                { value: 'image', label: 'Images', icon: Image },
                { value: 'file', label: 'Fichiers', icon: File },
              ].map((filter) => {
                const Icon = filter.icon;
                return (
                  <button
                    key={filter.value}
                    onClick={() => setContentType(filter.value as ContentType)}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex items-center justify-between ${
                      contentType === filter.value
                        ? 'bg-accent text-accent-foreground font-medium'
                        : 'hover:bg-muted'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="w-4 h-4" />
                      {filter.label}
                    </span>
                    {typeCounts[filter.value as keyof typeof typeCounts] > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        {typeCounts[filter.value as keyof typeof typeCounts]}
                      </Badge>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <Separator />

          {/* Tags */}
          <div>
            <h3 className="text-sm font-medium mb-3 text-muted-foreground flex items-center gap-2">
              <Tag className="w-4 h-4" />
              Tags
            </h3>
            <div className="flex flex-wrap gap-2">
              {['travail', 'dev', 'perso', 'code', 'base-données', 'fichier'].map((tag) => (
                <Badge
                  key={tag}
                  variant="outline"
                  className="cursor-pointer hover:bg-accent"
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>

          <Separator />

          {/* Add New Item */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium mb-3 text-muted-foreground">Ajouter</h3>
            <Input
              type="text"
              placeholder="Nouveau contenu..."
              value={newItemContent}
              onChange={(e) => setNewItemContent(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addNewItem()}
            />
            <Button onClick={addNewItem} className="w-full" size="sm">
              Ajouter
            </Button>
          </div>
        </aside>

        {/* Main List Area */}
        <main className="flex-1 overflow-hidden">
          <ScrollArea className="h-full p-4">
            <div className="space-y-2">
              {filteredItems.map((item) => {
                const Icon = getContentTypeIcon(item.contentType);
                const isSelected = selectedItem?.id === item.id;
                
                return (
                  <Card
                    key={item.id}
                    className={`p-4 cursor-pointer transition-all hover:bg-accent ${
                      isSelected ? 'bg-accent border-primary' : ''
                    } ${item.isPinned ? 'border-l-4 border-l-primary' : ''}`}
                    onClick={() => setSelectedItem(item)}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-md ${item.isFavorite ? 'bg-yellow-500/10 text-yellow-500' : 'bg-muted'}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <p className="text-sm line-clamp-2 font-medium">
                              {item.previewText || item.content}
                            </p>
                          </div>
                          
                          <div className="flex items-center gap-1 flex-shrink-0">
                            {item.isPinned && <Pin className="w-3 h-3 text-primary" />}
                            {item.isFavorite && <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                          <span>{formatRelativeTime(item.timestamp)}</span>
                          <Separator orientation="vertical" className="h-3" />
                          <span>{item.content.length} caractères</span>
                          <Separator orientation="vertical" className="h-3" />
                          <span>{item.usageCount} utilisations</span>
                          {item.tags && item.tags.length > 0 && (
                            <>
                              <Separator orientation="vertical" className="h-3" />
                              {item.tags.slice(0, 2).map((tag, i) => (
                                <Badge key={i} variant="outline" className="text-xs h-5">
                                  {tag}
                                </Badge>
                              ))}
                            </>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={(e) => {
                            e.stopPropagation();
                            copyToClipboard(item.content, item);
                          }}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={(e) => {
                            e.stopPropagation();
                            togglePin(item.id);
                          }}
                        >
                          <Pin className={`w-4 h-4 ${item.isPinned ? 'fill-current' : ''}`} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(item.id);
                          }}
                        >
                          <Star className={`w-4 h-4 ${item.isFavorite ? 'fill-current text-yellow-500' : ''}`} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteItem(item.id);
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}

              {filteredItems.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <Clipboard className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium">Aucun élément trouvé</p>
                  <p className="text-sm mt-2">
                    {searchQuery ? 'Essayez une autre recherche' : 'Votre historique est vide'}
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>
        </main>

        {/* Preview Panel */}
        <aside className="w-[300px] border-l border-border p-4 flex flex-col">
          <h2 className="text-sm font-medium mb-4 text-muted-foreground">Aperçu</h2>
          
          {selectedItem ? (
            <div className="flex-1 flex flex-col gap-4">
              <Card className="p-4 bg-muted">
                <div className="flex items-center gap-2 mb-3">
                  {React.createElement(getContentTypeIcon(selectedItem.contentType), {
                    className: 'w-4 h-4',
                  })}
                  <span className="text-sm font-medium capitalize">
                    {selectedItem.contentType}
                    {selectedItem.contentSubtype && ` • ${selectedItem.contentSubtype}`}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mb-2">
                  {formatRelativeTime(selectedItem.timestamp)}
                </p>
                {selectedItem.tags && selectedItem.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-2">
                    {selectedItem.tags.map((tag, i) => (
                      <Badge key={i} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </Card>

              <Card className="p-4 flex-1 overflow-hidden">
                <ScrollArea className="h-full">
                  <pre className="text-xs whitespace-pre-wrap break-words font-mono">
                    {selectedItem.content}
                  </pre>
                </ScrollArea>
              </Card>

              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    onClick={() => copyToClipboard(selectedItem.content, selectedItem)}
                    className="w-full"
                    size="sm"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copier
                  </Button>
                  <Button
                    onClick={() => togglePin(selectedItem.id)}
                    variant={selectedItem.isPinned ? 'default' : 'outline'}
                    className="w-full"
                    size="sm"
                  >
                    <Pin className="w-4 h-4 mr-2" />
                    {selectedItem.isPinned ? 'Épinglé' : 'Épingler'}
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    onClick={() => toggleFavorite(selectedItem.id)}
                    variant={selectedItem.isFavorite ? 'default' : 'outline'}
                    className="w-full"
                    size="sm"
                  >
                    <Star className={`w-4 h-4 mr-2 ${selectedItem.isFavorite ? 'fill-current' : ''}`} />
                    {selectedItem.isFavorite ? 'Favori' : 'Favoris'}
                  </Button>
                  <Button
                    onClick={() => deleteItem(selectedItem.id)}
                    variant="destructive"
                    className="w-full"
                    size="sm"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Supprimer
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <Clipboard className="w-12 h-12 mx-auto mb-4 opacity-30" />
                <p className="text-sm">Sélectionnez un élément pour voir l'aperçu</p>
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Footer */}
      <footer className="h-[30px] border-t border-border px-6 flex items-center justify-between text-xs text-muted-foreground">
        <span>{items.length} éléments • {items.reduce((acc, item) => acc + item.content.length, 0).toLocaleString()} caractères</span>
        <span>Prêt • Mode {darkMode ? 'sombre' : 'clair'}</span>
      </footer>

      {/* Snippets Dialog */}
      <SnippetsDialog open={snippetsOpen} onOpenChange={setSnippetsOpen} />
    </div>
  );
}
