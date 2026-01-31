'use client';

import React, { useState, useEffect } from 'react';
import { Search, Settings, Sun, Moon, Clipboard, FileText, Link2, Code2, Image, File, Star, Pin, Trash2, Copy, Edit, Tag, Clock, Download, Upload, LayoutTemplate, Plus, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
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
  const [aboutOpen, setAboutOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Charger les données depuis l'API au démarrage
  useEffect(() => {
    loadItemsFromAPI();
  }, []);

  // Activer le mode sombre par défaut
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const loadItemsFromAPI = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/clipboard');
      if (response.ok) {
        const data = await response.json();
        // Parser les tags (qui sont stockés comme JSON strings)
        const itemsWithParsedTags = data.map((item: any) => ({
          ...item,
          tags: item.tags ? JSON.parse(item.tags) : [],
        }));
        setItems(itemsWithParsedTags);
      }
    } catch (error) {
      console.error('Error loading items:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de charger les données',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = async (content: string, item: ClipboardItem) => {
    try {
      await navigator.clipboard.writeText(content);
      
      // Incrémenter le compteur d'utilisation via l'API
      await fetch(`/api/clipboard/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usageCount: item.usageCount + 1, lastUsed: new Date().toISOString() }),
      });

      toast({
        title: "Copié !",
        description: "Le contenu a été copié dans le presse-papiers",
      });

      // Mettre à jour l'état local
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

  const addNewItem = async () => {
    if (!newItemContent.trim()) return;

    try {
      const response = await fetch('/api/clipboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: newItemContent,
          contentType: newItemContent.startsWith('http') ? 'url' : 'text',
          previewText: newItemContent.substring(0, 200),
        }),
      });

      if (response.ok) {
        setNewItemContent('');
        toast({
          title: "Ajouté !",
          description: "Le nouveau contenu a été ajouté à l'historique",
        });
        loadItemsFromAPI();
      }
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible d\'ajouter l\'élément',
        variant: 'destructive',
      });
    }
  };

  const deleteItem = async (id: string) => {
    try {
      const response = await fetch(`/api/clipboard/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setItems(prev => prev.filter(item => item.id !== id));
        if (selectedItem?.id === id) {
          setSelectedItem(null);
        }
        toast({
          title: "Supprimé",
          description: "L'élément a été supprimé de l'historique",
        });
      }
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de supprimer l\'élément',
        variant: 'destructive',
      });
    }
  };

  const togglePin = async (id: string) => {
    const item = items.find(i => i.id === id);
    if (!item) return;

    try {
      const response = await fetch(`/api/clipboard/${id}/pin`, {
        method: 'PATCH',
      });

      if (response.ok) {
        setItems(prev => prev.map(i => 
          i.id === id ? { ...i, isPinned: !i.isPinned } : i
        ));
      }
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de modifier l\'état',
        variant: 'destructive',
      });
    }
  };

  const toggleFavorite = async (id: string) => {
    const item = items.find(i => i.id === id);
    if (!item) return;

    try {
      const response = await fetch(`/api/clipboard/${id}/favorite`, {
        method: 'PATCH',
      });

      if (response.ok) {
        setItems(prev => prev.map(item =>
          item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
        ));
      }
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de modifier l\'état',
        variant: 'destructive',
      });
    }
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
      
      if (!Array.isArray(data)) {
        throw new Error('Invalid format');
      }

      const response = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: data, mode: 'merge' }),
      });

      if (response.ok) {
        const result = await response.json();
        toast({
          title: 'Import réussi',
          description: `${result.imported} éléments ont été importés`,
        });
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

  // Obtenir tous les tags uniques
  const allTags = Array.from(new Set(items.flatMap(item => item.tags || [])));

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
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setAboutOpen(true)}
            title="À propos"
          >
            <Info className="w-5 h-5" />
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
          {/* Add New Item */}
          <div>
            <div className="flex gap-2">
              <Input
                placeholder="Ajouter du contenu..."
                value={newItemContent}
                onChange={(e) => setNewItemContent(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    addNewItem();
                  }
                }}
                className="text-sm"
              />
              <Button size="icon" onClick={addNewItem}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <Separator />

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
          {allTags.length > 0 && (
            <div>
              <h3 className="text-sm font-medium mb-3 text-muted-foreground flex items-center gap-2">
                <Tag className="w-4 h-4" />
                Tags
              </h3>
              <ScrollArea className="h-[150px]">
                <div className="space-y-1">
                  {allTags.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => setSearchQuery(tag)}
                      className="w-full text-left px-3 py-2 rounded-md text-sm transition-colors hover:bg-muted"
                    >
                      🏷️ {tag}
                    </button>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}
        </aside>

        {/* Main List */}
        <main className="flex-1 overflow-hidden">
          {isLoading ? (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              Chargement...
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <Clipboard className="w-12 h-12 mx-auto mb-4 opacity-30" />
                <p className="text-sm">Aucun élément dans l'historique</p>
                <p className="text-xs mt-1">Ajoutez du contenu pour commencer</p>
              </div>
            </div>
          ) : (
            <ScrollArea className="h-full p-4">
              <div className="space-y-2">
                {filteredItems.map((item) => {
                  const Icon = getContentTypeIcon(item.contentType);
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedItem(item)}
                      onDoubleClick={() => copyToClipboard(item.content, item)}
                      className={`p-4 rounded-lg border cursor-pointer transition-all ${
                        selectedItem?.id === item.id
                          ? 'bg-accent border-accent'
                          : 'hover:bg-muted border-border'
                      } ${item.isPinned ? 'border-l-4 border-l-primary' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Icon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                            {item.contentSubtype && (
                              <Badge variant="outline" className="text-xs">
                                {item.contentSubtype}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm line-clamp-2 mb-2">
                            {item.previewText || item.content}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>{formatRelativeTime(item.timestamp)}</span>
                            <span>•</span>
                            <span>{item.content.length} caractères</span>
                            {item.usageCount > 0 && (
                              <>
                                <span>•</span>
                                <span>{item.usageCount} utilisation{item.usageCount > 1 ? 's' : ''}</span>
                              </>
                            )}
                          </div>
                          {item.tags && item.tags.length > 0 && (
                            <div className="flex gap-1 mt-2 flex-wrap">
                              {item.tags.map((tag) => (
                                <Badge key={tag} variant="secondary" className="text-xs">
                                  🏷️ {tag}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="flex gap-1 flex-shrink-0">
                          {item.isFavorite && (
                            <Star className="w-4 h-4 text-yellow-500 fill-current" />
                          )}
                          {item.isPinned && (
                            <Pin className="w-4 h-4 text-primary" />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          )}
        </main>

        {/* Preview Panel */}
        <aside className="w-[350px] border-l border-border bg-secondary/30">
          {selectedItem ? (
            <div className="h-full flex flex-col">
              <div className="p-4 border-b border-border">
                <div className="flex items-center gap-2 mb-2">
                  {(() => {
                    const Icon = getContentTypeIcon(selectedItem.contentType);
                    return <Icon className="w-5 h-5" />;
                  })()}
                  <h3 className="font-medium">
                    {selectedItem.contentType === 'url' ? 'Lien' :
                     selectedItem.contentType === 'code' ? 'Code' :
                     selectedItem.contentType === 'image' ? 'Image' :
                     selectedItem.contentType === 'file' ? 'Fichier' : 'Texte'}
                  </h3>
                </div>
                <p className="text-xs text-muted-foreground">
                  {formatRelativeTime(selectedItem.timestamp)}
                </p>
              </div>

              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Contenu</label>
                    <div className="bg-background rounded-lg p-3 text-sm whitespace-pre-wrap break-words border">
                      {selectedItem.content}
                    </div>
                  </div>

                  {selectedItem.contentSubtype && (
                    <div>
                      <label className="text-sm font-medium mb-2 block">Sous-type</label>
                      <Badge variant="outline">{selectedItem.contentSubtype}</Badge>
                    </div>
                  )}

                  {selectedItem.tags && selectedItem.tags.length > 0 && (
                    <div>
                      <label className="text-sm font-medium mb-2 block">Tags</label>
                      <div className="flex gap-1 flex-wrap">
                        {selectedItem.tags.map((tag) => (
                          <Badge key={tag} variant="secondary">
                            🏷️ {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="text-xs text-muted-foreground">
                    <p>Utilisations: {selectedItem.usageCount}</p>
                    {selectedItem.lastUsed && (
                      <p>Dernière utilisation: {formatRelativeTime(selectedItem.lastUsed)}</p>
                    )}
                  </div>
                </div>
              </ScrollArea>

              <div className="p-4 border-t border-border space-y-2">
                <Button
                  onClick={() => copyToClipboard(selectedItem.content, selectedItem)}
                  className="w-full"
                  size="sm"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copier
                </Button>
                <div className="flex gap-2">
                  <Button
                    onClick={() => togglePin(selectedItem.id)}
                    variant={selectedItem.isPinned ? 'default' : 'outline'}
                    className="flex-1"
                    size="sm"
                  >
                    <Pin className="w-4 h-4 mr-2" />
                    {selectedItem.isPinned ? 'Épinglé' : 'Épingler'}
                  </Button>
                  <Button
                    onClick={() => toggleFavorite(selectedItem.id)}
                    variant={selectedItem.isFavorite ? 'default' : 'outline'}
                    className="flex-1"
                    size="sm"
                  >
                    <Star className={`w-4 h-4 mr-2 ${selectedItem.isFavorite ? 'fill-current' : ''}`} />
                    {selectedItem.isFavorite ? 'Favori' : 'Favoris'}
                  </Button>
                  <Button
                    onClick={() => deleteItem(selectedItem.id)}
                    variant="destructive"
                    className="flex-1"
                    size="sm"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Supprimer
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <Clipboard className="w-12 h-12 mx-auto mb-4 opacity-30" />
                <p className="text-sm">Sélectionnez un élément pour voir l'aperçu</p>
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Footer */}
      <footer className="h-[30px] border-t border-border px-6 flex items-center justify-between text-xs text-muted-foreground mt-auto">
        <span>{items.length} éléments • {items.reduce((acc, item) => acc + item.content.length, 0).toLocaleString()} caractères</span>
        <span>Prêt • Mode {darkMode ? 'sombre' : 'clair'}</span>
      </footer>

      {/* Snippets Dialog */}
      <SnippetsDialog open={snippetsOpen} onOpenChange={setSnippetsOpen} />

      {/* About Dialog */}
      <Dialog open={aboutOpen} onOpenChange={setAboutOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Clipboard className="w-6 h-6 text-primary" />
              À propos
            </DialogTitle>
            <DialogDescription>
              Gestionnaire d'Historique de Presse-papiers
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="text-sm space-y-2">
              <p>
                Une application moderne pour gérer et organiser votre historique de presse-papiers.
              </p>
              <p className="text-muted-foreground">
                Fonctionnalités principales :
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>Historique illimité</li>
                <li>Filtrage et recherche avancée</li>
                <li>Snippets avec variables dynamiques</li>
                <li>Export/Import (JSON, CSV, TXT)</li>
                <li>Thème clair/sombre</li>
                <li>Épinglés et favoris</li>
              </ul>
            </div>
            <Separator />
            <div className="text-center">
              <p className="text-sm font-medium">
                © LIKEJUST 2026
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Tous droits réservés
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
