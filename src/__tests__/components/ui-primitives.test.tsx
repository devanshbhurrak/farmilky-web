import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BalancePill } from '@/components/data/balance-pill';
import { QuantityStepper } from '@/components/data/quantity-stepper';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { Dialog } from '@/components/ui/dialog';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Sheet } from '@/components/ui/sheet';
import { Tabs } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';

describe('Dialog & Sheet accessibility', () => {
  it('closes Dialog on Escape and restores focus to trigger', async () => {
    const user = userEvent.setup();
    function Demo() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button onClick={() => setOpen(true)}>Open Dialog</button>
          <Dialog open={open} onClose={() => setOpen(false)} title="Sample Dialog">
            <button onClick={() => setOpen(false)}>Inner Button</button>
          </Dialog>
        </>
      );
    }
    render(<Demo />);
    const trigger = screen.getByRole('button', { name: 'Open Dialog' });
    await user.click(trigger);
    expect(screen.getByRole('dialog', { name: 'Sample Dialog' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('closes Sheet on Escape', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Sheet open onClose={onClose} title="Manage Plan">
        <button>Save</button>
      </Sheet>,
    );
    expect(screen.getByRole('dialog', { name: 'Manage Plan' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('Tabs keyboard navigation', () => {
  it('moves selection with ArrowRight and ArrowLeft', async () => {
    const user = userEvent.setup();
    function Demo() {
      const [value, setValue] = useState('upcoming');
      return (
        <Tabs
          value={value}
          onChange={setValue}
          items={[
            { value: 'upcoming', label: 'Upcoming', content: <p>Upcoming panel</p> },
            { value: 'history', label: 'History', content: <p>History panel</p> },
          ]}
        />
      );
    }
    render(<Demo />);
    const firstTab = screen.getByRole('tab', { name: 'Upcoming' });
    firstTab.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'History' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('History panel')).toBeInTheDocument();
    await user.keyboard('{ArrowLeft}');
    expect(firstTab).toHaveAttribute('aria-selected', 'true');
  });
});

describe('QuantityStepper', () => {
  it('respects min, max, and decimal step boundaries', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(
      <QuantityStepper value={0.5} min={0.5} max={2} step={0.5} unit="L" onChange={onChange} />,
    );
    expect(screen.getByRole('button', { name: /decrease quantity/i })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: /increase quantity/i }));
    expect(onChange).toHaveBeenCalledWith(1);

    rerender(<QuantityStepper value={2} min={0.5} max={2} step={0.5} unit="L" onChange={onChange} />);
    expect(screen.getByRole('button', { name: /increase quantity/i })).toBeDisabled();
  });
});

describe('BalancePill', () => {
  it('renders clear text labels for due, advance, and settled states', () => {
    const { rerender } = render(<BalancePill balance={320} />);
    expect(screen.getByText(/Amount Due/i)).toBeInTheDocument();
    rerender(<BalancePill balance={-120} />);
    expect(screen.getByText(/Advance Credit/i)).toBeInTheDocument();
    rerender(<BalancePill balance={0} />);
    expect(screen.getByText(/All Settled/i)).toBeInTheDocument();
  });
});

describe('FormField & ConfirmDialog', () => {
  it('wires label, aria-invalid, and error message', () => {
    render(
      <FormField label="Phone" error="Enter a valid phone number">
        <Input />
      </FormField>,
    );
    const input = screen.getByLabelText('Phone');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid phone number');
  });

  it('connects helper text, required state, and error state through FormField context', () => {
    render(
      <FormField label="Password" helperText="Use at least 8 characters" required>
        <Input type="password" />
      </FormField>,
    );
    const input = screen.getByLabelText(/^password/i);
    const helper = screen.getByText('Use at least 8 characters');
    expect(input).toHaveAttribute('aria-describedby', helper.id);
    expect(input).toHaveAttribute('aria-required', 'true');
    expect(input).not.toHaveAttribute('aria-invalid', 'true');
  });

  it('does not reference hidden helper text when an error is shown', () => {
    render(
      <FormField label="Phone" helperText="10 digit mobile number" error="Enter a valid phone number" required>
        <Input />
      </FormField>,
    );
    const input = screen.getByLabelText(/^Phone/i);
    const error = screen.getByRole('alert');
    expect(input).toHaveAttribute('aria-describedby', error.id);
    expect(screen.queryByText('10 digit mobile number')).not.toBeInTheDocument();
  });

  it('wires Select and Textarea controls to FormField labels', () => {
    render(
      <>
        <FormField label="Category" required>
          <Select options={[{ value: 'milk', label: 'Milk' }]} />
        </FormField>
        <FormField label="Notes" required>
          <Textarea />
        </FormField>
      </>,
    );
    expect(screen.getByLabelText(/^Category/i)).toHaveAttribute('aria-required', 'true');
    expect(screen.getByLabelText(/^Notes/i)).toHaveAttribute('aria-required', 'true');
  });

  it('invokes onConfirm inside ConfirmDialog', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(
      <ConfirmDialog
        open
        onClose={() => {}}
        onConfirm={onConfirm}
        title="Cancel order?"
        description="This action cannot be undone."
        destructive
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
