/**
 * Tests for useTodos Hook
 * Comprehensive testing of todo management functionality
 */

import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useTodos } from '../useTodos.js';
import { mockTodos, mockApiResponses } from '../../test/utils.jsx';
import { todoAPI } from '../../services/api.js';

// Mock the todoAPI
vi.mock('../../services/api.js', () => ({
  todoAPI: {
    getTodos: vi.fn(),
    createTodo: vi.fn(),
    updateTodo: vi.fn(),
    deleteTodo: vi.fn(),
    toggleTodo: vi.fn(),
    bulkUpdateTodos: vi.fn(),
    deleteCompletedTodos: vi.fn(),
    reorderTodos: vi.fn()
  }
}));

describe('useTodos Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Setup default mock implementations
    todoAPI.getTodos.mockResolvedValue(mockApiResponses.todos);
    todoAPI.createTodo.mockResolvedValue(mockApiResponses.createTodo);
    todoAPI.updateTodo.mockResolvedValue({ status: 'success', data: { todo: mockTodos[0] } });
    todoAPI.deleteTodo.mockResolvedValue({ status: 'success' });
    todoAPI.bulkUpdateTodos.mockResolvedValue({ status: 'success' });
    todoAPI.deleteCompletedTodos.mockResolvedValue({ status: 'success' });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Initial State', () => {
    it('should initialize with empty todos and default state', () => {
      const { result } = renderHook(() => useTodos());
      
      expect(result.current.todos).toEqual([]);
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBeNull();
      expect(result.current.statistics).toEqual({
        total: 0,
        completed: 0,
        active: 0
      });
    });
  });

  describe('Load Todos', () => {
    it('should load todos successfully', async () => {
      const { result } = renderHook(() => useTodos());
      
      await act(async () => {
        await result.current.loadTodos();
      });
      
      expect(todoAPI.getTodos).toHaveBeenCalled();
      expect(result.current.todos).toEqual(mockTodos);
      expect(result.current.statistics).toEqual({
        total: 2,
        completed: 1,
        active: 1
      });
      expect(result.current.error).toBeNull();
    });

    it('should handle load todos errors', async () => {
      todoAPI.getTodos.mockRejectedValue(new Error('Failed to load todos'));
      
      const { result } = renderHook(() => useTodos());
      
      await act(async () => {
        await result.current.loadTodos();
      });
      
      expect(result.current.todos).toEqual([]);
      expect(result.current.error).toBe('Failed to load todos');
    });

    it('should set loading state during load', async () => {
      let resolveTodos;
      const todosPromise = new Promise(resolve => {
        resolveTodos = resolve;
      });
      todoAPI.getTodos.mockReturnValue(todosPromise);
      
      const { result } = renderHook(() => useTodos());
      
      act(() => {
        result.current.loadTodos();
      });
      
      expect(result.current.loading).toBe(true);
      
      await act(async () => {
        resolveTodos(mockApiResponses.todos);
        await todosPromise;
      });
      
      expect(result.current.loading).toBe(false);
    });

    it('should load todos with filters and search', async () => {
      const { result } = renderHook(() => useTodos());
      
      await act(async () => {
        await result.current.loadTodos({
          filter: 'completed',
          search: 'test',
          page: 2,
          limit: 5
        });
      });
      
      expect(todoAPI.getTodos).toHaveBeenCalledWith({
        filter: 'completed',
        search: 'test',
        page: 2,
        limit: 5
      });
    });
  });

  describe('Create Todo', () => {
    it('should create todo successfully', async () => {
      const { result } = renderHook(() => useTodos());
      
      const newTodoText = 'New Todo';
      
      await act(async () => {
        await result.current.createTodo(newTodoText);
      });
      
      expect(todoAPI.createTodo).toHaveBeenCalledWith(newTodoText);
      expect(result.current.error).toBeNull();
    });

    it('should handle create todo errors', async () => {
      todoAPI.createTodo.mockRejectedValue(new Error('Failed to create todo'));
      
      const { result } = renderHook(() => useTodos());
      
      await act(async () => {
        await result.current.createTodo('New Todo');
      });
      
      expect(result.current.error).toBe('Failed to create todo');
    });

    it('should reload todos after successful creation', async () => {
      const { result } = renderHook(() => useTodos());
      
      await act(async () => {
        await result.current.createTodo('New Todo');
      });
      
      // Should call getTodos to refresh the list
      expect(todoAPI.getTodos).toHaveBeenCalled();
    });
  });

  describe('Update Todo', () => {
    it('should update todo successfully', async () => {
      const { result } = renderHook(() => useTodos());
      
      const todoId = mockTodos[0]._id;
      const updates = { text: 'Updated Todo' };
      
      await act(async () => {
        await result.current.updateTodo(todoId, updates);
      });
      
      expect(todoAPI.updateTodo).toHaveBeenCalledWith(todoId, updates);
      expect(result.current.error).toBeNull();
    });

    it('should handle update todo errors', async () => {
      todoAPI.updateTodo.mockRejectedValue(new Error('Failed to update todo'));
      
      const { result } = renderHook(() => useTodos());
      
      await act(async () => {
        await result.current.updateTodo(mockTodos[0]._id, { text: 'Updated' });
      });
      
      expect(result.current.error).toBe('Failed to update todo');
    });
  });

  describe('Delete Todo', () => {
    it('should delete todo successfully', async () => {
      const { result } = renderHook(() => useTodos());
      
      const todoId = mockTodos[0]._id;
      
      await act(async () => {
        await result.current.deleteTodo(todoId);
      });
      
      expect(todoAPI.deleteTodo).toHaveBeenCalledWith(todoId);
      expect(result.current.error).toBeNull();
    });

    it('should handle delete todo errors', async () => {
      todoAPI.deleteTodo.mockRejectedValue(new Error('Failed to delete todo'));
      
      const { result } = renderHook(() => useTodos());
      
      await act(async () => {
        await result.current.deleteTodo(mockTodos[0]._id);
      });
      
      expect(result.current.error).toBe('Failed to delete todo');
    });
  });

  describe('Toggle Todo', () => {
    it('should toggle todo successfully', async () => {
      const { result } = renderHook(() => useTodos());
      
      const todoId = mockTodos[0]._id;
      
      await act(async () => {
        await result.current.toggleTodo(todoId);
      });
      
      expect(todoAPI.toggleTodo).toHaveBeenCalledWith(todoId);
      expect(result.current.error).toBeNull();
    });

    it('should handle toggle todo errors', async () => {
      todoAPI.toggleTodo.mockRejectedValue(new Error('Failed to toggle todo'));
      
      const { result } = renderHook(() => useTodos());
      
      await act(async () => {
        await result.current.toggleTodo(mockTodos[0]._id);
      });
      
      expect(result.current.error).toBe('Failed to toggle todo');
    });
  });

  describe('Bulk Operations', () => {
    it('should bulk update todos successfully', async () => {
      const { result } = renderHook(() => useTodos());
      
      const todoIds = [mockTodos[0]._id, mockTodos[1]._id];
      const updates = { completed: true };
      
      await act(async () => {
        await result.current.bulkUpdateTodos(todoIds, updates);
      });
      
      expect(todoAPI.bulkUpdateTodos).toHaveBeenCalledWith(todoIds, updates);
      expect(result.current.error).toBeNull();
    });

    it('should delete completed todos successfully', async () => {
      const { result } = renderHook(() => useTodos());
      
      await act(async () => {
        await result.current.deleteCompletedTodos();
      });
      
      expect(todoAPI.deleteCompletedTodos).toHaveBeenCalled();
      expect(result.current.error).toBeNull();
    });

    it('should handle bulk operation errors', async () => {
      todoAPI.bulkUpdateTodos.mockRejectedValue(new Error('Bulk update failed'));
      
      const { result } = renderHook(() => useTodos());
      
      await act(async () => {
        await result.current.bulkUpdateTodos([mockTodos[0]._id], { completed: true });
      });
      
      expect(result.current.error).toBe('Bulk update failed');
    });
  });

  describe('Reorder Todos', () => {
    it('should reorder todos successfully', async () => {
      const { result } = renderHook(() => useTodos());
      
      const reorderedIds = [mockTodos[1]._id, mockTodos[0]._id];
      
      await act(async () => {
        await result.current.reorderTodos(reorderedIds);
      });
      
      expect(todoAPI.reorderTodos).toHaveBeenCalledWith(reorderedIds);
      expect(result.current.error).toBeNull();
    });

    it('should handle reorder errors', async () => {
      todoAPI.reorderTodos.mockRejectedValue(new Error('Reorder failed'));
      
      const { result } = renderHook(() => useTodos());
      
      await act(async () => {
        await result.current.reorderTodos([mockTodos[0]._id]);
      });
      
      expect(result.current.error).toBe('Reorder failed');
    });
  });

  describe('Error Handling', () => {
    it('should clear errors when clearError is called', async () => {
      const { result } = renderHook(() => useTodos());
      
      // Trigger an error
      todoAPI.getTodos.mockRejectedValue(new Error('Test error'));
      await act(async () => {
        await result.current.loadTodos();
      });
      
      expect(result.current.error).toBe('Test error');
      
      act(() => {
        result.current.clearError();
      });
      
      expect(result.current.error).toBeNull();
    });
  });

  describe('Statistics Calculation', () => {
    it('should calculate statistics correctly', async () => {
      const { result } = renderHook(() => useTodos());
      
      await act(async () => {
        await result.current.loadTodos();
      });
      
      expect(result.current.statistics).toEqual({
        total: 2,
        completed: 1,
        active: 1
      });
    });

    it('should handle empty todos list', () => {
      todoAPI.getTodos.mockResolvedValue({
        status: 'success',
        data: {
          todos: [],
          statistics: { total: 0, completed: 0, active: 0 }
        }
      });
      
      const { result } = renderHook(() => useTodos());
      
      act(async () => {
        await result.current.loadTodos();
      });
      
      expect(result.current.statistics).toEqual({
        total: 0,
        completed: 0,
        active: 0
      });
    });
  });
});