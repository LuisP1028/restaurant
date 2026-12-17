import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  addLocalDays,
  createInitialReservationDraft,
  formatLocalIsoDate,
  generateReservationCode,
  validateReservationDraft,
} from '../../src/domain/reservation';
import { useReservation } from '../../src/hooks/useReservation';
import { ReservationSection } from '../../src/components/reservation/ReservationSection';
import { STORAGE_KEYS } from '../../src/storage/schemas';

function ReservationHarness() {
  const reservation = useReservation();
  return createElement(ReservationSection, {
    draft: reservation.draft,
    errors: reservation.errors,
    confirmed: reservation.confirmed,
    statusNotice: reservation.statusNotice,
    storageAvailable: reservation.storageAvailable,
    onUpdateField: reservation.updateField,
    onSubmit: reservation.submitReservation,
    onConfirmCancel: reservation.cancelReservationConfirmed,
    onDismissNotice: reservation.dismissStatusNotice,
  });
}

describe('Table Reservation validation, deterministic codes, persistence & Cancel guard', () => {
  it('flags invalid fields with actionable errors and generates deterministic BV-1958-XXXX codes', () => {
    const fixedNow = new Date(2026, 11, 17, 14, 0, 0);
    const validDraft = {
      ...createInitialReservationDraft(fixedNow),
      guestName: 'Giulia Moretti',
      guestEmail: 'giulia@example.com',
    };

    const ok = validateReservationDraft(validDraft, fixedNow);
    expect(ok.valid).toBe(true);

    const code1 = generateReservationCode(validDraft);
    const code2 = generateReservationCode({
      ...validDraft,
      guestEmail: '  GIULIA@EXAMPLE.COM ',
    });
    expect(code1).toMatch(/^BV-1958-[A-Z0-9]{4}$/);
    expect(code1).toBe(code2);

    const bad = validateReservationDraft(
      {
        date: formatLocalIsoDate(addLocalDays(fixedNow, -1)),
        timeSlot: '23:45',
        partySize: 12,
        seatingArea: 'rooftop' as never,
        guestName: 'A',
        guestEmail: 'not-an-email',
        dietaryNotes: 'x'.repeat(245),
      },
      fixedNow,
    );

    expect(bad.valid).toBe(false);
    expect(bad.errors.date).toMatch(/past/i);
    expect(bad.errors.timeSlot).toBeDefined();
    expect(bad.errors.partySize).toBeDefined();
    expect(bad.errors.seatingArea).toBeDefined();
    expect(bad.errors.guestName).toMatch(/at least 2/i);
    expect(bad.errors.guestEmail).toMatch(/valid email/i);
    expect(bad.errors.dietaryNotes).toMatch(/240/i);

    const tooFar = validateReservationDraft(
      {
        ...validDraft,
        date: formatLocalIsoDate(addLocalDays(fixedNow, 120)),
      },
      fixedNow,
    );
    expect(tooFar.valid).toBe(false);
    expect(tooFar.errors.date).toMatch(/90 days/i);
  });

  it('rejects invalid form submission, confirms & persists valid bookings, and guards cancellation', async () => {
    const user = userEvent.setup();
    const first = render(createElement(ReservationHarness));

    // Submit blank guest name & email -> actionable field errors, no confirmation
    await user.click(
      screen.getByRole('button', { name: /Confirm Table Reservation/i }),
    );
    expect(screen.getByText(/at least 2 characters/i)).toBeInTheDocument();
    expect(screen.getByText(/enter your email address/i)).toBeInTheDocument();
    expect(screen.queryByTestId('reservation-voucher')).not.toBeInTheDocument();

    // Fill valid inputs and confirm
    await user.type(screen.getByLabelText(/Guest Full Name/i), 'Lorenzo Conti');
    await user.type(
      screen.getByLabelText(/Email Address/i),
      'lorenzo.conti@example.com',
    );
    await user.type(
      screen.getByLabelText(/Dietary Notes/i),
      'Tree nut allergy; celebrating anniversary.',
    );
    await user.click(screen.getByRole('button', { name: /Candlelit Cantina/i }));
    await user.click(
      screen.getByRole('button', { name: /Confirm Table Reservation/i }),
    );

    const codeEl = screen.getByTestId('reservation-code');
    const confirmedCode = codeEl.textContent ?? '';
    expect(confirmedCode).toMatch(/^BV-1958-[A-Z0-9]{4}$/);
    expect(window.localStorage.getItem(STORAGE_KEYS.reservation)).not.toBeNull();

    // Simulate reload via remount
    first.unmount();
    render(createElement(ReservationHarness));
    expect(screen.getByTestId('reservation-code')).toHaveTextContent(
      confirmedCode,
    );

    // Guarded Cancel Reservation
    await user.click(
      screen.getByRole('button', { name: /^Cancel Reservation$/i }),
    );
    expect(
      screen.getByRole('alertdialog', {
        name: /Confirm reservation cancellation/i,
      }),
    ).toBeInTheDocument();

    // Keep Reservation keeps booking intact
    await user.click(screen.getByRole('button', { name: /Keep Reservation/i }));
    expect(screen.getByTestId('reservation-code')).toHaveTextContent(
      confirmedCode,
    );

    // Confirm cancellation removes storage & shows notice
    await user.click(
      screen.getByRole('button', { name: /^Cancel Reservation$/i }),
    );
    await user.click(
      screen.getByRole('button', { name: /Yes, Cancel Reservation/i }),
    );
    expect(screen.queryByTestId('reservation-voucher')).not.toBeInTheDocument();
    expect(
      screen.getByText(
        new RegExp(`Reservation ${confirmedCode} has been cancelled`, 'i'),
      ),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEYS.reservation)).toBeNull();
  });
});
