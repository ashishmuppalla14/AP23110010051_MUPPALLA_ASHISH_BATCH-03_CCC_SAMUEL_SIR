import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const Pagination = ({ currentPage, totalPages, totalItems, itemsPerPage, onPageChange }) => {
  const startRange = (currentPage - 1) * itemsPerPage + 1;
  const endRange = Math.min(currentPage * itemsPerPage, totalItems);

  if (totalItems === 0) return null;

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '1rem',
      backgroundColor: 'white',
      borderTop: '1px solid var(--border-color)',
      borderBottomLeftRadius: 'var(--radius-md)',
      borderBottomRightRadius: 'var(--radius-md)',
      fontSize: '0.875rem',
      color: 'var(--text-muted)'
    }}>
      {/* Information string */}
      <div>
        Showing <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>{startRange}</span> to{' '}
        <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>{endRange}</span> of{' '}
        <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>{totalItems}</span> entries
      </div>

      {/* Navigation Controls */}
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem',
            cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
            opacity: currentPage === 1 ? 0.5 : 1
          }}
        >
          <ChevronLeft size={16} />
          <span>Previous</span>
        </button>

        <button
          className="btn btn-secondary btn-sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages || totalPages === 0}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem',
            cursor: currentPage === totalPages || totalPages === 0 ? 'not-allowed' : 'pointer',
            opacity: currentPage === totalPages || totalPages === 0 ? 0.5 : 1
          }}
        >
          <span>Next</span>
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
