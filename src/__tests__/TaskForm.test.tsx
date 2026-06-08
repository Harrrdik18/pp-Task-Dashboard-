import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const MockComponents = vi.hoisted(() => {
  const React = require('react');

  return {
    Box: (props: any) => {
      const { children, component, sx, onSubmit, ...rest } = props;
      if (component === 'form') {
        return React.createElement('form', { onSubmit, ...rest }, children);
      }
      return React.createElement('div', rest, children);
    },
    Typography: (props: any) => React.createElement('p', null, props.children),
    TextField: (props: any) => {
      const { label, value, onChange, error, helperText, slotProps, type } = props;
      return React.createElement('div', null,
        React.createElement('label', null, label),
        React.createElement('input', {
          type: type || 'text',
          value,
          onChange,
          'data-testid': slotProps?.htmlInput?.['data-testid'],
        }),
        error ? React.createElement('span', { role: 'alert' }, helperText) : null,
      );
    },
    Button: (props: any) => React.createElement('button', {
      onClick: props.onClick,
      type: props.type,
      'data-testid': props['data-testid'],
    }, props.children),
    FormControl: (props: any) => React.createElement('div', null, props.children),
    InputLabel: (props: any) => React.createElement('label', { id: props.id }, props.children),
    Select: (props: any) => React.createElement('select', {
      value: props.value,
      onChange: (e: any) => props.onChange?.({ target: { value: e.target.value } }),
      'data-testid': props['data-testid'],
    }, props.children),
    MenuItem: (props: any) => React.createElement('option', { value: props.value }, props.children),
  };
});

vi.mock('@mui/material', () => MockComponents);

vi.mock('@mui/icons-material/Assignment', () => ({
  default: () => null,
}));

import TaskForm from '../components/Task/TaskForm';

function renderForm() {
  return render(
    <MemoryRouter>
      <TaskForm onSave={vi.fn()} onCancel={vi.fn()} saveLabel="Create" />
    </MemoryRouter>
  );
}

describe('TaskForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should show validation error when title is empty', () => {
    renderForm();

    const saveButton = screen.getByTestId('task-save-button');
    fireEvent.click(saveButton);

    expect(screen.getByText('Title is required')).toBeInTheDocument();
  });

  it('should show validation error when due date is in the past', () => {
    renderForm();

    const titleInput = screen.getByTestId('task-title-input');
    fireEvent.change(titleInput, { target: { value: 'My task' } });

    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const dateInput = screen.getByTestId('task-due-date-input');
    fireEvent.change(dateInput, { target: { value: yesterday } });

    const saveButton = screen.getByTestId('task-save-button');
    fireEvent.click(saveButton);

    expect(screen.getByText('Due date cannot be in the past')).toBeInTheDocument();
  });

  it('should call onSave when form is valid', () => {
    const onSave = vi.fn();
    render(
      <MemoryRouter>
        <TaskForm onSave={onSave} onCancel={vi.fn()} saveLabel="Create" />
      </MemoryRouter>
    );

    const titleInput = screen.getByTestId('task-title-input');
    fireEvent.change(titleInput, { target: { value: 'My task' } });

    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    const dateInput = screen.getByTestId('task-due-date-input');
    fireEvent.change(dateInput, { target: { value: tomorrow } });

    const saveButton = screen.getByTestId('task-save-button');
    fireEvent.click(saveButton);

    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'My task' })
    );
  });
});
