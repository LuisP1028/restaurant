import { useMemo, useState, type FormEvent } from 'react';
import { BRAND_INFO } from '../../data/brand';
import {
  addLocalDays,
  formatLocalIsoDate,
  getSeatingAreaLabel,
  getTimeSlotLabel,
  MAX_BOOKING_HORIZON_DAYS,
  MAX_DIETARY_NOTES_LENGTH,
  MAX_PARTY_SIZE,
  MIN_PARTY_SIZE,
  RESERVATION_TIME_SLOTS,
  SEATING_AREAS,
} from '../../domain/reservation';
import type {
  ConfirmedReservation,
  ReservationDraft,
  ReservationFieldErrors,
} from '../../types/domain';

export interface ReservationSectionProps {
  draft: ReservationDraft;
  errors: ReservationFieldErrors;
  confirmed: ConfirmedReservation | null;
  statusNotice: string | null;
  storageAvailable: boolean;
  onUpdateField: <K extends keyof ReservationDraft>(
    field: K,
    value: ReservationDraft[K],
  ) => void;
  onSubmit: () => boolean;
  onConfirmCancel: () => void;
  onDismissNotice: () => void;
}

export function ReservationSection({
  draft,
  errors,
  confirmed,
  statusNotice,
  storageAvailable,
  onUpdateField,
  onSubmit,
  onConfirmCancel,
  onDismissNotice,
}: ReservationSectionProps) {
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  const dateBounds = useMemo(() => {
    const today = new Date();
    return {
      min: formatLocalIsoDate(today),
      max: formatLocalIsoDate(addLocalDays(today, MAX_BOOKING_HORIZON_DAYS)),
    };
  }, []);

  const lunchSlots = useMemo(
    () => RESERVATION_TIME_SLOTS.filter((slot) => slot.service === 'Lunch'),
    [],
  );
  const dinnerSlots = useMemo(
    () => RESERVATION_TIME_SLOTS.filter((slot) => slot.service === 'Dinner'),
    [],
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <section
      id="prenota"
      className="section-band reservation-section"
      aria-labelledby="prenota-heading"
    >
      <div className="section-inner">
        <header className="section-header">
          <p className="section-eyebrow">Ospitalità · North Beach, Est. 1958</p>
          <h2 id="prenota-heading" className="section-title">
            Prenota un Tavolo
          </h2>
          <p className="section-lead">
            Reserve a linen-dressed table for afternoon lunch or candlelit
            evening service. Confirmed bookings issue a Bellavista house
            reference code saved to your browser.
          </p>
        </header>

        <div className="reservation-ledger">
          <aside className="reservation-aside">
            <h3>Service &amp; Dining Rooms</h3>
            <dl className="reservation-hours">
              <div>
                <dt>Lunch Service</dt>
                <dd>{BRAND_INFO.lunchHours}</dd>
              </div>
              <div>
                <dt>Dinner Service</dt>
                <dd>{BRAND_INFO.dinnerHours}</dd>
              </div>
              <div>
                <dt>Rest Day</dt>
                <dd>{BRAND_INFO.closedDay}</dd>
              </div>
              <div>
                <dt>Address &amp; Host Stand</dt>
                <dd>
                  {BRAND_INFO.address} · {BRAND_INFO.phone}
                </dd>
              </div>
            </dl>

            <div className="reservation-zones-info">
              <h4>Dining Zones</h4>
              <ul>
                {SEATING_AREAS.map((area) => (
                  <li key={area.id}>
                    <strong>{area.label}:</strong> {area.detail}
                  </li>
                ))}
              </ul>
            </div>

            <p className="reservation-policy">{BRAND_INFO.dressNote}</p>
          </aside>

          <div className="reservation-form-card">
            {statusNotice && (
              <div className="reservation-notice" role="status">
                <span>{statusNotice}</span>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={onDismissNotice}
                  aria-label="Dismiss reservation notice"
                >
                  Dismiss
                </button>
              </div>
            )}

            {confirmed ? (
              <div className="reservation-voucher" data-testid="reservation-voucher">
                <p className="section-eyebrow">Bellavista Reservation Voucher</p>
                <h3>Table Confirmed</h3>
                <p className="voucher-code" data-testid="reservation-code">
                  {confirmed.referenceCode}
                </p>

                <dl className="voucher-grid">
                  <div>
                    <dt>Guest</dt>
                    <dd>{confirmed.guestName}</dd>
                  </div>
                  <div>
                    <dt>Email</dt>
                    <dd>{confirmed.guestEmail}</dd>
                  </div>
                  <div>
                    <dt>Date</dt>
                    <dd>{confirmed.date}</dd>
                  </div>
                  <div>
                    <dt>Seating Time</dt>
                    <dd>{getTimeSlotLabel(confirmed.timeSlot)}</dd>
                  </div>
                  <div>
                    <dt>Party Size</dt>
                    <dd>
                      {confirmed.partySize}{' '}
                      {confirmed.partySize === 1 ? 'Guest' : 'Guests'}
                    </dd>
                  </div>
                  <div>
                    <dt>Dining Area</dt>
                    <dd>{getSeatingAreaLabel(confirmed.seatingArea)}</dd>
                  </div>
                  {confirmed.dietaryNotes && (
                    <div>
                      <dt>Dietary Notes</dt>
                      <dd>{confirmed.dietaryNotes}</dd>
                    </div>
                  )}
                </dl>

                <p className="voucher-badge">
                  {storageAvailable
                    ? 'Saved to this browser — your reference code remains available on reload.'
                    : 'Confirmed for this session (browser storage restricted).'}
                </p>

                {confirmingCancel ? (
                  <div
                    className="chianti-confirm-bar"
                    role="alertdialog"
                    aria-label="Confirm reservation cancellation"
                  >
                    <p className="chianti-confirm-text">
                      Cancel reservation <strong>{confirmed.referenceCode}</strong>{' '}
                      for {confirmed.guestName} on {confirmed.date} at{' '}
                      {getTimeSlotLabel(confirmed.timeSlot)}?
                    </p>
                    <div className="chianti-confirm-actions">
                      <button
                        type="button"
                        className="btn-chianti-confirm"
                        onClick={() => {
                          onConfirmCancel();
                          setConfirmingCancel(false);
                        }}
                      >
                        Yes, Cancel Reservation
                      </button>
                      <button
                        type="button"
                        className="btn-chianti-keep"
                        onClick={() => setConfirmingCancel(false)}
                      >
                        Keep Reservation
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setConfirmingCancel(true)}
                  >
                    Cancel Reservation
                  </button>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="reservation-grid-2">
                  <div className="form-field">
                    <label htmlFor="res-date" className="form-label">
                      Dining Date
                    </label>
                    <input
                      id="res-date"
                      name="date"
                      type="date"
                      min={dateBounds.min}
                      max={dateBounds.max}
                      value={draft.date}
                      onChange={(e) => onUpdateField('date', e.target.value)}
                      className={`form-input${errors.date ? ' has-error' : ''}`}
                      aria-invalid={Boolean(errors.date)}
                      aria-describedby={errors.date ? 'res-date-error' : undefined}
                    />
                    {errors.date && (
                      <p id="res-date-error" className="form-error" role="alert">
                        {errors.date}
                      </p>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="res-party" className="form-label">
                      Party Size
                    </label>
                    <select
                      id="res-party"
                      name="partySize"
                      value={draft.partySize}
                      onChange={(e) =>
                        onUpdateField('partySize', Number(e.target.value))
                      }
                      className={`form-input${errors.partySize ? ' has-error' : ''}`}
                      aria-invalid={Boolean(errors.partySize)}
                      aria-describedby={
                        errors.partySize ? 'res-party-error' : undefined
                      }
                    >
                      {Array.from(
                        { length: MAX_PARTY_SIZE - MIN_PARTY_SIZE + 1 },
                        (_, idx) => MIN_PARTY_SIZE + idx,
                      ).map((size) => (
                        <option key={size} value={size}>
                          {size} {size === 1 ? 'Guest' : 'Guests'}
                        </option>
                      ))}
                    </select>
                    {errors.partySize && (
                      <p id="res-party-error" className="form-error" role="alert">
                        {errors.partySize}
                      </p>
                    )}
                  </div>
                </div>

                <fieldset className="form-field">
                  <legend className="form-label">Seating Time</legend>
                  <p className="form-sub-label">Lunch Service</p>
                  <div className="time-slot-grid">
                    {lunchSlots.map((slot) => {
                      const isActive = draft.timeSlot === slot.value;
                      return (
                        <button
                          key={slot.value}
                          type="button"
                          aria-pressed={isActive}
                          className={`time-slot-btn${isActive ? ' is-active' : ''}`}
                          onClick={() => onUpdateField('timeSlot', slot.value)}
                        >
                          {slot.label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="form-sub-label">Dinner Service</p>
                  <div className="time-slot-grid">
                    {dinnerSlots.map((slot) => {
                      const isActive = draft.timeSlot === slot.value;
                      return (
                        <button
                          key={slot.value}
                          type="button"
                          aria-pressed={isActive}
                          className={`time-slot-btn${isActive ? ' is-active' : ''}`}
                          onClick={() => onUpdateField('timeSlot', slot.value)}
                        >
                          {slot.label}
                        </button>
                      );
                    })}
                  </div>
                  {errors.timeSlot && (
                    <p className="form-error" role="alert">
                      {errors.timeSlot}
                    </p>
                  )}
                </fieldset>

                <fieldset className="form-field">
                  <legend className="form-label">Seating Area</legend>
                  <div className="seating-grid">
                    {SEATING_AREAS.map((area) => {
                      const isActive = draft.seatingArea === area.id;
                      return (
                        <button
                          key={area.id}
                          type="button"
                          aria-pressed={isActive}
                          className={`seating-card${isActive ? ' is-active' : ''}`}
                          onClick={() => onUpdateField('seatingArea', area.id)}
                        >
                          <strong>{area.label}</strong>
                          <span>{area.detail}</span>
                        </button>
                      );
                    })}
                  </div>
                  {errors.seatingArea && (
                    <p className="form-error" role="alert">
                      {errors.seatingArea}
                    </p>
                  )}
                </fieldset>

                <div className="reservation-grid-2">
                  <div className="form-field">
                    <label htmlFor="res-name" className="form-label">
                      Guest Full Name
                    </label>
                    <input
                      id="res-name"
                      name="guestName"
                      type="text"
                      autoComplete="name"
                      value={draft.guestName}
                      onChange={(e) => onUpdateField('guestName', e.target.value)}
                      placeholder="Giulia Moretti"
                      className={`form-input${errors.guestName ? ' has-error' : ''}`}
                      aria-invalid={Boolean(errors.guestName)}
                      aria-describedby={
                        errors.guestName ? 'res-name-error' : undefined
                      }
                    />
                    {errors.guestName && (
                      <p id="res-name-error" className="form-error" role="alert">
                        {errors.guestName}
                      </p>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="res-email" className="form-label">
                      Email Address
                    </label>
                    <input
                      id="res-email"
                      name="guestEmail"
                      type="email"
                      autoComplete="email"
                      value={draft.guestEmail}
                      onChange={(e) => onUpdateField('guestEmail', e.target.value)}
                      placeholder="giulia@example.com"
                      className={`form-input${errors.guestEmail ? ' has-error' : ''}`}
                      aria-invalid={Boolean(errors.guestEmail)}
                      aria-describedby={
                        errors.guestEmail ? 'res-email-error' : undefined
                      }
                    />
                    {errors.guestEmail && (
                      <p id="res-email-error" className="form-error" role="alert">
                        {errors.guestEmail}
                      </p>
                    )}
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="res-notes" className="form-label">
                    Dietary Notes &amp; Occasion (Optional · {draft.dietaryNotes.length}/
                    {MAX_DIETARY_NOTES_LENGTH})
                  </label>
                  <textarea
                    id="res-notes"
                    name="dietaryNotes"
                    rows={3}
                    value={draft.dietaryNotes}
                    onChange={(e) => onUpdateField('dietaryNotes', e.target.value)}
                    placeholder="Allergies, anniversary toast, high chair, or cellar preference…"
                    className={`form-textarea${errors.dietaryNotes ? ' has-error' : ''}`}
                    aria-invalid={Boolean(errors.dietaryNotes)}
                    aria-describedby={
                      errors.dietaryNotes ? 'res-notes-error' : undefined
                    }
                  />
                  {errors.dietaryNotes && (
                    <p id="res-notes-error" className="form-error" role="alert">
                      {errors.dietaryNotes}
                    </p>
                  )}
                </div>

                <button type="submit" className="btn-primary">
                  Confirm Table Reservation
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
