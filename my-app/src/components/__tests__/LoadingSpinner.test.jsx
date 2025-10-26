/**
 * Tests for LoadingSpinner Component
 * Testing loading spinner functionality and customization
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import LoadingSpinner from '../LoadingSpinner.jsx';

describe('LoadingSpinner Component', () => {
  describe('Basic Rendering', () => {
    it('should render loading spinner with default props', () => {
      render(<LoadingSpinner />);
      
      const spinner = screen.getByTestId('loading-spinner');
      expect(spinner).toBeInTheDocument();
      expect(spinner).toHaveClass('animate-spin');
    });

    it('should render with custom message', () => {
      const message = 'Loading todos...';
      render(<LoadingSpinner message={message} />);
      
      expect(screen.getByText(message)).toBeInTheDocument();
    });

    it('should not render message when not provided', () => {
      render(<LoadingSpinner />);
      
      const container = screen.getByTestId('loading-spinner').parentElement;
      expect(container.textContent).toBe('');
    });
  });

  describe('Size Customization', () => {
    it('should render small size spinner', () => {
      render(<LoadingSpinner size="small" />);
      
      const spinner = screen.getByTestId('loading-spinner');
      expect(spinner).toHaveClass('w-4', 'h-4');
    });

    it('should render medium size spinner (default)', () => {
      render(<LoadingSpinner size="medium" />);
      
      const spinner = screen.getByTestId('loading-spinner');
      expect(spinner).toHaveClass('w-8', 'h-8');
    });

    it('should render large size spinner', () => {
      render(<LoadingSpinner size="large" />);
      
      const spinner = screen.getByTestId('loading-spinner');
      expect(spinner).toHaveClass('w-12', 'h-12');
    });

    it('should default to medium size when invalid size provided', () => {
      render(<LoadingSpinner size="invalid" />);
      
      const spinner = screen.getByTestId('loading-spinner');
      expect(spinner).toHaveClass('w-8', 'h-8');
    });
  });

  describe('Color Customization', () => {
    it('should render with default blue color', () => {
      render(<LoadingSpinner />);
      
      const spinner = screen.getByTestId('loading-spinner');
      expect(spinner).toHaveClass('text-blue-600');
    });

    it('should render with custom color', () => {
      render(<LoadingSpinner color="text-green-500" />);
      
      const spinner = screen.getByTestId('loading-spinner');
      expect(spinner).toHaveClass('text-green-500');
    });

    it('should render with white color', () => {
      render(<LoadingSpinner color="text-white" />);
      
      const spinner = screen.getByTestId('loading-spinner');
      expect(spinner).toHaveClass('text-white');
    });
  });

  describe('Fullscreen Mode', () => {
    it('should render inline by default', () => {
      render(<LoadingSpinner />);
      
      const container = screen.getByTestId('loading-spinner').parentElement;
      expect(container).toHaveClass('flex', 'items-center', 'justify-center');
      expect(container).not.toHaveClass('fixed', 'inset-0');
    });

    it('should render fullscreen when fullscreen prop is true', () => {
      render(<LoadingSpinner fullscreen />);
      
      const container = screen.getByTestId('loading-spinner').parentElement;
      expect(container).toHaveClass('fixed', 'inset-0', 'bg-white', 'bg-opacity-75', 'z-50');
    });

    it('should render fullscreen with custom background', () => {
      render(<LoadingSpinner fullscreen />);
      
      const container = screen.getByTestId('loading-spinner').parentElement;
      expect(container).toHaveClass('bg-white', 'bg-opacity-75');
    });
  });

  describe('Combined Props', () => {
    it('should render with all custom props', () => {
      const message = 'Processing...';
      render(
        <LoadingSpinner
          size="large"
          color="text-red-500"
          message={message}
          fullscreen
        />
      );
      
      const spinner = screen.getByTestId('loading-spinner');
      const container = spinner.parentElement;
      
      expect(spinner).toHaveClass('w-12', 'h-12', 'text-red-500', 'animate-spin');
      expect(container).toHaveClass('fixed', 'inset-0');
      expect(screen.getByText(message)).toBeInTheDocument();
    });

    it('should render small spinner with message', () => {
      const message = 'Saving...';
      render(<LoadingSpinner size="small" message={message} />);
      
      const spinner = screen.getByTestId('loading-spinner');
      expect(spinner).toHaveClass('w-4', 'h-4');
      expect(screen.getByText(message)).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      render(<LoadingSpinner />);
      
      const spinner = screen.getByTestId('loading-spinner');
      expect(spinner).toHaveAttribute('role', 'status');
      expect(spinner).toHaveAttribute('aria-label', 'Loading');
    });

    it('should have proper ARIA attributes with custom message', () => {
      const message = 'Loading todos...';
      render(<LoadingSpinner message={message} />);
      
      const spinner = screen.getByTestId('loading-spinner');
      expect(spinner).toHaveAttribute('role', 'status');
      expect(spinner).toHaveAttribute('aria-label', 'Loading');
    });

    it('should be focusable for screen readers', () => {
      render(<LoadingSpinner />);
      
      const spinner = screen.getByTestId('loading-spinner');
      expect(spinner).toHaveAttribute('tabIndex', '-1');
    });
  });

  describe('Animation', () => {
    it('should have spin animation class', () => {
      render(<LoadingSpinner />);
      
      const spinner = screen.getByTestId('loading-spinner');
      expect(spinner).toHaveClass('animate-spin');
    });

    it('should maintain animation with all size variants', () => {
      const sizes = ['small', 'medium', 'large'];
      
      sizes.forEach(size => {
        const { unmount } = render(<LoadingSpinner size={size} />);
        const spinner = screen.getByTestId('loading-spinner');
        expect(spinner).toHaveClass('animate-spin');
        unmount();
      });
    });
  });

  describe('SVG Structure', () => {
    it('should render SVG with correct structure', () => {
      render(<LoadingSpinner />);
      
      const spinner = screen.getByTestId('loading-spinner');
      expect(spinner.tagName).toBe('svg');
      expect(spinner).toHaveAttribute('viewBox', '0 0 24 24');
      expect(spinner).toHaveAttribute('fill', 'none');
    });

    it('should have proper SVG paths', () => {
      render(<LoadingSpinner />);
      
      const spinner = screen.getByTestId('loading-spinner');
      const paths = spinner.querySelectorAll('path');
      expect(paths).toHaveLength(2);
    });
  });
});