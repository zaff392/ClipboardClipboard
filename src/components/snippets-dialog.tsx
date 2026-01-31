'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Copy, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Snippet {
  id: string;
  name: string;
  content: string;
  category: string;
  shortcut?: string;
  usageCount: number;
  createdAt: string;
}

interface SnippetsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function SnippetsDialog({ open, onOpenChange }: SnippetsDialogProps) {
  const { toast } = useToast();
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingSnippet, setEditingSnippet] = useState<Snippet | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    content: '',
    category: 'Général',
    shortcut: '',
  });

  const loadSnippets = useCallback(async () => {
    try {
      const response = await fetch('/api/snippets');
      if (response.ok) {
        const data = await response.json();
        setSnippets(data);
      }
    } catch (error) {
      console.error('Error loading snippets:', error);
    }
  }, []);

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadSnippets();
    }
  }, [open, loadSnippets]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editingSnippet) {
      // Update existing snippet
      try {
        const response = await fetch(`/api/snippets/${editingSnippet.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });

        if (response.ok) {
          toast({ title: 'Snippet mis à jour' });
          setEditingSnippet(null);
          loadSnippets();
        }
      } catch (error) {
        console.error('Error updating snippet:', error);
      }
    } else {
      // Create new snippet
      try {
        const response = await fetch('/api/snippets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });

        if (response.ok) {
          toast({ title: 'Snippet créé' });
          setFormData({ name: '', content: '', category: 'Général', shortcut: '' });
          loadSnippets();
        }
      } catch (error) {
        console.error('Error creating snippet:', error);
      }
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/snippets/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast({ title: 'Snippet supprimé' });
        loadSnippets();
      }
    } catch (error) {
      console.error('Error deleting snippet:', error);
    }
  };

  const handleCopy = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      toast({ title: 'Copié !' });
    } catch (error) {
      console.error('Error copying:', error);
    }
  };

  const processVariables = (content: string): string => {
    const variables: { [key: string]: string } = {
      '{date}': new Date().toLocaleDateString('fr-FR'),
      '{heure}': new Date().toLocaleTimeString('fr-FR'),
      '{jour}': new Date().toLocaleDateString('fr-FR', { weekday: 'long' }),
      '{mois}': new Date().toLocaleDateString('fr-FR', { month: 'long' }),
      '{année}': new Date().getFullYear().toString(),
    };

    let processed = content;
    Object.entries(variables).forEach(([key, value]) => {
      processed = processed.replace(new RegExp(key, 'g'), value);
    });

    return processed;
  };

  const filteredSnippets = snippets.filter(
    (snippet) =>
      snippet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      snippet.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      snippet.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categories = [...new Set(snippets.map((s) => s.category))];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Gestionnaire de Snippets</DialogTitle>
          <DialogDescription>
            Créez et gérez vos modèles de texte réutilisables
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-4">
          {/* Snippets List */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button
                onClick={() => {
                  setEditingSnippet(null);
                  setFormData({ name: '', content: '', category: 'Général', shortcut: '' });
                }}
                size="sm"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            <ScrollArea className="h-[400px] pr-4">
              <div className="space-y-2">
                {filteredSnippets.map((snippet) => (
                  <div
                    key={snippet.id}
                    className="p-3 border rounded-lg hover:bg-accent cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className="flex-1"
                        onClick={() => {
                          setEditingSnippet(snippet);
                          setFormData({
                            name: snippet.name,
                            content: snippet.content,
                            category: snippet.category,
                            shortcut: snippet.shortcut || '',
                          });
                        }}
                      >
                        <h4 className="font-medium">{snippet.name}</h4>
                        <p className="text-xs text-muted-foreground mt-1">
                          {snippet.category}
                          {snippet.shortcut && ` • ${snippet.shortcut}`}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {snippet.content}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8"
                          onClick={() => handleCopy(processVariables(snippet.content))}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8"
                          onClick={() => {
                            setEditingSnippet(snippet);
                            setFormData({
                              name: snippet.name,
                              content: snippet.content,
                              category: snippet.category,
                              shortcut: snippet.shortcut || '',
                            });
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-destructive"
                          onClick={() => handleDelete(snippet.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="secondary" className="text-xs">
                        {snippet.usageCount} utilisations
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {snippet.category}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          {/* Form */}
          <div className="w-96 border-l pl-4">
            <h3 className="font-medium mb-4">
              {editingSnippet ? 'Modifier le snippet' : 'Nouveau snippet'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Nom</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Ex: Email professionnel"
                  required
                />
              </div>

              <div>
                <Label htmlFor="category">Catégorie</Label>
                <Input
                  id="category"
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  placeholder="Général"
                  list="categories"
                />
                <datalist id="categories">
                  {categories.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>

              <div>
                <Label htmlFor="shortcut">Raccourci (optionnel)</Label>
                <Input
                  id="shortcut"
                  value={formData.shortcut}
                  onChange={(e) =>
                    setFormData({ ...formData, shortcut: e.target.value })
                  }
                  placeholder="Ex: Ctrl+Shift+1"
                />
              </div>

              <div>
                <Label htmlFor="content">Contenu</Label>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  placeholder="Votre snippet ici..."
                  rows={10}
                  required
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Variables disponibles: {'{date}'}, {'{heure}'}, {'{jour}'}, {'{mois}'}, {'{année}'}
                </p>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingSnippet(null)}
                >
                  Annuler
                </Button>
                <Button type="submit">
                  {editingSnippet ? 'Mettre à jour' : 'Créer'}
                </Button>
              </DialogFooter>
            </form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
