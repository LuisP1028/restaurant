import { useCallback, useMemo, useState } from 'react';
import {
  confirmReservation,
  createInitialReservationDraft,
  validateReservationDraft,
} from '../domain/reservation';
import {
  parseReservationEnvelope,
  STORAGE_KEYS,
} from '../storage/schemas';
import {
  readValidatedStorage,
  removeStorageKey,
  writeValidatedStorage,
} from '../storage/storageClient';
import type {
  ConfirmedReservation,
  ReservationDraft,
  ReservationFieldErrors,
} from '../types/domain';

export interface UseReservationResult {
  draft: ReservationDraft;
  errors: ReservationFieldErrors;
  confirmed: ConfirmedReservation | null;
  statusNotice: string | null;
  storageAvailable: boolean;
  updateField: <K extends keyof ReservationDraft>(
    field: K,
    value: ReservationDraft[K],
  ) => void;
  submitReservation: () => boolean;
  cancelReservationConfirmed: () => void;
  dismissStatusNotice: () => void;
}

export function useReservation(): UseReservationResult {
  const initialRead = useMemo(
    () =>
      readValidatedStorage<ConfirmedReservation | null>(
        STORAGE_KEYS.reservation,
        parseReservationEnvelope,
        null,
      ),
    [],
  );

  const [draft, setDraft] = useState<ReservationDraft>(() =>
    createInitialReservationDraft(),
  );
  const [errors, setErrors] = useState<ReservationFieldErrors>({});
  const [confirmed, setConfirmed] = useState<ConfirmedReservation | null>(
    initialRead.value,
  );
  const [statusNotice, setStatusNotice] = useState<string | null>(() =>
    initialRead.corruptedDetected
      ? 'A previously saved reservation record could not be verified and was cleared cleanly.'
      : null,
  );

  const updateField = useCallback(
    <K extends keyof ReservationDraft>(
      field: K,
      value: ReservationDraft[K],
    ) => {
      setDraft((prev) => {
        const next = { ...prev, [field]: value };
        // Clear field error reactively if the updated value now satisfies validation
        setErrors((prevErrors) => {
          if (!prevErrors[field]) {
            return prevErrors;
          }
          const validation = validateReservationDraft(next);
          if (!validation.errors[field]) {
            const copy = { ...prevErrors };
            delete copy[field];
            return copy;
          }
          return { ...prevErrors, [field]: validation.errors[field] };
        });
        return next;
      });
    },
    [],
  );

  const submitReservation = useCallback((): boolean => {
    const result = confirmReservation(draft);
    if (!result.ok) {
      setErrors(result.errors);
      return false;
    }

    setErrors({});
    setConfirmed(result.reservation);

    const write = writeValidatedStorage(
      STORAGE_KEYS.reservation,
      result.reservation,
    );
    if (!write.ok) {
      setStatusNotice(
        `Reservation ${result.reservation.referenceCode} is confirmed for this session (browser storage is currently restricted).`,
      );
    } else {
      setStatusNotice(null);
    }

    return true;
  }, [draft]);

  const cancelReservationConfirmed = useCallback(() => {
    const prevCode = confirmed?.referenceCode;
    removeStorageKey(STORAGE_KEYS.reservation);
    setConfirmed(null);
    setErrors({});
    setDraft(createInitialReservationDraft());
    setStatusNotice(
      prevCode
        ? `Reservation ${prevCode} has been cancelled. You may book another table below.`
        : 'Your reservation has been cancelled. You may book another table below.',
    );
  }, [confirmed]);

  const dismissStatusNotice = useCallback(() => {
    setStatusNotice(null);
  }, []);

  return {
    draft,
    errors,
    confirmed,
    statusNotice,
    storageAvailable: initialRead.storageAvailable,
    updateField,
    submitReservation,
    cancelReservationConfirmed,
    dismissStatusNotice,
  };
}
