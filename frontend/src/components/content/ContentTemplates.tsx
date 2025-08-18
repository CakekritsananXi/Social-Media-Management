
import React, { useState, useEffect } from 'react';
import { FileTemplate, Copy, Edit, Trash2, Plus, Search, Tag } from 'lucide-react';
import { useApi } from '../../hooks/useApi';

interface ContentTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  content: string;
  platforms: string[];
  tags: string[];
  isPublic: boolean;
  createdBy: string;
  createdAt: string;
  usageCount: number;
}

const ContentTemplates = () => {
  const [templates, setTemplates] = useState<ContentTemplate[]>([]);
  const [filteredTemplates, setFilteredTemplates] = useState<ContentTemplate[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const { data, loading, error, request } = useApi();

  const categories = ['all', 'social-media', 'blog', 'email', 'ads', 'product'];

  useEffect(() => {
    loadTemplates();
  }, []);

  useEffect(() => {
    filterTemplates();
  }, [templates, searchQuery, selectedCategory]);

  const loadTemplates = async () => {
    try {
      await request('/api/content/templates');
    } catch (error) {
      console.error('Error loading templates:', error);
    }
  };

  const filterTemplates = () => {
    let filtered = templates;

    if (searchQuery) {
      filtered = filtered.filter(template =>
        template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(template => template.category === selectedCategory);
    }

    setFilteredTemplates(filtered);
  };

  const useTemplate = async (template: ContentTemplate) => {
    try {
      await request('/api/content/templates/use', 'POST', { templateId: template.id });
      // Navigate to content creator with template content
    } catch (error) {
      console.error('Error using template:', error);
    }
  };

  const duplicateTemplate = async (template: ContentTemplate) => {
    try {
      const duplicatedTemplate = {
        ...template,
        name: `${template.name} (Copy)`,
        id: undefined,
        isPublic: false
      };
      await request('/api/content/templates', 'POST', duplicatedTemplate);
      loadTemplates();
    } catch (error) {
      console.error('Error duplicating template:', error);
    }
  };

  const deleteTemplate = async (templateId: string) => {
    if (!confirm('Are you sure you want to delete this template?')) return;

    try {
      await request(`/api/content/templates/${templateId}`, 'DELETE');
      loadTemplates();
    } catch (error) {
      console.error('Error deleting template:', error);
    }
  };

  useEffect(() => {
    if (data) {
      setTemplates(data);
    }
  }, [data]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-neutral-900">Content Templates</h2>
          <p className="text-neutral-600">Create and manage reusable content templates</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-sage hover:bg-sage/90 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Create Template</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-6 shadow-soft border border-neutral-100">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Search Templates
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 w-4 h-4" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, description, or tags..."
                className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-sage focus:border-transparent"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-sage focus:border-transparent"
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category === 'all' ? 'All Categories' : category.replace('-', ' ').toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Templates Grid */}
      {loading ? (
        <div className="text-center py-8">Loading templates...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((template) => (
            <div key={template.id} className="bg-white rounded-2xl p-6 shadow-soft border border-neutral-100 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-sage/10 rounded-lg flex items-center justify-center">
                    <FileTemplate className="w-5 h-5 text-sage" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900">{template.name}</h3>
                    <p className="text-sm text-neutral-600">{template.category}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => useTemplate(template)}
                    className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
                    title="Use Template"
                  >
                    <Copy className="w-4 h-4 text-neutral-600" />
                  </button>
                  <button
                    onClick={() => duplicateTemplate(template)}
                    className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
                    title="Duplicate"
                  >
                    <Edit className="w-4 h-4 text-neutral-600" />
                  </button>
                  <button
                    onClick={() => deleteTemplate(template.id)}
                    className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-neutral-700 mb-4 line-clamp-3">
                {template.description}
              </p>

              <div className="space-y-3">
                <div className="flex flex-wrap gap-1">
                  {template.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-1 rounded-md text-xs bg-neutral-100 text-neutral-700"
                    >
                      <Tag className="w-3 h-3 mr-1" />
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs text-neutral-500">
                  <span>Used {template.usageCount} times</span>
                  <span>{template.isPublic ? 'Public' : 'Private'}</span>
                </div>

                <div className="flex space-x-2">
                  {template.platforms.map((platform, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-md"
                    >
                      {platform}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {filteredTemplates.length === 0 && !loading && (
        <div className="text-center py-12">
          <FileTemplate className="w-16 h-16 text-neutral-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-neutral-900 mb-2">No templates found</h3>
          <p className="text-neutral-600 mb-4">
            {searchQuery || selectedCategory !== 'all' 
              ? 'Try adjusting your search criteria'
              : 'Create your first content template to get started'
            }
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-sage hover:bg-sage/90 text-white px-4 py-2 rounded-lg"
          >
            Create Template
          </button>
        </div>
      )}
    </div>
  );
};

export default ContentTemplates;
