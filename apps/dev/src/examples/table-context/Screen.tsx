import {
  Bell,
  Box,
  Cctv,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  ListFilter,
  Menu,
  Search,
  Settings,
  SquarePlay,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import type { ReactNode } from 'react';
import './context.css';

/**
 * A stand-in for the product's screen (rail, top bar, title, filters, pagination) so a table can
 * be judged in context. None of it is kit code: every part except `children` is a static mock-up.
 */
export function Screen({ count, children }: { count: number; children: ReactNode }) {
  return (
    <div className='ctx-screen'>
      <nav className='ctx-rail' aria-label='Product navigation (mock-up)'>
        <span className='ctx-rail-item' style={{ color: 'var(--primary-9)' }}>
          <Box size={30} aria-hidden='true' />
        </span>
        <span className='ctx-rail-item' data-active=''>
          <Cctv size={22} aria-hidden='true' />
        </span>
        <span className='ctx-rail-item'>
          <SquarePlay size={22} aria-hidden='true' />
        </span>
        <span className='ctx-rail-item'>
          <Settings size={22} aria-hidden='true' />
        </span>
        <span className='ctx-rail-item ctx-rail-end'>
          <Menu size={22} aria-hidden='true' />
        </span>
      </nav>

      <div className='ctx-main'>
        <div className='ctx-topbar'>
          <span className='ctx-guest'>Guest</span>
          <Bell size={20} aria-hidden='true' />
          <User size={20} aria-hidden='true' />
        </div>

        <div className='ctx-content'>
          <div className='ctx-title'>
            <Cctv size={26} aria-hidden='true' />
            <h3>Cameras</h3>
          </div>

          <p className='ctx-label'>Filters:</p>
          <div className='ctx-filters'>
            <span className='ctx-field'>
              <Search size={14} aria-hidden='true' /> Filter by camera name…
            </span>
            <span className='ctx-chip'>
              <Upload size={14} aria-hidden='true' /> Upload Status
              <ChevronDown size={14} aria-hidden='true' />
            </span>
            <span className='ctx-chip'>
              <Trash2 size={14} aria-hidden='true' /> Deletion Status
              <ChevronDown size={14} aria-hidden='true' />
            </span>
          </div>

          <div className='ctx-meta'>
            <span>Showing All ({count}):</span>
            <div>
              <span>
                <LayoutGrid size={14} aria-hidden='true' /> Layout: Device
              </span>
              <span>
                <ListFilter size={14} aria-hidden='true' /> Sorted By: Grid
                <ChevronDown size={14} aria-hidden='true' />
              </span>
            </div>
          </div>

          {children}

          <div className='ctx-pagination'>
            Items Per Page
            <span className='ctx-chip'>
              100 <ChevronDown size={16} aria-hidden='true' />
            </span>
            <span style={{ marginInlineStart: 24 }}>Page:</span>
            <span className='ctx-chip'>
              1 / 988 <b>GO</b>
            </span>
            <span className='ctx-chip'>
              <ChevronLeft size={16} aria-hidden='true' />
            </span>
            <span className='ctx-chip'>
              <ChevronRight size={16} aria-hidden='true' />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
