'use client';

import { useState, useMemo } from 'react';
import { ContentItem } from '@/lib/types';
import { cn } from '@/lib/utils';
import {
  Table,
  Code,
  Eye,
  Download,
  ExternalLink,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  SortAsc,
  SortDesc,
  X,
} from 'lucide-react';

interface ResultsViewerProps {
  data: ContentItem[];
  isLoading: boolean;
}

type ViewMode = 'table' | 'json' | 'preview';
type SortField = 'title' | 'path' | 'type' | 'lastModified';
type SortDirection = 'asc' | 'desc';

const ITEMS_PER_PAGE = 10;

export function ResultsViewer({ data, isLoading }: ResultsViewerProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('lastModified');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  // Get unique types for filter
  const types = useMemo(() => {
    const uniqueTypes = new Set(data.map((item) => item.type));
    return ['all', ...Array.from(uniqueTypes)];
  }, [data]);

  // Filter and sort data
  const filteredData = useMemo(() => {
    let result = [...data];

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (item) =>
          item.title.toLowerCase().includes(query) ||
          item.path.toLowerCase().includes(query)
      );
    }

    // Apply type filter
    if (typeFilter !== 'all') {
      result = result.filter((item) => item.type === typeFilter);
    }

    // Apply sorting
    result.sort((a, b) => {
      let aValue: string | number = '';
      let bValue: string | number = '';

      switch (sortField) {
        case 'title':
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case 'path':
          aValue = a.path.toLowerCase();
          bValue = b.path.toLowerCase();
          break;
        case 'type':
          aValue = a.type;
          bValue = b.type;
          break;
        case 'lastModified':
          aValue = a.lastModified ? new Date(a.lastModified).getTime() : 0;
          bValue = b.lastModified ? new Date(b.lastModified).getTime() : 0;
          break;
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [data, searchQuery, typeFilter, sortField, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Reset page when filters change
  const handleFilterChange = () => {
    setCurrentPage(1);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const exportToJson = () => {
    const blob = new Blob([JSON.stringify(filteredData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aem-results-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportToCsv = () => {
    const headers = ['Path', 'Title', 'Type', 'Last Modified', 'Modified By'];
    const rows = filteredData.map((item) => [
      item.path,
      item.title,
      item.type,
      item.lastModified || '',
      item.modifiedBy || '',
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aem-results-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? (
      <SortAsc className="w-3 h-3" />
    ) : (
      <SortDesc className="w-3 h-3" />
    );
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
            Results
          </h2>
          {filteredData.length > 0 && (
            <span className="text-sm text-gray-500">
              {filteredData.length === data.length
                ? `${data.length} items`
                : `${filteredData.length} of ${data.length} items`}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {/* View mode toggle */}
          <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
            <button
              onClick={() => setViewMode('table')}
              className={cn(
                'p-1.5 rounded transition-colors',
                viewMode === 'table'
                  ? 'bg-white dark:bg-gray-600 shadow'
                  : 'hover:bg-gray-200 dark:hover:bg-gray-600'
              )}
              title="Table view"
            >
              <Table className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('json')}
              className={cn(
                'p-1.5 rounded transition-colors',
                viewMode === 'json'
                  ? 'bg-white dark:bg-gray-600 shadow'
                  : 'hover:bg-gray-200 dark:hover:bg-gray-600'
              )}
              title="JSON view"
            >
              <Code className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('preview')}
              className={cn(
                'p-1.5 rounded transition-colors',
                viewMode === 'preview'
                  ? 'bg-white dark:bg-gray-600 shadow'
                  : 'hover:bg-gray-200 dark:hover:bg-gray-600'
              )}
              title="Preview"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>

          {/* Filter toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              'p-1.5 rounded transition-colors',
              showFilters
                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600'
                : 'hover:bg-gray-100 dark:hover:bg-gray-700'
            )}
            title="Toggle filters"
          >
            <Filter className="w-4 h-4" />
          </button>

          {/* Export */}
          {data.length > 0 && (
            <div className="relative group">
              <button className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
                <Download className="w-4 h-4" />
              </button>
              <div className="absolute right-0 top-8 hidden group-hover:block bg-white dark:bg-gray-700 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 z-10">
                <button
                  onClick={exportToJson}
                  className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-600"
                >
                  Export JSON
                </button>
                <button
                  onClick={exportToCsv}
                  className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-600"
                >
                  Export CSV
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Filter bar */}
      {showFilters && data.length > 0 && (
        <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                handleFilterChange();
              }}
              placeholder="Search title or path..."
              className="w-full pl-9 pr-8 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  handleFilterChange();
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              handleFilterChange();
            }}
            className="px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          >
            {types.map((type) => (
              <option key={type} value={type}>
                {type === 'all' ? 'All types' : type}
              </option>
            ))}
          </select>

          {(searchQuery || typeFilter !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setTypeFilter('all');
                handleFilterChange();
              }}
              className="text-xs text-blue-600 hover:text-blue-700"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              <div className="text-gray-500">Executing...</div>
            </div>
          </div>
        ) : data.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <div className="text-4xl mb-2">📋</div>
              <div>No results yet. Run a prompt to see results here.</div>
            </div>
          </div>
        ) : filteredData.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <div className="text-4xl mb-2">🔍</div>
              <div>No results match your filters.</div>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setTypeFilter('all');
                }}
                className="mt-2 text-blue-600 hover:text-blue-700"
              >
                Clear filters
              </button>
            </div>
          </div>
        ) : viewMode === 'table' ? (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th
                  className="text-left py-2 px-3 font-medium text-gray-600 dark:text-gray-300 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  onClick={() => handleSort('title')}
                >
                  <div className="flex items-center gap-1">
                    Title
                    <SortIcon field="title" />
                  </div>
                </th>
                <th
                  className="text-left py-2 px-3 font-medium text-gray-600 dark:text-gray-300 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  onClick={() => handleSort('path')}
                >
                  <div className="flex items-center gap-1">
                    Path
                    <SortIcon field="path" />
                  </div>
                </th>
                <th
                  className="text-left py-2 px-3 font-medium text-gray-600 dark:text-gray-300 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  onClick={() => handleSort('type')}
                >
                  <div className="flex items-center gap-1">
                    Type
                    <SortIcon field="type" />
                  </div>
                </th>
                <th
                  className="text-left py-2 px-3 font-medium text-gray-600 dark:text-gray-300 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  onClick={() => handleSort('lastModified')}
                >
                  <div className="flex items-center gap-1">
                    Modified
                    <SortIcon field="lastModified" />
                  </div>
                </th>
                <th className="text-left py-2 px-3 font-medium text-gray-600 dark:text-gray-300 w-10">
                  {/* Actions */}
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((item, index) => (
                <tr
                  key={index}
                  className="border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                >
                  <td className="py-2 px-3 text-gray-800 dark:text-gray-200">
                    <div className="font-medium">{item.title}</div>
                    {typeof item.properties?.complianceScore === 'number' && (
                      <div className="text-xs text-gray-500 mt-0.5">
                        Compliance: {item.properties.complianceScore}%
                      </div>
                    )}
                    {typeof item.properties?.optimizationScore === 'number' && (
                      <div className="text-xs text-gray-500 mt-0.5">
                        Optimization: {item.properties.optimizationScore}%
                      </div>
                    )}
                    {typeof item.properties?.migrationScore === 'number' && (
                      <div className="text-xs text-gray-500 mt-0.5">
                        EDS Ready: {item.properties.migrationScore}%
                      </div>
                    )}
                  </td>
                  <td className="py-2 px-3">
                    <code className="text-xs bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded text-gray-600 dark:text-gray-300 break-all">
                      {item.path}
                    </code>
                  </td>
                  <td className="py-2 px-3">
                    <span
                      className={cn(
                        'text-xs px-2 py-0.5 rounded-full',
                        item.type === 'page' &&
                          'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
                        item.type === 'asset' &&
                          'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
                        item.type === 'system' &&
                          'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
                        item.type === 'pipeline' &&
                          'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                      )}
                    >
                      {item.type}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-gray-500 dark:text-gray-400 text-xs">
                    {item.lastModified
                      ? new Date(item.lastModified).toLocaleDateString()
                      : '-'}
                  </td>
                  <td className="py-2 px-3">
                    <a
                      href={`http://localhost:4502${item.path}.html`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 text-gray-400 hover:text-blue-500 inline-block"
                      title="Open in AEM"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : viewMode === 'json' ? (
          <pre className="text-xs font-mono bg-gray-900 text-green-400 p-4 rounded-lg overflow-auto max-h-full">
            {JSON.stringify(filteredData, null, 2)}
          </pre>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paginatedData.map((item, index) => (
              <div
                key={index}
                className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-800 dark:text-white truncate">
                      {item.title}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">
                      {item.path}
                    </p>
                  </div>
                  <a
                    href={`http://localhost:4502${item.path}.html`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1 text-gray-400 hover:text-blue-500 flex-shrink-0"
                    title="Open in AEM"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={cn(
                      'px-2 py-0.5 rounded-full',
                      item.type === 'page' &&
                        'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
                      item.type === 'asset' &&
                        'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
                      item.type === 'system' &&
                        'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300'
                    )}
                  >
                    {item.type}
                  </span>
                  {item.modifiedBy && (
                    <span className="text-gray-500 dark:text-gray-400">
                      by {item.modifiedBy}
                    </span>
                  )}
                  {item.lastModified && (
                    <span className="text-gray-500 dark:text-gray-400">
                      {new Date(item.lastModified).toLocaleDateString()}
                    </span>
                  )}
                </div>

                {/* Show agent-specific info */}
                {Array.isArray(item.properties?.suggestions) && item.properties.suggestions.length > 0 && (
                  <div className="mt-3 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded text-xs">
                    <div className="font-medium text-yellow-700 dark:text-yellow-300 mb-1">
                      Suggestions:
                    </div>
                    <ul className="text-yellow-600 dark:text-yellow-400 space-y-0.5">
                      {(item.properties.suggestions as string[]).map((s, i) => (
                        <li key={i}>• {String(s)}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {Array.isArray(item.properties?.issues) && item.properties.issues.length > 0 && (
                  <div className="mt-3 p-2 bg-red-50 dark:bg-red-900/20 rounded text-xs">
                    <div className="font-medium text-red-700 dark:text-red-300 mb-1">
                      Issues:
                    </div>
                    <ul className="text-red-600 dark:text-red-400 space-y-0.5">
                      {(item.properties.issues as string[]).map((issue, i) => (
                        <li key={i}>• {String(issue)}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {filteredData.length > ITEMS_PER_PAGE && (
        <div className="flex items-center justify-between p-3 border-t border-gray-200 dark:border-gray-700">
          <div className="text-sm text-gray-500">
            Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{' '}
            {Math.min(currentPage * ITEMS_PER_PAGE, filteredData.length)} of{' '}
            {filteredData.length}
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let page: number;
              if (totalPages <= 5) {
                page = i + 1;
              } else if (currentPage <= 3) {
                page = i + 1;
              } else if (currentPage >= totalPages - 2) {
                page = totalPages - 4 + i;
              } else {
                page = currentPage - 2 + i;
              }
              return (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={cn(
                    'w-8 h-8 rounded text-sm',
                    currentPage === page
                      ? 'bg-blue-600 text-white'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                  )}
                >
                  {page}
                </button>
              );
            })}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
